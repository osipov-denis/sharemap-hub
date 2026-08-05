import {
  BadgeCheck,
  Bolt,
  Database,
  Globe2,
  LockKeyhole,
  MessageCircle,
  MonitorSmartphone,
  Smartphone,
} from "lucide-react";

export type AccessType = "open" | "partner" | "community" | "verified";
export type Zone = "Canggu" | "Ubud" | "Nuanu" | "Seminyak" | "Uluwatu" | "Sanur" | "Denpasar";

export type WifiPoint = {
  id: string;
  name: string;
  zone: Zone;
  lat: number;
  lng: number;
  speedMbps: number;
  reliability: number;
  distance: string;
  access: AccessType;
  price: string;
  bestFor: string[];
  updated: string;
  notes: string;
  source?: "seed" | "laptop" | "venue" | "nuanu";
  ssid?: string;
  localKind?: "current" | "saved" | "visible";
  security?: string;
  rssi?: number;
  venueCategory?: import("./ubudVenues").VenueCategory;
  referralFit?: number;
  googleMapsUrl?: string;
  osmandUrl?: string;
  address?: string;
  coordinateVerified?: boolean;
  wifiAvailable?: boolean;
  wifiConnected?: boolean;
  imageUrl?: string;
  hours?: string;
  officialUrl?: string;
  placeKind?: import("./nuanuData").NuanuPlaceKind;
  wifiZoneName?: string;
};

export const accessLabels: Record<AccessType, string> = {
  open: "Open",
  partner: "Partner",
  community: "Community",
  verified: "Verified",
};

export const points: WifiPoint[] = [
  {
    id: "canggu-dojo",
    name: "Canggu Work Garden",
    zone: "Canggu",
    lat: -8.6486,
    lng: 115.1371,
    speedMbps: 145,
    reliability: 96,
    distance: "450 m",
    access: "verified",
    price: "free with coffee",
    bestFor: ["calls", "coding", "creator upload"],
    updated: "Today",
    notes: "Stable fiber, quiet morning zone, owner can confirm password rotation.",
  },
  {
    id: "ubud-flow",
    name: "Ubud Flow Desk",
    zone: "Ubud",
    lat: -8.5069,
    lng: 115.2625,
    speedMbps: 88,
    reliability: 91,
    distance: "18 km",
    access: "partner",
    price: "day pass",
    bestFor: ["deep work", "research", "video calls"],
    updated: "2 h ago",
    notes: "Great backup hub for creators staying inland.",
  },
  {
    id: "seminyak-rooftop",
    name: "Seminyak Rooftop Link",
    zone: "Seminyak",
    lat: -8.6905,
    lng: 115.1687,
    speedMbps: 72,
    reliability: 84,
    distance: "9.5 km",
    access: "community",
    price: "shared",
    bestFor: ["messages", "quick sync", "maps"],
    updated: "Yesterday",
    notes: "Community-confirmed spot; needs active freshness checks.",
  },
  {
    id: "uluwatu-cliff",
    name: "Uluwatu Cliff Signal",
    zone: "Uluwatu",
    lat: -8.8292,
    lng: 115.0849,
    speedMbps: 54,
    reliability: 79,
    distance: "23 km",
    access: "open",
    price: "open",
    bestFor: ["backup", "messenger", "routes"],
    updated: "3 d ago",
    notes: "Tourist-heavy point; password may change often.",
  },
  {
    id: "sanur-harbor",
    name: "Sanur Harbor Mesh",
    zone: "Sanur",
    lat: -8.684,
    lng: 115.2634,
    speedMbps: 64,
    reliability: 86,
    distance: "13 km",
    access: "verified",
    price: "free",
    bestFor: ["travel", "calls", "downloads"],
    updated: "5 h ago",
    notes: "Useful transfer point for island routes and ferry days.",
  },
  {
    id: "denpasar-core",
    name: "Denpasar Admin Core",
    zone: "Denpasar",
    lat: -8.65,
    lng: 115.2167,
    speedMbps: 118,
    reliability: 93,
    distance: "7.8 km",
    access: "partner",
    price: "membership",
    bestFor: ["ops", "uploads", "backup office"],
    updated: "Today",
    notes: "Best candidate for operational fallback and trusted partner tests.",
  },
];

export const roadmap = [
  {
    title: "MVP Hub",
    text: "Web/PWA prototype with Bali map, trusted points, basic connection flow, and product documentation in one interface.",
    icon: Globe2,
  },
  {
    title: "Telegram Mini App",
    text: "Fast entry from Telegram: geolocation permission, nearest points, QR/deep link, saved favorites, no app-store install.",
    icon: MessageCircle,
  },
  {
    title: "Mobile Apps",
    text: "Android first for widgets and nearby actions; iOS with compliant Wi-Fi profiles, location flows, and clear permission states.",
    icon: Smartphone,
  },
  {
    title: "Desktop Companion",
    text: "macOS/Windows helper for power users: nearby trusted SSIDs, diagnostics, and OS-specific connect automation where allowed.",
    icon: MonitorSmartphone,
  },
];

export const mvpSpecs = [
  "Bali-first map with curated Wi-Fi points, status, speed, access type, trust, and freshness.",
  "User auth layer for saved points, own points, trusted reports, and future payments.",
  "Minimal connect flow: nearest point, access instructions, QR/deep link, route handoff.",
  "Data model ready for API: users, points, SSIDs, access policies, reports, checks, subscriptions.",
  "PWA shell now, native wrappers later through shared API and design system.",
];

export const technicalTracks = [
  {
    label: "Data",
    value: "PostGIS-ready points, freshness scores, reports, partner metadata, audit log.",
    icon: Database,
  },
  {
    label: "Auth",
    value: "Telegram login, email magic link, device identity, trusted contributor roles.",
    icon: LockKeyhole,
  },
  {
    label: "Payments",
    value: "Freemium map, partner passes, local memberships, optional traveler bundles.",
    icon: BadgeCheck,
  },
  {
    label: "Connect",
    value: "QR profiles, Android intents, desktop helpers, manual fallback instructions.",
    icon: Bolt,
  },
];
