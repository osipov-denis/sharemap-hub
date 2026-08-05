# ShareMap API Contract Draft

This is the first portable contract for web, Telegram Mini App, Android, iOS, and desktop clients.

## Point Search

`GET /v1/points`

Query:

- `lat`: user latitude.
- `lng`: user longitude.
- `radiusMeters`: search radius.
- `zone`: optional Bali zone.
- `access`: optional `open`, `community`, `partner`, or `verified`.
- `minTrust`: optional trust threshold.

Response:

```json
{
  "points": [
    {
      "id": "canggu-dojo",
      "name": "Canggu Work Garden",
      "zone": "Canggu",
      "lat": -8.6486,
      "lng": 115.1371,
      "speedMbps": 145,
      "reliability": 96,
      "access": "verified",
      "freshness": "today",
      "bestFor": ["calls", "coding", "creator upload"]
    }
  ]
}
```

## Point Detail

`GET /v1/points/:id`

Adds:

- venue notes;
- access policy;
- available connection methods;
- verification history;
- contributor report summary.

## Connect Intent

`POST /v1/connect-intents`

Request:

```json
{
  "pointId": "canggu-dojo",
  "client": "telegram-mini-app",
  "deviceId": "device_public_id",
  "location": {
    "lat": -8.648,
    "lng": 115.137
  }
}
```

Response:

```json
{
  "intentId": "intent_123",
  "method": "qr",
  "status": "ready",
  "instructions": "Open the Wi-Fi QR/profile handoff.",
  "expiresAt": "2026-07-19T12:00:00Z"
}
```

Connection method candidates:

- `qr`
- `android_wifi_suggestion`
- `ios_profile`
- `desktop_helper`
- `manual`

## Reports

`POST /v1/reports`

Used for speed checks, password freshness, availability, moderation, and partner quality.

## Auth

Initial auth providers:

- Telegram login for Mini App users.
- Email magic link for web users.
- Device identity for low-friction saved state.

Roles:

- `traveler`
- `contributor`
- `partner`
- `admin`
