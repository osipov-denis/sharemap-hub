# Local Wi-Fi Integration

ShareMap Hub now includes a local-only Wi-Fi integration for testing with real laptop networks.

## What It Does

- Detects the macOS Wi-Fi interface.
- Reads the current connected SSID where macOS exposes it.
- Reads saved preferred Wi-Fi networks.
- Reads visible local Wi-Fi networks through macOS system data.
- Links known SSIDs to verified venue coordinates.
- Keeps unlinked SSIDs in the laptop lab instead of inventing map coordinates.
- Connects macOS to a selected SSID when a credential is available.
- Stores an explicitly supplied credential in the local macOS Keychain under `ShareMap WiFi`.
- Allows a saved network to be forgotten from macOS preferred networks after explicit UI confirmation.

## What It Does Not Do

- It does not export passwords.
- It does not commit SSIDs or credentials into the repository.
- It does not send passwords to a remote server or write them into browser storage.
- It does not connect, store, or forget a network without an explicit UI action.
- It does not bypass macOS Keychain, Location, or Wi-Fi privacy rules.

## Endpoints

- `GET /api/wifi`
- `POST /api/wifi/connect/check`
- `POST /api/wifi/connect`
- `POST /api/wifi/vault/import`
- `POST /api/wifi/vault/store`
- `POST /api/wifi/forget`

Mutating Wi-Fi actions require an exact SSID confirmation:

```json
{
  "ssid": "Network Name",
  "confirm": "Network Name"
}
```

`POST /api/wifi/vault/store` also requires a non-empty `password`. The local API passes it directly to macOS Keychain and does not return or log it.

## Testing Notes

Run:

```sh
npm run dev
```

Open:

```text
http://127.0.0.1:5173/
```

Use `Laptop Wi-Fi Lab` to reload, focus a linked venue, secure a credential, connect, or forget a saved network.

For a full forget/reconnect test:

1. Select the current venue.
2. Try `Import from macOS Keychain`.
3. If macOS blocks automatic password access, enter the password in the local Keychain field and press `Secure`.
4. Verify `POST /api/wifi/connect/check` reports `shareMapCredential: true`.
5. Use `Forget` in the laptop lab and accept the exact network confirmation.
6. Use `Connect Mac to ...` on the venue card.

Do not forget the active profile until step 4 succeeds.
