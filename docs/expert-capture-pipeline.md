# ShareMap Expert Capture Pipeline

## Trigger

1. The local companion detects a newly active SSID.
2. ShareMap checks the user's published places and previous expert observations.
3. If the SSID is unknown, ShareMap creates a discovery draft and opens the capture window once.
4. Network facts, time, security, signal, and any known venue candidate are attached automatically.
5. Previously granted geolocation permission allows a silent GPS refresh. Otherwise GPS remains an explicit action.

## Three Capture Modes

### Quick

Target: 15 seconds.

Confirm the suggested place name and type, rate Wi-Fi, and mark whether the place works for a laptop session.

### Guided

Target: one minute.

Three small questions cover identity, connection usefulness, and recommendation quality. It is intended for contributors who prefer one decision at a time.

### Expert

Target: structured review.

One compact form exposes category, price tier, separate Wi-Fi and place ratings, expert notes, source provenance, and location confidence.

All modes edit the same record. Switching modes never discards captured or entered data.

## Draft And Publication

- `Finish later` stores a local draft and suppresses repeated prompts for that SSID during the current session.
- A persistent draft launcher makes the record available after leaving the venue.
- `Add to my map` publishes the expert observation to the local expert layer immediately.
- GPS and candidate coordinates have distinct confidence states.

## Production Contract

The local prototype uses `localStorage`. A production API should preserve the same record shape while adding:

- authenticated user and expert-role identifiers;
- device and observation IDs;
- consented GPS accuracy and timestamp;
- venue-resolution candidates with provenance;
- moderation and merge state;
- append-only Wi-Fi observations;
- draft synchronization across devices;
- duplicate detection by SSID, distance, venue identity, and time.
