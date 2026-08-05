import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const children = [
  spawn(process.execPath, [resolve(projectRoot, "scripts/localWifiApi.mjs")], {
    cwd: projectRoot,
    stdio: "inherit",
  }),
  spawn(
    process.execPath,
    [resolve(projectRoot, "node_modules/vite/bin/vite.js"), "--host", "127.0.0.1", ...process.argv.slice(2)],
    { cwd: projectRoot, stdio: "inherit" },
  ),
];

const shutdown = () => {
  for (const child of children) {
    if (!child.killed) child.kill("SIGTERM");
  }
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

for (const child of children) {
  child.on("exit", (code) => {
    if (code && code !== 0) {
      shutdown();
      process.exit(code);
    }
  });
}
