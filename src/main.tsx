import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Activity,
  BriefcaseBusiness,
  Building2,
  Check,
  ChevronRight,
  Clock3,
  Compass,
  Coffee,
  Download,
  Dumbbell,
  Filter,
  Flame,
  Flower2,
  Gauge,
  HeartHandshake,
  Hotel,
  Landmark,
  Layers3,
  MapPin,
  MessageCircle,
  Navigation,
  Palette,
  QrCode,
  Radar,
  RefreshCw,
  Route,
  Search,
  ShieldCheck,
  Smartphone,
  Star,
  Trash2,
  UtensilsCrossed,
  PersonStanding,
  Wifi,
  Zap,
} from "lucide-react";
import {
  accessLabels,
  mvpSpecs,
  roadmap,
  technicalTracks,
  type AccessType,
  type WifiPoint,
  type Zone,
} from "./sharemapData";
import {
  CapturePipeline,
  loadCaptureRecords,
  type CaptureNetwork,
  type CaptureRecord,
} from "./CapturePipeline";
import { nuanuLocations, nuanuWifiZone, type NuanuLocation, type NuanuPlaceKind } from "./nuanuData";
import { ubudVenues, venueCategoryLabels, type UbudVenue, type VenueCategory } from "./ubudVenues";
import "./styles.css";

type LaptopWifiNetwork = {
  ssid: string;
  kind?: "current" | "saved" | "visible";
  current?: boolean;
  saved?: boolean;
  rssi?: number;
  channel?: string;
  security?: string;
};

type LaptopWifiSnapshot = {
  device: string;
  current: LaptopWifiNetwork | null;
  saved: LaptopWifiNetwork[];
  visible: LaptopWifiNetwork[];
  networks: LaptopWifiNetwork[];
  passwordPolicy: string;
  updatedAt: string;
};

function venueForSsid(ssid: string) {
  const normalized = ssid.trim().toLowerCase();
  return ubudVenues.find((venue) => venue.wifiSsids?.some((candidate) => candidate.toLowerCase() === normalized));
}

function localPointFromNetwork(network: LaptopWifiNetwork, index: number): WifiPoint {
  const linkedVenue = venueForSsid(network.ssid);
  const baliAnchor = { lat: -8.6486, lng: 115.1371 };
  const ring = 0.018 + index * 0.004;
  const angle = index * 1.35;
  const current = Boolean(network.current);
  const saved = Boolean(network.saved);

  return {
    id: `local-${network.ssid}`,
    name: linkedVenue ? `${linkedVenue.name} Wi-Fi` : network.ssid,
    zone: linkedVenue ? "Ubud" : "Canggu",
    lat: linkedVenue?.lat ?? baliAnchor.lat + Math.sin(angle) * ring,
    lng: linkedVenue?.lng ?? baliAnchor.lng + Math.cos(angle) * ring,
    speedMbps: network.rssi ? Math.max(1, Math.min(100, network.rssi + 100)) : current ? 100 : 35,
    reliability: current ? 99 : saved ? 88 : 68,
    distance: current ? "this laptop" : "nearby scan",
    access: current ? "verified" : saved ? "partner" : "community",
    price: "local device",
    bestFor: current ? ["current network", "laptop test", "connect flow"] : ["local scan", "import test"],
    updated: "Live",
    notes: current
      ? "Current Wi-Fi from this laptop. Password is not exported into ShareMap."
      : saved
        ? "Saved Wi-Fi profile from this laptop. Use forget to remove it from macOS preferred networks."
        : "Visible Wi-Fi from local scan. It is not saved and no password is available.",
    source: "laptop",
    ssid: network.ssid,
    localKind: current ? "current" : saved ? "saved" : "visible",
    security: network.security,
    rssi: network.rssi,
    wifiAvailable: Boolean(network.current || typeof network.rssi === "number"),
    wifiConnected: Boolean(network.current),
    address: linkedVenue?.address,
    coordinateVerified: Boolean(linkedVenue?.coordinateSource),
  };
}

function pointFromVenue(venue: UbudVenue, snapshot?: LaptopWifiSnapshot | null): WifiPoint {
  const linkedNetwork = snapshot?.networks.find((network) =>
    venue.wifiSsids?.some((ssid) => ssid.toLowerCase() === network.ssid.toLowerCase()),
  );
  return {
    id: `venue-${venue.id}`,
    name: venue.name,
    zone: "Ubud",
    lat: venue.lat,
    lng: venue.lng,
    speedMbps: linkedNetwork?.rssi ? Math.max(1, Math.min(100, linkedNetwork.rssi + 100)) : venue.wifiScore,
    reliability: venue.referralFit,
    distance: `#${venue.rank} ${venueCategoryLabels[venue.category]}`,
    access: venue.category === "stay" || venue.category === "food" ? "verified" : "partner",
    price: venue.priceTier,
    bestFor: venue.tags,
    updated: venue.coordinateSource ? "Verified coordinates" : "Curated",
    notes: linkedNetwork?.current ? `${venue.note} This Mac is connected to ${linkedNetwork.ssid}.` : venue.note,
    source: "venue",
    venueCategory: venue.category,
    referralFit: venue.referralFit,
    googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venue.name} Ubud Bali`)}`,
    osmandUrl: `geo:${venue.lat},${venue.lng}?q=${encodeURIComponent(venue.name)}`,
    address: venue.address,
    coordinateVerified: Boolean(venue.coordinateSource),
    ssid: linkedNetwork?.ssid ?? venue.wifiSsids?.[0],
    security: linkedNetwork?.security,
    rssi: linkedNetwork?.rssi,
    wifiAvailable: Boolean(linkedNetwork?.current || typeof linkedNetwork?.rssi === "number"),
    wifiConnected: Boolean(linkedNetwork?.current),
  };
}

function pointFromNuanu(location: NuanuLocation, snapshot?: LaptopWifiSnapshot | null): WifiPoint {
  const linkedNetwork = snapshot?.networks.find((network) =>
    nuanuWifiZone.ssids.some((ssid) => ssid.toLowerCase() === network.ssid.toLowerCase()),
  );
  const connected = Boolean(linkedNetwork?.current);
  const available = connected || typeof linkedNetwork?.rssi === "number";

  return {
    id: `nuanu-${location.id}`,
    name: location.name,
    zone: "Nuanu",
    lat: location.lat,
    lng: location.lng,
    speedMbps: linkedNetwork?.rssi ? Math.max(1, Math.min(100, linkedNetwork.rssi + 100)) : 80,
    reliability: connected ? 99 : available ? 94 : 90,
    distance: "inside campus zone",
    access: "open",
    price: "open Wi-Fi",
    bestFor: location.tags,
    updated: connected ? "Live on this Mac" : "Official Nuanu data",
    notes: `${location.summary} Wi-Fi coverage is represented by the Nuanu territory zone, not by this venue marker.`,
    source: "nuanu",
    ssid: linkedNetwork?.ssid ?? nuanuWifiZone.ssids[0],
    security: linkedNetwork?.security ?? "None",
    rssi: linkedNetwork?.rssi,
    wifiAvailable: available,
    wifiConnected: connected,
    address: nuanuWifiZone.address,
    coordinateVerified: true,
    imageUrl: location.imageUrl,
    hours: location.hours,
    officialUrl: nuanuWifiZone.sourceUrl,
    placeKind: location.kind,
    wifiZoneName: nuanuWifiZone.name,
    googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${location.name} Nuanu Bali`)}`,
    osmandUrl: `geo:${location.lat},${location.lng}?q=${encodeURIComponent(location.name)}`,
  };
}

function pointFromCapture(record: CaptureRecord, snapshot?: LaptopWifiSnapshot | null): WifiPoint | null {
  if (record.status !== "published" || record.lat === undefined || record.lng === undefined) return null;
  const linkedNetwork = snapshot?.networks.find((network) => network.ssid === record.ssid);
  const category: VenueCategory =
    record.category === "hotel" ? "stay" : record.category === "wellness" ? "spa" : "food";
  return {
    id: `expert-${record.id}`,
    name: record.name,
    zone: "Ubud",
    lat: record.lat,
    lng: record.lng,
    speedMbps: linkedNetwork?.rssi ? Math.max(1, Math.min(100, linkedNetwork.rssi + 100)) : record.wifiRating * 20,
    reliability: (record.placeRating || record.wifiRating) * 20,
    distance: record.locationConfidence === "gps" ? "expert GPS" : "location candidate",
    access: "verified",
    price: record.priceTier,
    bestFor: record.workFriendly ? ["expert added", "laptop work", record.category] : ["expert added", record.category],
    updated: "Expert observation",
    notes: record.note || `Added by an authenticated ShareMap expert while connected to ${record.ssid}.`,
    source: "laptop",
    ssid: record.ssid,
    security: record.security,
    rssi: linkedNetwork?.rssi ?? record.rssi,
    wifiAvailable: Boolean(linkedNetwork?.current || typeof linkedNetwork?.rssi === "number"),
    wifiConnected: Boolean(linkedNetwork?.current),
    venueCategory: category,
    address: record.area,
    coordinateVerified: true,
    googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${record.lat},${record.lng}`,
    osmandUrl: `geo:${record.lat},${record.lng}?q=${encodeURIComponent(record.name)}`,
  };
}

function xmlEscape(value: string) {
  return value.replace(/[<>&"']/g, (char) => {
    const entities: Record<string, string> = {
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      "\"": "&quot;",
      "'": "&apos;",
    };
    return entities[char];
  });
}

function downloadText(filename: string, mimeType: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function exportGpx() {
  const waypoints = ubudVenues
    .map(
      (venue) =>
        `  <wpt lat="${venue.lat}" lon="${venue.lng}"><name>${xmlEscape(venue.name)}</name><type>${xmlEscape(venueCategoryLabels[venue.category])}</type><desc>${xmlEscape(`${venue.segment} · ${venue.priceTier} · referral ${venue.referralFit}%`)}</desc></wpt>`,
    )
    .join("\n");
  downloadText(
    "sharemap-ubud-venues.gpx",
    "application/gpx+xml",
    `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="ShareMap Hub">\n${waypoints}\n</gpx>\n`,
  );
}

function exportKml() {
  const placemarks = ubudVenues
    .map(
      (venue) =>
        `  <Placemark><name>${xmlEscape(venue.name)}</name><description>${xmlEscape(`${venueCategoryLabels[venue.category]} · ${venue.segment} · ${venue.priceTier} · referral ${venue.referralFit}%`)}</description><Point><coordinates>${venue.lng},${venue.lat},0</coordinates></Point></Placemark>`,
    )
    .join("\n");
  downloadText(
    "sharemap-ubud-venues.kml",
    "application/vnd.google-earth.kml+xml",
    `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>ShareMap Ubud Venues</name>\n${placemarks}\n</Document></kml>\n`,
  );
}

const markerIcons: Record<VenueCategory, React.ReactNode> = {
  food: <Coffee />,
  yoga: <PersonStanding />,
  gym: <Dumbbell />,
  sauna: <Flame />,
  spa: <Flower2 />,
  stay: <Hotel />,
};

const nuanuMarkerIcons: Record<NuanuPlaceKind, React.ReactNode> = {
  food: <UtensilsCrossed />,
  art: <Palette />,
  wellness: <Flower2 />,
  landmark: <Landmark />,
};

function makeIcon(point: WifiPoint, active: boolean) {
  const color = point.access === "verified" ? "#0f9f6e" : point.access === "partner" ? "#306ee8" : point.access === "community" ? "#a05a00" : "#5a6678";
  const markerIcon = point.placeKind
    ? nuanuMarkerIcons[point.placeKind]
    : point.venueCategory
      ? markerIcons[point.venueCategory]
      : <Wifi />;
  const icon = renderToStaticMarkup(markerIcon);
  const wifiState = point.wifiConnected ? '<span class="wifi-dot connected"></span>' : point.wifiAvailable ? '<span class="wifi-dot"></span>' : "";
  return L.divIcon({
    className: "share-marker-wrap",
    html: `<div class="share-marker ${active ? "active" : ""}" style="--marker:${color}">${icon}${wifiState}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

function MapView({
  selected,
  filteredPoints,
  showNuanuZone,
  nuanuConnected,
  onSelect,
}: {
  selected: WifiPoint;
  filteredPoints: WifiPoint[];
  showNuanuZone: boolean;
  nuanuConnected: boolean;
  onSelect: (point: WifiPoint) => void;
}) {
  const mapNode = React.useRef<HTMLDivElement | null>(null);
  const mapRef = React.useRef<L.Map | null>(null);
  const markersRef = React.useRef<L.Marker[]>([]);
  const zoneLayerRef = React.useRef<L.Polygon | null>(null);

  React.useEffect(() => {
    if (!mapNode.current || mapRef.current) return;

    mapRef.current = L.map(mapNode.current, {
      center: [-8.5069, 115.2625],
      zoom: 13,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(mapRef.current);

    L.control.zoom({ position: "bottomright" }).addTo(mapRef.current);
  }, []);

  React.useEffect(() => {
    if (!mapRef.current) return;
    zoneLayerRef.current?.remove();
    zoneLayerRef.current = null;
    if (!showNuanuZone) return;

    const zoneLayer = L.polygon(nuanuWifiZone.polygon, {
      color: nuanuConnected ? "#087a59" : "#167c68",
      fillColor: nuanuConnected ? "#28b487" : "#55b6a0",
      fillOpacity: nuanuConnected ? 0.2 : 0.13,
      weight: 3,
    }).addTo(mapRef.current);
    const tooltip = document.createElement("span");
    tooltip.textContent = `${nuanuWifiZone.name} · Wi-Fi zone · ${nuanuWifiZone.ssids[0]}${nuanuConnected ? " · connected" : ""}`;
    zoneLayer.bindTooltip(tooltip, { sticky: true });
    zoneLayerRef.current = zoneLayer;
  }, [nuanuConnected, showNuanuZone]);

  React.useEffect(() => {
    if (!mapRef.current) return;
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = filteredPoints.map((point) => {
      const marker = L.marker([point.lat, point.lng], {
        icon: makeIcon(point, point.id === selected.id),
      });
      const tooltip = document.createElement("span");
      const category = point.placeKind ?? (point.venueCategory ? venueCategoryLabels[point.venueCategory] : "Wi-Fi");
      tooltip.textContent = `${point.name} · ${category}${point.wifiConnected ? " · connected" : point.wifiAvailable ? " · Wi-Fi" : ""}`;
      marker.bindTooltip(tooltip, { direction: "top", offset: [0, -16] });
      marker.on("click", () => onSelect(point));
      marker.addTo(mapRef.current as L.Map);
      return marker;
    });
  }, [filteredPoints, onSelect, selected.id]);

  React.useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.flyTo([selected.lat, selected.lng], selected.source === "nuanu" ? 16 : selected.source === "venue" ? 14 : selected.zone === "Uluwatu" ? 11 : 12, {
      duration: 0.8,
    });
  }, [selected]);

  return <div className="map-canvas" ref={mapNode} aria-label="Interactive Bali Wi-Fi map" />;
}

function App() {
  const [laptopWifi, setLaptopWifi] = useState<LaptopWifiSnapshot | null>(null);
  const [wifiLoading, setWifiLoading] = useState(false);
  const [wifiError, setWifiError] = useState("");
  const [showLaptopPoints, setShowLaptopPoints] = useState(false);
  const [selectedId, setSelectedId] = useState(`venue-${ubudVenues[0].id}`);
  const [zone, setZone] = useState<Zone | "All">("All");
  const [access, setAccess] = useState<AccessType | "all">("all");
  const [venueCategory, setVenueCategory] = useState<VenueCategory | "all">("all");
  const [query, setQuery] = useState("");
  const [connected, setConnected] = useState(false);
  const [connectionMessage, setConnectionMessage] = useState("");
  const [wifiPassword, setWifiPassword] = useState("");
  const [captureRecords, setCaptureRecords] = useState<CaptureRecord[]>(() => loadCaptureRecords());
  const [captureOpen, setCaptureOpen] = useState(false);
  const [captureNetworkOverride, setCaptureNetworkOverride] = useState<CaptureNetwork | null>(null);

  const venuePoints = useMemo(() => ubudVenues.map((venue) => pointFromVenue(venue, laptopWifi)), [laptopWifi]);
  const nuanuPoints = useMemo(() => nuanuLocations.map((location) => pointFromNuanu(location, laptopWifi)), [laptopWifi]);
  const expertPoints = useMemo(
    () => captureRecords.map((record) => pointFromCapture(record, laptopWifi)).filter((point): point is WifiPoint => Boolean(point)),
    [captureRecords, laptopWifi],
  );
  const laptopPoints = useMemo(
    () => (showLaptopPoints ? laptopWifi?.networks.map(localPointFromNetwork) ?? [] : []),
    [laptopWifi, showLaptopPoints],
  );
  const allPoints = useMemo(
    () => [...expertPoints, ...nuanuPoints, ...venuePoints, ...laptopPoints],
    [expertPoints, laptopPoints, nuanuPoints, venuePoints],
  );
  const mappablePoints = useMemo(
    () => allPoints.filter((point) => point.coordinateVerified),
    [allPoints],
  );
  const selected = mappablePoints.find((point) => point.id === selectedId) ?? mappablePoints[0] ?? venuePoints[0];

  const filteredPoints = useMemo(() => {
    return mappablePoints.filter((point) => {
      const inZone = zone === "All" || point.zone === zone;
      const inAccess = access === "all" || point.access === access;
      const inCategory = venueCategory === "all" || point.venueCategory === venueCategory || point.source !== "venue";
      const text = `${point.name} ${point.zone} ${point.ssid ?? ""} ${point.bestFor.join(" ")}`.toLowerCase();
      return inZone && inAccess && inCategory && text.includes(query.toLowerCase());
    });
  }, [access, mappablePoints, query, venueCategory, zone]);

  const visibleSelected = filteredPoints.some((point) => point.id === selected.id)
    ? selected
    : filteredPoints[0] ?? selected;
  const isNuanuContext = visibleSelected.zone === "Nuanu" || laptopWifi?.current?.ssid === nuanuWifiZone.ssids[0];
  const nuanuConnected = Boolean(
    laptopWifi?.current && nuanuWifiZone.ssids.some((ssid) => ssid.toLowerCase() === laptopWifi.current?.ssid.toLowerCase()),
  );
  const isOpenWifi = visibleSelected.source === "nuanu" || visibleSelected.security?.toLowerCase() === "none";

  React.useEffect(() => {
    if (!filteredPoints.some((point) => point.id === selectedId) && filteredPoints[0]) {
      setSelectedId(filteredPoints[0].id);
    }
  }, [filteredPoints, selectedId]);

  const handleSelect = (point: WifiPoint) => {
    setSelectedId(point.id);
    setConnected(false);
    setConnectionMessage("");
  };

  const loadLaptopWifi = async () => {
    setWifiLoading(true);
    setWifiError("");
    try {
      const response = await fetch("/api/wifi");
      if (!response.ok) throw new Error(`Wi-Fi API returned ${response.status}`);
      const snapshot = (await response.json()) as LaptopWifiSnapshot;
      setLaptopWifi(snapshot);
      if (snapshot.current) {
        const inNuanuZone = nuanuWifiZone.ssids.some(
          (ssid) => ssid.toLowerCase() === snapshot.current?.ssid.toLowerCase(),
        );
        if (inNuanuZone) {
          setZone("Nuanu");
          setSelectedId("nuanu-longhouse-foodcourt");
          return;
        }
        const currentVenue = venueForSsid(snapshot.current.ssid);
        if (currentVenue) setSelectedId(`venue-${currentVenue.id}`);
      }
    } catch (error) {
      setWifiError(error instanceof Error ? error.message : "Cannot load laptop Wi-Fi");
    } finally {
      setWifiLoading(false);
    }
  };

  React.useEffect(() => {
    void loadLaptopWifi();
  }, []);

  React.useEffect(() => {
    const current = laptopWifi?.current;
    if (!current) return;
    const known =
      Boolean(venueForSsid(current.ssid)) ||
      nuanuWifiZone.ssids.some((ssid) => ssid.toLowerCase() === current.ssid.toLowerCase()) ||
      captureRecords.some((record) => record.ssid === current.ssid && record.status === "published");
    const snoozed = sessionStorage.getItem(`sharemap.capture.snoozed.${current.ssid}`) === "true";
    if (!known && !snoozed) {
      setCaptureNetworkOverride(null);
      setCaptureOpen(true);
    }
  }, [captureRecords, laptopWifi?.current?.ssid]);

  const handleCaptureSaved = (record: CaptureRecord) => {
    setCaptureRecords(loadCaptureRecords());
    if (record.status === "published" && record.lat !== undefined && record.lng !== undefined) {
      setZone("Ubud");
      setVenueCategory("all");
      setSelectedId(`expert-${record.id}`);
    }
  };

  const forgetNetwork = async (ssid: string) => {
    if (!window.confirm(`Forget saved Wi-Fi "${ssid}" on this Mac?`)) return;
    setWifiLoading(true);
    setWifiError("");
    try {
      const response = await fetch("/api/wifi/forget", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ssid, confirm: ssid }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? `Forget failed: ${response.status}`);
      await loadLaptopWifi();
    } catch (error) {
      setWifiError(error instanceof Error ? error.message : "Cannot forget network");
    } finally {
      setWifiLoading(false);
    }
  };

  const runWifiAction = async (path: string, ssid: string, successMessage: string) => {
    setWifiLoading(true);
    setWifiError("");
    setConnectionMessage("");
    try {
      const response = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ssid, confirm: ssid }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? `Wi-Fi action failed: ${response.status}`);
      setConnectionMessage(successMessage);
      setConnected(path === "/api/wifi/connect");
      await loadLaptopWifi();
      return payload;
    } catch (error) {
      setWifiError(error instanceof Error ? error.message : "Wi-Fi action failed");
      return null;
    } finally {
      setWifiLoading(false);
    }
  };

  const secureNetwork = async (ssid: string) => {
    if (!window.confirm(`Securely import "${ssid}" into the ShareMap macOS Keychain vault? The password will not enter the project or browser.`)) return;
    await runWifiAction("/api/wifi/vault/import", ssid, `${ssid} is secured for a reconnect test.`);
  };

  const storeNetworkPassword = async (ssid: string) => {
    if (!wifiPassword) return;
    setWifiLoading(true);
    setWifiError("");
    try {
      const response = await fetch("/api/wifi/vault/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ssid, confirm: ssid, password: wifiPassword }),
      });
      setWifiPassword("");
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? `Keychain store failed: ${response.status}`);
      setConnectionMessage(`${ssid} is secured in the ShareMap macOS Keychain vault.`);
    } catch (error) {
      setWifiPassword("");
      setWifiError(error instanceof Error ? error.message : "Cannot secure Wi-Fi password");
    } finally {
      setWifiLoading(false);
    }
  };

  const connectNetwork = async (ssid: string) => {
    await runWifiAction("/api/wifi/connect", ssid, `macOS reports ${ssid} as the active network.`);
  };

  return (
    <main className="app-shell">
      <section className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <Wifi size={22} />
          </div>
          <div>
            <p>ShareMap Hub</p>
            <span>Bali places and Wi-Fi zones</span>
          </div>
        </div>
        <div className="top-actions">
          <button className="icon-button" aria-label="Export GPX for OsmAnd" onClick={exportGpx}>
            <Route size={18} />
          </button>
          <button className="icon-button" aria-label="Export KML for Google My Maps" onClick={exportKml}>
            <Download size={18} />
          </button>
          <button
            className="primary-action"
            onClick={() => {
              setCaptureNetworkOverride(null);
              setCaptureOpen(true);
            }}
            disabled={!laptopWifi?.current}
          >
            <ShieldCheck size={18} />
            Expert · Add place
          </button>
        </div>
      </section>

      <section className="hero-grid">
        <div className="map-panel">
          <div className="map-toolbar">
            <div className="search-field">
              <Search size={17} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search venues, tags, zones, SSID"
              />
            </div>
            <select value={zone} onChange={(event) => setZone(event.target.value as Zone | "All")} aria-label="Zone">
              <option value="All">All map</option>
              <option value="Canggu">Canggu</option>
              <option value="Ubud">Ubud</option>
              <option value="Nuanu">Nuanu</option>
              <option value="Seminyak">Seminyak</option>
              <option value="Uluwatu">Uluwatu</option>
              <option value="Sanur">Sanur</option>
              <option value="Denpasar">Denpasar</option>
            </select>
            <select value={access} onChange={(event) => setAccess(event.target.value as AccessType | "all")} aria-label="Access">
              <option value="all">All access</option>
              <option value="verified">Verified</option>
              <option value="partner">Partner</option>
              <option value="community">Community</option>
              <option value="open">Open</option>
            </select>
            <select value={venueCategory} onChange={(event) => setVenueCategory(event.target.value as VenueCategory | "all")} aria-label="Category">
              <option value="all">All categories</option>
              <option value="food">Cafe & Restaurants</option>
              <option value="yoga">Yoga</option>
              <option value="gym">Gyms</option>
              <option value="sauna">Baths & Saunas</option>
              <option value="spa">Spa Complexes</option>
              <option value="stay">Stays</option>
            </select>
          </div>
          <MapView
            selected={visibleSelected}
            filteredPoints={filteredPoints}
            showNuanuZone={zone === "All" || zone === "Nuanu"}
            nuanuConnected={nuanuConnected}
            onSelect={handleSelect}
          />
          <div className="map-status">
            <span>
              <Navigation size={15} />
              Current Wi-Fi: {laptopWifi?.current?.ssid ?? "detecting"}
            </span>
            <span>
              <Radar size={15} />
              {filteredPoints.length} points visible
            </span>
            <span>
              <BriefcaseBusiness size={15} />
              {nuanuLocations.length} Nuanu places
            </span>
            <span>
              <Wifi size={15} />
              {nuanuConnected ? "Nuanu zone connected" : `${laptopPoints.length} laptop Wi-Fi`}
            </span>
          </div>
        </div>

        <aside className="connect-panel">
          <div className="panel-kicker">
            <Zap size={16} />
            {isNuanuContext ? "Nuanu live layer" : "MVP connection flow"}
          </div>
          <h1>
            {isNuanuContext
              ? "Nuanu is one connected Wi-Fi zone."
              : "Ubud places that create demand, referrals, and Wi-Fi usage."}
          </h1>
          <p className="lead">
            {isNuanuContext
              ? `The whole creative city is mapped as the ${nuanuWifiZone.ssids[0]} coverage area. Venues remain precise, useful places inside it.`
              : "Prototype goal: map venues where affluent travelers already want to eat, practice, recover, train, stay, and share recommendations."}
          </p>

          {isNuanuContext && (
            <div className="nuanu-location-list" aria-label="Nuanu locations">
              {nuanuPoints.map((point) => (
                <button
                  key={point.id}
                  className={point.id === visibleSelected.id ? "nuanu-location active" : "nuanu-location"}
                  onClick={() => handleSelect(point)}
                >
                  <img src={point.imageUrl} alt="" />
                  <span>
                    <strong>{point.name}</strong>
                    <small>{point.notes.split(".")[0]}.</small>
                  </span>
                  <ChevronRight size={16} />
                </button>
              ))}
            </div>
          )}

          <div className="point-card">
            {visibleSelected.imageUrl && (
              <img className="point-photo" src={visibleSelected.imageUrl} alt={visibleSelected.name} />
            )}
            <div className="point-card-head">
              <div>
                <span>
                  {visibleSelected.zone}
                  {visibleSelected.wifiConnected ? " · Wi-Fi connected" : visibleSelected.wifiAvailable ? " · Wi-Fi available" : ""}
                </span>
                <h2>{visibleSelected.name}</h2>
              </div>
              <strong>
                {visibleSelected.source === "venue"
                  ? visibleSelected.price
                  : visibleSelected.source === "nuanu"
                    ? "Open Wi-Fi"
                    : `${visibleSelected.speedMbps} Mbps`}
              </strong>
            </div>
            <div className="metrics">
              <span>
                <Gauge size={15} />
                {visibleSelected.source === "nuanu"
                  ? visibleSelected.hours
                  : visibleSelected.source === "laptop" && visibleSelected.rssi
                    ? `${visibleSelected.rssi} dBm`
                    : `${visibleSelected.reliability}% referral`}
              </span>
              <span>
                <MapPin size={15} />
                {visibleSelected.distance}
              </span>
              <span>
                <Filter size={15} />
                {visibleSelected.source === "venue" && visibleSelected.venueCategory
                  ? venueCategoryLabels[visibleSelected.venueCategory]
                  : visibleSelected.source === "nuanu"
                    ? visibleSelected.placeKind
                    : visibleSelected.source === "laptop"
                    ? visibleSelected.localKind
                    : accessLabels[visibleSelected.access]}
              </span>
            </div>
            {visibleSelected.address && <p className="point-address"><MapPin size={15} /> {visibleSelected.address}</p>}
            <p>{visibleSelected.notes}</p>
            <div className="chips">
              {visibleSelected.bestFor.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
            <button
              className={connected || visibleSelected.wifiConnected ? "connect-button connected" : "connect-button"}
              onClick={() => visibleSelected.ssid ? void connectNetwork(visibleSelected.ssid) : setConnected(true)}
              disabled={wifiLoading}
            >
              {connected || visibleSelected.wifiConnected ? <Check size={18} /> : <Wifi size={18} />}
              {visibleSelected.wifiConnected
                ? `Connected to ${visibleSelected.ssid}`
                : visibleSelected.ssid
                  ? `Connect Mac to ${visibleSelected.ssid}`
                  : connected
                    ? "Layer handoff ready"
                    : "Prepare map handoff"}
            </button>
            {visibleSelected.ssid && !isOpenWifi && (
              <>
                <button className="vault-button" onClick={() => void secureNetwork(visibleSelected.ssid!)} disabled={wifiLoading}>
                  <ShieldCheck size={16} />
                  Import from macOS Keychain
                </button>
                <form className="vault-form" onSubmit={(event) => {
                  event.preventDefault();
                  void storeNetworkPassword(visibleSelected.ssid!);
                }}>
                  <input
                    type="password"
                    value={wifiPassword}
                    onChange={(event) => setWifiPassword(event.target.value)}
                    placeholder="Wi-Fi password for local Keychain"
                    autoComplete="off"
                    aria-label={`Password for ${visibleSelected.ssid}`}
                  />
                  <button type="submit" disabled={!wifiPassword || wifiLoading}>
                    <ShieldCheck size={16} />
                    Secure
                  </button>
                </form>
              </>
            )}
            {connectionMessage && <p className="connection-message">{connectionMessage}</p>}
            {(visibleSelected.source === "venue" || visibleSelected.source === "nuanu") && (
              <div className="handoff-links">
                <a href={visibleSelected.googleMapsUrl} target="_blank" rel="noreferrer">
                  <MapPin size={15} />
                  Google Maps
                </a>
                <a href={visibleSelected.osmandUrl}>
                  <Navigation size={15} />
                  OsmAnd geo
                </a>
              </div>
            )}
          </div>

          {!isNuanuContext && <div className="quick-stack">
            <div>
              <QrCode size={18} />
              Google / OsmAnd / GPX handoff
            </div>
            <div>
              <MessageCircle size={18} />
              Telegram Mini App path
            </div>
            <div>
              <Smartphone size={18} />
              Android widget target
            </div>
          </div>}
        </aside>
      </section>

      <section className="category-band">
        {(Object.keys(venueCategoryLabels) as VenueCategory[]).map((category) => {
          const count = ubudVenues.filter((venue) => venue.category === category).length;
          return (
            <button
              key={category}
              className={venueCategory === category ? "category-pill active" : "category-pill"}
              onClick={() => setVenueCategory(category)}
            >
              <span>{venueCategoryLabels[category]}</span>
              <strong>{count}</strong>
            </button>
          );
        })}
      </section>

      <section className="wifi-lab">
        <div className="wifi-lab-head">
          <div>
            <div className="section-title">
              <Wifi size={20} />
              <h2>Laptop Wi-Fi Lab</h2>
            </div>
            <p>
              Live local integration from this Mac. SSIDs can be imported into the map for testing; passwords stay in macOS Keychain and are not written into the project.
            </p>
          </div>
          <div className="wifi-actions">
            <button className="secondary-action" onClick={() => setShowLaptopPoints((value) => !value)}>
              <MapPin size={17} />
              {showLaptopPoints ? "Hide laptop Wi-Fi" : "Show laptop Wi-Fi"}
            </button>
            <button className="primary-action" onClick={loadLaptopWifi} disabled={wifiLoading}>
              <RefreshCw size={17} />
              {wifiLoading ? "Scanning" : "Reload laptop Wi-Fi"}
            </button>
          </div>
        </div>

        {wifiError && <div className="wifi-error">{wifiError}</div>}

        <div className="wifi-summary">
          <div>
            <span>Adapter</span>
            <strong>{laptopWifi?.device ?? "detecting"}</strong>
          </div>
          <div>
            <span>Current</span>
            <strong>{laptopWifi?.current?.ssid ?? "not connected"}</strong>
          </div>
          <div>
            <span>Saved</span>
            <strong>{laptopWifi?.saved.length ?? 0}</strong>
          </div>
          <div>
            <span>Visible</span>
            <strong>{laptopWifi?.visible.length ?? 0}</strong>
          </div>
        </div>

        <div className="wifi-grid">
          {(laptopWifi?.networks ?? []).slice(0, 18).map((network) => (
            <article className={network.current ? "wifi-card current" : "wifi-card"} key={network.ssid}>
              <div>
                <Wifi size={18} />
                <h3>{network.ssid}</h3>
              </div>
              <p>
                {network.current ? "current" : network.saved ? "saved" : "visible"}
                {network.rssi ? ` · ${network.rssi} dBm` : ""}
                {network.security ? ` · ${network.security}` : ""}
                {venueForSsid(network.ssid) ? ` · ${venueForSsid(network.ssid)?.name}` : ""}
              </p>
              <div className="wifi-card-actions">
                <button onClick={() => {
                  const isNuanuNetwork = nuanuWifiZone.ssids.some(
                    (ssid) => ssid.toLowerCase() === network.ssid.toLowerCase(),
                  );
                  if (isNuanuNetwork) {
                    setZone("Nuanu");
                    handleSelect(nuanuPoints.find((point) => point.id === "nuanu-longhouse-foodcourt") ?? nuanuPoints[0]);
                    return;
                  }
                  setShowLaptopPoints(true);
                  const linkedVenue = venueForSsid(network.ssid);
                  handleSelect(linkedVenue ? pointFromVenue(linkedVenue, laptopWifi) : localPointFromNetwork(network, 0));
                }}>
                  <MapPin size={15} />
                  Focus
                </button>
                {(network.current || network.saved) && network.security?.toLowerCase() !== "none" && (
                  <button onClick={() => void secureNetwork(network.ssid)}>
                    <ShieldCheck size={15} />
                    Secure
                  </button>
                )}
                <button onClick={() => void connectNetwork(network.ssid)}>
                  <Wifi size={15} />
                  Connect
                </button>
                {network.saved && (
                  <button className="danger-action" onClick={() => forgetNetwork(network.ssid)}>
                    <Trash2 size={15} />
                    Forget
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="content-grid">
        <div className="section-block">
          <div className="section-title">
            <Layers3 size={20} />
            <h2>Product Roadmap</h2>
          </div>
          <div className="roadmap-grid">
            {roadmap.map((item) => {
              const Icon = item.icon;
              return (
                <article className="roadmap-item" key={item.title}>
                  <Icon size={21} />
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              );
            })}
          </div>
        </div>

        <div className="section-block">
          <div className="section-title">
            <Compass size={20} />
            <h2>MVP Scope</h2>
          </div>
          <div className="spec-list">
            {mvpSpecs.map((spec) => (
              <div key={spec}>
                <Check size={18} />
                <span>{spec}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ops-band">
        <div>
          <p className="panel-kicker">
            <Activity size={16} />
            Implementation base
          </p>
          <h2>One interface now, shared platform later.</h2>
          <p>
            ShareMap Hub should become the source of truth: clickable prototype, operating dashboard, product specification, partner database, and future API contract for every client.
          </p>
        </div>
        <div className="tech-grid">
          {technicalTracks.map((track) => {
            const Icon = track.icon;
            return (
              <article key={track.label}>
                <Icon size={20} />
                <h3>{track.label}</h3>
                <p>{track.value}</p>
                <ChevronRight size={18} />
              </article>
            );
          })}
        </div>
      </section>

      <section className="location-list">
        <div className="section-title">
          <Building2 size={20} />
          <h2>Ubud Venue Layer</h2>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Point</th>
                <th>Category</th>
                <th>Segment</th>
                <th>Tier</th>
                <th>Referral</th>
                <th>Layer</th>
              </tr>
            </thead>
            <tbody>
              {ubudVenues.map((venue) => (
                <tr key={venue.id} onClick={() => handleSelect(pointFromVenue(venue, laptopWifi))}>
                  <td>
                    <Star size={15} />
                    #{venue.rank} {venue.name}
                  </td>
                  <td>{venueCategoryLabels[venue.category]}</td>
                  <td>{venue.segment}</td>
                  <td>{venue.priceTier}</td>
                  <td>{venue.referralFit}%</td>
                  <td>Google / OsmAnd / ShareHub</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <footer>
        <HeartHandshake size={18} />
        Bali-first ShareMap Hub with verified anchor venues, live Mac Wi-Fi detection, and Keychain-backed reconnect testing.
      </footer>

      {captureRecords.some((record) => record.status === "draft") && !captureOpen && (
        <button
          className="capture-draft-launcher"
          onClick={() => {
            const draft = captureRecords.find((record) => record.status === "draft");
            if (!draft) return;
            setCaptureNetworkOverride({ ssid: draft.ssid, rssi: draft.rssi, security: draft.security });
            setCaptureOpen(true);
          }}
        >
          <Clock3 size={17} />
          Continue place draft
          <strong>{captureRecords.filter((record) => record.status === "draft").length}</strong>
        </button>
      )}

      <CapturePipeline
        network={captureNetworkOverride ?? laptopWifi?.current ?? null}
        open={captureOpen}
        onClose={() => {
          setCaptureOpen(false);
          setCaptureNetworkOverride(null);
        }}
        onSaved={handleCaptureSaved}
      />
    </main>
  );
}

const rootNode = document.getElementById("root")!;
const shareMapGlobal = globalThis as typeof globalThis & {
  __shareMapRoot?: ReturnType<typeof createRoot>;
};
const root = shareMapGlobal.__shareMapRoot ?? createRoot(rootNode);
shareMapGlobal.__shareMapRoot = root;

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
