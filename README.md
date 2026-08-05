# ShareMap Hub

ShareMap Hub is a Bali-first map prototype for trusted places, Wi-Fi observations, and lightweight expert contributions.

The current MVP includes:

- an interactive Leaflet/OpenStreetMap view;
- curated Ubud venue categories and a Nuanu campus Wi-Fi zone;
- live local Wi-Fi detection and reconnect experiments on macOS;
- Quick, Guided, and Expert place-capture flows;
- draft observations that can be completed after leaving a venue;
- GPX/KML handoff foundations for OsmAnd and Google Maps;
- product notes for web, Telegram, Android, iOS, and desktop clients.

## Quick Start

Requirements: Node.js 20 or newer and npm.

```sh
git clone https://github.com/osipov-denis/sharemap-hub.git
cd sharemap-hub
npm ci
npm run dev
```

Open [http://127.0.0.1:5173/](http://127.0.0.1:5173/).

`npm run dev` starts:

- the Vite web application on `127.0.0.1:5173`;
- the local Wi-Fi companion API on `127.0.0.1:8787`.

The map and contribution UI work on any development platform. Live SSID discovery, Keychain storage, forgetting networks, and reconnect actions currently use macOS system commands. Unsupported operations fail locally without exposing credentials.

## Useful Commands

```sh
npm run dev       # web app and local Wi-Fi companion
npm run dev:web   # web app only
npm run dev:api   # local Wi-Fi companion only
npm run build     # type-check and production build
npm run preview   # preview the production build
```

## Data And Privacy

- Wi-Fi passwords are never committed, logged, or returned by the API.
- Explicitly supplied credentials go directly to the local macOS Keychain.
- Expert drafts currently live in browser `localStorage`.
- Unlinked SSIDs are not assigned invented coordinates.
- GPS is requested only through an explicit action unless permission was already granted.

See [local Wi-Fi integration](docs/local-wifi-integration.md) and the [expert capture pipeline](docs/expert-capture-pipeline.md) for implementation details.

## Collaboration

Fork the repository or create a branch, run `npm run build`, and open a pull request. Good next contributions include a shared backend, authentication, venue deduplication, test coverage, and native client adapters.

## License And Media

Source code is available under the [MIT License](LICENSE).

Venue names, descriptions, map data, and Nuanu demonstration photographs originate from their respective public sources and remain subject to the rights and terms of those sources. The MIT License does not grant rights to third-party media in `public/nuanu/`; replace or obtain permission for commercial distribution.
