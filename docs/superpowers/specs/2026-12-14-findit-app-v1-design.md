# findit app v1: the brand book's Clear mood, built and connected

## Intent
Turn the brand book (https://claude.ai/artifact/J5M48hQQbdxj6j8RVTqBQK) into the real app so it can be
tested on a phone in Expo Go and in the browser. One look only (Clear); the other three moods come after testing.
The main loop must be real, backed by the database: explore, see what others found, walk there, add a find, get the credit.

## Decided with the user
- One Expo app for web and phone, replacing the Vite site in `frontend/` (spec 2026-12-13-expo-app-setup-design.md).
- Scope "B": accounts, places on the Global map from the database, spot details and walking directions,
  adding a find with a photo, first-finder credit, ranking by first finds, explored % from walks.
  Offers, events, products and the shop-owner screens read seeded data; nobody can create or edit them yet.
- Mood: Clear only (the one new users start with).

## My calls
- **Map:** MapLibre GL JS in a web view (react-native-webview on the phone, an iframe on web), with the Clear
  style from the brand book over OpenFreeMap vector tiles. Runs in Expo Go on Android and iPhone, no dev build.
  Photo pins, the fog, hint rings, the route and the area circle are drawn inside that page; the app talks to it with messages.
- **Directions:** OSRM foot, bike and car routers at routing.openstreetmap.de, called from the app.
  Auto fare is an estimate (₹30 first 1.5 km, then ₹15/km). shortcut: public demo router, fine for testing only.
- **Explored %:** the city is cut into cells of 0.0005° (about 55 m). Every location point the app sends while the map
  is open marks its cell, with gaps between points under 150 m filled in. % = explored cells inside the user's area
  circle / all cells in that circle.
- **Photos:** sent as base64 JPEG in JSON (resized to 1080 px in the app), checked for the JPEG signature,
  saved to `backend/uploads/`, served at `/uploads`. No new upload dependency.
- **Hidden wildlife spots:** other people get the position rounded to about 300 m.
- **Hints on My map:** places within 500 m you haven't visited or added, shown at a jittered spot with a rounded distance.
- **Seed:** `npm run db:seed` adds six sample explorers (who can't sign in), the Kochi places from the brand book with
  their photos, offers, products and events. Re-running it refreshes event and offer dates.
  `npm run db:seed -- --owner you@example.com` makes that account the owner of Vintage Vault for the shop screens.

## Screens in this round
Welcome, sign up, sign in, location, your area; map home with My map, Global and walk mode; search; spot sheet;
walking directions; add a find (photo, details, first find); events (tonight, this week); ranking; profile; settings;
shop dashboard and product shelf (owners only).

## Not in this round
The other three moods and the "Pick your map" step; crews; neighbourhood stamps; activity feed; city wrap; detour for a find;
weekly quest; live "explorers near you" count; saving places; posting offers, products or events; check-in walk-ins;
notifications; a custom camera screen (the phone's own camera and gallery are used).

## Done when
On the phone (Expo Go) and in the browser: sign up, pick an area, see seeded places as photo pins, open a spot and get
walking directions, add a find with a photo and see the first-find screen, see the fog clear and % rise while walking,
see yourself in the ranking. Backend tests pass, including new ones for places, walks and ranking.
