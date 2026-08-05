# ShareMap MVP Specification

## Product Thesis

ShareMap is a Bali-first Wi-Fi access layer for people who live, work, and move around the island.

The product should answer one practical question quickly:

> Where is the closest reliable internet point, and what is the fastest safe way to use it?

The first deliverable is ShareMap Hub: a web/PWA prototype that combines product specification, Bali map, seed locations, connection flows, and future platform planning in one interface.

The current demand layer starts with Ubud venues: cafes/restaurants, yoga, gyms, saunas, spa complexes, and stays. Wi-Fi access should be attached to these venues as verified partner/local network metadata.

## MVP User Flow

1. User opens ShareMap Hub.
2. The app detects or asks for location.
3. User sees nearby Wi-Fi points on the Bali map.
4. User filters by zone, access type, speed, trust, or work mode.
5. User opens a point card.
6. The app shows access status, freshness, notes, and best use cases.
7. User taps a quick-connect action.
8. MVP simulates connection; later clients route to QR, OS profile, Android intent, Telegram Mini App, or desktop helper.

## Seed Data Model

Core entities:

- `User`: identity, devices, saved points, subscription, contribution role.
- `WifiPoint`: public location, coordinates, zone, place metadata, trust score.
- `Network`: SSID, security type, password policy, rotation status, partner policy.
- `Report`: user-submitted speed, availability, password freshness, notes.
- `AccessGrant`: free, partner, membership, paid pass, invite, community shared.
- `Check`: automated or manual verification event.

Recommended backend path:

- PostgreSQL with PostGIS for geo queries.
- API layer with distance search, filters, reports, and auth.
- Redis or lightweight cache for nearest-point queries.
- Object storage for venue images, QR codes, and verification receipts.

## Platform Strategy

### Web/PWA

Use ShareMap Hub as the first implementation surface.

Responsibilities:

- product and technical hub;
- map exploration;
- public points;
- sign-in;
- saved points;
- contributor reporting;
- admin verification workflow.

### Telegram Mini App

Goal: smallest possible adoption barrier.

Primary flow:

1. User opens bot or shared link.
2. Telegram Mini App requests location.
3. App shows nearest Wi-Fi points.
4. User opens a point and receives QR/profile/manual access instruction.
5. User can save point or report that access worked.

Telegram should be treated as a companion access channel, not the only product surface.

### Android

Android is the best native target for quick actions.

Targets:

- nearby Wi-Fi widget;
- notification action for trusted nearby point;
- background freshness checks where permitted;
- QR scan and Wi-Fi suggestion APIs;
- offline Bali seed pack.

Direct automatic connection is constrained by Android version and permissions. Design around compliant APIs first.

### iOS

iOS is stricter around Wi-Fi control.

Targets:

- high-quality map and saved access instructions;
- QR and configuration profile flows where appropriate;
- Apple-compliant prompts;
- location-aware nearby point suggestions.

Do not assume unrestricted silent Wi-Fi switching on iOS.

### Desktop

Desktop companion can support macOS and Windows power users.

Targets:

- nearby SSID detection;
- speed diagnostics;
- trusted network suggestions;
- OS-specific helper actions;
- manual fallback where direct connection requires elevated permissions.

## Monetization Candidates

- Free public map with limited filters.
- Paid traveler pack for verified high-quality Bali points.
- Partner venue subscription.
- Contributor reputation and rewards.
- Team/work membership for creators and remote workers.

## Next Build Steps

1. Replace seed points with verified Bali locations.
2. Add geolocation permission flow.
3. Add persistent saved points.
4. Add auth mock, then real auth.
5. Introduce API contract and database schema.
6. Build Telegram Mini App shell.
7. Test Android widget feasibility.
8. Prepare native app backlog.
