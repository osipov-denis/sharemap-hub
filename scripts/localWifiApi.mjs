import { execFile } from "node:child_process";
import { createServer } from "node:http";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const port = Number(process.env.SHAREMAP_WIFI_API_PORT ?? 8787);
const airportPath = "/System/Library/PrivateFrameworks/Apple80211.framework/Versions/Current/Resources/airport";
const shareMapKeychainService = "ShareMap WiFi";

async function run(command, args, options = {}) {
  try {
    const { stdout, stderr } = await execFileAsync(command, args, {
      timeout: options.timeout ?? 8000,
      maxBuffer: 1024 * 1024,
    });
    return { ok: true, stdout, stderr };
  } catch (error) {
    return {
      ok: false,
      stdout: error.stdout ?? "",
      stderr: error.stderr ?? error.message,
      code: error.code,
    };
  }
}

async function getWifiInterface() {
  const result = await run("networksetup", ["-listallhardwareports"]);
  if (!result.ok) return "en0";
  const blocks = result.stdout.split(/\n\n+/);
  const wifiBlock = blocks.find((block) => /Hardware Port: (Wi-Fi|AirPort)/i.test(block));
  return wifiBlock?.match(/Device: (.+)/)?.[1]?.trim() ?? "en0";
}

async function getCurrentNetwork(device) {
  const result = await run("networksetup", ["-getairportnetwork", device]);
  if (!result.ok) return null;
  const ssid = result.stdout.match(/: (.+)\s*$/)?.[1]?.trim();
  if (!ssid || /not associated/i.test(result.stdout)) return null;
  return { ssid, kind: "current" };
}

async function getPreferredNetworks(device) {
  const result = await run("networksetup", ["-listpreferredwirelessnetworks", device]);
  if (!result.ok) return [];
  return result.stdout
    .split("\n")
    .slice(1)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((ssid) => ({ ssid, kind: "saved" }));
}

function parseAirportScan(output) {
  return output
    .split("\n")
    .slice(1)
    .map((line) => {
      const match = line.match(/^(.+?)\s+([0-9a-f]{2}(?::[0-9a-f]{2}){5})\s+(-?\d+)\s+(\d+)\s+(.+)$/i);
      if (!match) return null;
      return {
        ssid: match[1].trim(),
        bssid: match[2],
        rssi: Number(match[3]),
        channel: match[4],
        security: match[5].trim(),
        kind: "visible",
      };
    })
    .filter(Boolean)
    .filter((network) => network.ssid);
}

async function getVisibleNetworks() {
  const result = await run(airportPath, ["-s"], { timeout: 12000 });
  if (!result.ok) return [];
  return parseAirportScan(result.stdout);
}

function parseSystemProfiler(output, device) {
  const lines = output.split("\n");
  const start = lines.findIndex((line) => line.trim() === `${device}:`);
  if (start < 0) return { current: null, visible: [] };

  const end = lines.findIndex((line, index) => index > start && /^        \S/.test(line));
  const block = lines.slice(start, end > start ? end : undefined);
  const networks = [];
  let mode = "";
  let active = null;

  const commit = () => {
    if (active?.ssid) networks.push(active);
    active = null;
  };

  for (const line of block) {
    if (/Current Network Information:/.test(line)) {
      commit();
      mode = "current";
      continue;
    }
    if (/Other Local Wi-Fi Networks:/.test(line)) {
      commit();
      mode = "visible";
      continue;
    }

    const ssidMatch = line.match(/^ {12}(.+):$/);
    if (ssidMatch && mode) {
      commit();
      active = {
        ssid: ssidMatch[1].trim(),
        kind: mode === "current" ? "current" : "visible",
        current: mode === "current",
      };
      continue;
    }

    if (!active) continue;
    const fieldMatch = line.match(/^ {14}([^:]+):\s*(.+)$/);
    if (!fieldMatch) continue;
    const key = fieldMatch[1].trim();
    const value = fieldMatch[2].trim();
    if (key === "Security") active.security = value;
    if (key === "Channel") active.channel = value;
    if (key === "Signal / Noise") {
      const rssi = value.match(/(-?\d+)\s*dBm/)?.[1];
      if (rssi) active.rssi = Number(rssi);
    }
  }

  commit();
  return {
    current: networks.find((network) => network.current) ?? null,
    visible: networks.filter((network) => !network.current),
  };
}

async function getSystemProfilerNetworks(device) {
  const result = await run("system_profiler", ["SPAirPortDataType"], { timeout: 15000 });
  if (!result.ok) return { current: null, visible: [] };
  return parseSystemProfiler(result.stdout, device);
}

function mergeNetworks(current, saved, visible) {
  const bySsid = new Map();
  for (const network of visible) bySsid.set(network.ssid, network);
  for (const network of saved) {
    bySsid.set(network.ssid, { ...bySsid.get(network.ssid), ...network, saved: true });
  }
  if (current) {
    bySsid.set(current.ssid, { ...bySsid.get(current.ssid), ...current, current: true, saved: true });
  }
  return [...bySsid.values()].sort((a, b) => {
    if (a.current) return -1;
    if (b.current) return 1;
    if (a.saved && !b.saved) return -1;
    if (!a.saved && b.saved) return 1;
    return (b.rssi ?? -100) - (a.rssi ?? -100);
  });
}

async function readSnapshot() {
  const device = await getWifiInterface();
  const [networkSetupCurrent, saved, airportVisible, profiler] = await Promise.all([
    getCurrentNetwork(device),
    getPreferredNetworks(device),
    getVisibleNetworks(),
    getSystemProfilerNetworks(device),
  ]);
  const current = networkSetupCurrent ?? profiler.current;
  const visible = airportVisible.length ? airportVisible : profiler.visible;
  return {
    device,
    current,
    saved,
    visible,
    networks: mergeNetworks(current, saved, visible),
    passwordPolicy: "Passwords are not exported. Use macOS Keychain prompts only for explicit future reveal actions.",
    updatedAt: new Date().toISOString(),
  };
}

async function keychainItemExists(args) {
  const result = await run("security", ["find-generic-password", ...args]);
  return result.ok;
}

async function readKeychainPassword(ssid) {
  const shareMapCredential = await run("security", [
    "find-generic-password",
    "-s",
    shareMapKeychainService,
    "-a",
    ssid,
    "-w",
  ]);
  if (shareMapCredential.ok && shareMapCredential.stdout.trim()) {
    return { password: shareMapCredential.stdout.trim(), source: "sharemap-keychain" };
  }

  const systemCredential = await run("security", [
    "find-generic-password",
    "-D",
    "AirPort network password",
    "-a",
    ssid,
    "-w",
  ]);
  if (systemCredential.ok && systemCredential.stdout.trim()) {
    return { password: systemCredential.stdout.trim(), source: "macos-keychain" };
  }

  return null;
}

async function getCredentialReadiness(ssid) {
  const [shareMapCredential, systemCredential] = await Promise.all([
    keychainItemExists(["-s", shareMapKeychainService, "-a", ssid]),
    keychainItemExists(["-D", "AirPort network password", "-a", ssid]),
  ]);
  return { shareMapCredential, systemCredential };
}

async function readJson(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function send(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "http://127.0.0.1:5173",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  response.end(JSON.stringify(payload, null, 2));
}

const server = createServer(async (request, response) => {
  try {
    if (request.method === "OPTIONS") return send(response, 200, { ok: true });

    if (request.method === "GET" && request.url === "/api/wifi") {
      return send(response, 200, await readSnapshot());
    }

    if (request.method === "POST" && request.url === "/api/wifi/forget") {
      const body = await readJson(request);
      const ssid = String(body.ssid ?? "").trim();
      const confirm = String(body.confirm ?? "");
      if (!ssid || confirm !== ssid) {
        return send(response, 400, { ok: false, error: "SSID confirmation is required." });
      }
      const device = await getWifiInterface();
      const result = await run("networksetup", ["-removepreferredwirelessnetwork", device, ssid]);
      if (!result.ok) return send(response, 500, { ok: false, error: result.stderr || result.stdout });
      return send(response, 200, { ok: true, ssid, device, output: result.stdout.trim() });
    }

    if (request.method === "POST" && request.url === "/api/wifi/connect/check") {
      const body = await readJson(request);
      const ssid = String(body.ssid ?? "").trim();
      if (!ssid) return send(response, 400, { ok: false, error: "SSID is required." });
      const snapshot = await readSnapshot();
      return send(response, 200, {
        ok: true,
        ssid,
        current: snapshot.current?.ssid === ssid,
        saved: snapshot.saved.some((network) => network.ssid === ssid),
        visible: snapshot.visible.some((network) => network.ssid === ssid),
        ...(await getCredentialReadiness(ssid)),
      });
    }

    if (request.method === "POST" && request.url === "/api/wifi/vault/import") {
      const body = await readJson(request);
      const ssid = String(body.ssid ?? "").trim();
      const confirm = String(body.confirm ?? "");
      if (!ssid || confirm !== ssid) {
        return send(response, 400, { ok: false, error: "SSID confirmation is required." });
      }
      const credential = await readKeychainPassword(ssid);
      if (!credential) {
        return send(response, 409, {
          ok: false,
          error: "No readable macOS Wi-Fi credential was found. Connect normally once, then retry secure import.",
        });
      }
      const stored = await run("security", [
        "add-generic-password",
        "-U",
        "-s",
        shareMapKeychainService,
        "-a",
        ssid,
        "-w",
        credential.password,
      ]);
      credential.password = "";
      if (!stored.ok) return send(response, 500, { ok: false, error: stored.stderr || "Keychain import failed." });
      return send(response, 200, { ok: true, ssid, storedIn: shareMapKeychainService });
    }

    if (request.method === "POST" && request.url === "/api/wifi/vault/store") {
      const body = await readJson(request);
      const ssid = String(body.ssid ?? "").trim();
      const confirm = String(body.confirm ?? "");
      let password = String(body.password ?? "");
      if (!ssid || confirm !== ssid || !password) {
        password = "";
        return send(response, 400, { ok: false, error: "SSID confirmation and password are required." });
      }
      const stored = await run("security", [
        "add-generic-password",
        "-U",
        "-s",
        shareMapKeychainService,
        "-a",
        ssid,
        "-w",
        password,
      ]);
      password = "";
      if (!stored.ok) return send(response, 500, { ok: false, error: stored.stderr || "Keychain store failed." });
      return send(response, 200, { ok: true, ssid, storedIn: shareMapKeychainService });
    }

    if (request.method === "POST" && request.url === "/api/wifi/connect") {
      const body = await readJson(request);
      const ssid = String(body.ssid ?? "").trim();
      const confirm = String(body.confirm ?? "");
      if (!ssid || confirm !== ssid) {
        return send(response, 400, { ok: false, error: "SSID confirmation is required." });
      }

      const before = await readSnapshot();
      if (before.current?.ssid === ssid) {
        return send(response, 200, { ok: true, ssid, alreadyConnected: true, credentialSource: "active-network" });
      }

      const credential = await readKeychainPassword(ssid);
      if (!credential) {
        return send(response, 409, {
          ok: false,
          error: "No ShareMap or macOS Keychain credential is available for this SSID.",
        });
      }
      const device = before.device;
      const connected = await run("networksetup", ["-setairportnetwork", device, ssid, credential.password], { timeout: 20000 });
      const credentialSource = credential.source;
      credential.password = "";
      if (!connected.ok) {
        return send(response, 500, { ok: false, error: connected.stderr || connected.stdout || "Connection failed." });
      }

      const after = await readSnapshot();
      const isConnected = after.current?.ssid === ssid;
      return send(response, isConnected ? 200 : 409, {
        ok: isConnected,
        ssid,
        device,
        connected: isConnected,
        credentialSource,
        error: isConnected ? undefined : "macOS did not report the requested network as current.",
      });
    }

    return send(response, 404, { ok: false, error: "Not found" });
  } catch (error) {
    return send(response, 500, { ok: false, error: error.message });
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`[sharemap-wifi-api] listening on http://127.0.0.1:${port}`);
});
