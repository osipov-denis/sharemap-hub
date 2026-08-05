# Ubud Venue Layer Strategy

ShareMap should treat venues as the core demand layer and Wi-Fi as the activation layer.

## Categories To Display

Initial Ubud scope:

- Top 20 cafes and restaurants.
- Top 10 yoga studios and yoga-retreat hubs.
- Top 10 gyms, sports clubs, and training spaces.
- Top 10 baths, saunas, ice-bath, and recovery venues.
- Top 10 spa complexes and massage/wellness spas.
- Top 20 stays: luxury resorts, boutique hotels, villas, eco stays, and retreat-friendly places.

Future expansion categories:

- coworking and creator work rooms;
- events, cinema, music, and social venues;
- culture, temples, walks, waterfalls, and day trips;
- clinics, dentists, pharmacies, and health services;
- family-friendly places;
- Russian-speaking community nodes;
- premium partner venues with confirmed Wi-Fi and offers.

## Shared Database Direction

Use one canonical venue database for ShareMap and ShareHub.

Core tables:

- `venues`
- `venue_locations`
- `venue_categories`
- `venue_metrics`
- `wifi_networks`
- `venue_wifi_links`
- `partner_offers`
- `referral_events`
- `map_exports`

ShareMap reads the venue and Wi-Fi layers for map UX.

ShareHub uses the same data for product pages, partner CRM, editorial collections, referral funnels, and operations.

## Google Maps Layer

Export options:

- Google Maps search URL per venue.
- CSV/KML export for My Maps.
- Shareable curated Google Maps list as a growth channel.

Important limitation: Google Maps does not allow arbitrary app-level layer control like a native GIS app. For users, use My Maps/KML/list links and deep links.

## OsmAnd Layer

Export options:

- GPX waypoints.
- OSM-style tags for category, tier, Wi-Fi score, referral fit.
- Offline-friendly Ubud pack.

OsmAnd is useful for power users because GPX/KML-style imports are direct and offline map workflows are natural.

## Mobile Recommendation Layer

Preferred flow:

1. User opens ShareMap or Telegram Mini App.
2. App detects current zone.
3. App shows nearest high-fit venues by category.
4. User opens detail.
5. User chooses Google Maps, OsmAnd, route, save, or Wi-Fi handoff.
6. ShareHub records interest/referral events when authenticated.
