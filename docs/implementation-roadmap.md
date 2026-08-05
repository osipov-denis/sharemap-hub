# ShareMap Implementation Roadmap

## Phase 1: Local Prototype

Status: started.

Deliverables:

- React/Vite ShareMap Hub.
- Interactive Bali map.
- Seed Wi-Fi points.
- Local macOS Wi-Fi integration for current, saved, and visible SSIDs.
- Filter/search interaction.
- Simulated quick connect flow.
- Product and platform specification.

## Phase 2: Real Data Foundation

Deliverables:

- `points.json` or API-backed point storage.
- Place verification fields.
- Contributor report form.
- Trust/freshness score rules.
- Import/export for manual research.

## Phase 3: Backend MVP

Recommended stack:

- PostgreSQL + PostGIS.
- Node/NestJS, Fastify, or Supabase as a fast first backend.
- Telegram login plus magic-link auth.
- REST or typed RPC API.

Initial endpoints:

- `GET /points?lat=&lng=&radius=&access=&zone=`
- `GET /points/:id`
- `POST /reports`
- `POST /saved-points`
- `POST /connect-intents`

## Phase 4: Telegram Mini App

Deliverables:

- Telegram bot entry.
- Mini App route using same frontend components.
- Telegram auth validation.
- Location request.
- Nearest Wi-Fi action screen.

## Phase 5: Native Clients

Android:

- quick action widget;
- offline Bali pack;
- Wi-Fi suggestion/profile flow;
- background nearby notification if compliant.

iOS:

- map, saved points, QR/profile handoff;
- clear permission handling;
- Apple-compliant connection guidance.

Desktop:

- macOS/Windows helper;
- SSID scan;
- diagnostics;
- trusted point matching.

## Risks

- Fully automatic Wi-Fi connection is restricted by modern OS policies.
- Shared Wi-Fi credentials require legal, ethical, and partner consent boundaries.
- User-submitted passwords must be governed carefully.
- Location data is sensitive and must be minimized.
- Offline maps and Bali-first data freshness need an operations process.

## Product Principle

Reduce the user journey to the minimum number of decisions:

1. I need internet.
2. This point is trustworthy.
3. This is the fastest allowed way to connect.
