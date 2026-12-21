# findit

What we are building, why, and how we work on it. Read this first. Update it in the same change whenever a
decision, a principle or the "Where we are" section stops being true.

## The vision

> Exploring what you don't have, and expressing what you have.

findit is a map where people put the things a city has that Google Maps doesn't show, and where others find them.

It began with someone arriving in Kochi to change their life: new people, martial arts, very little money. The city had
what they needed, but the knowledge was scattered across Instagram posts and friends. A judo class near Kakkanad is
still not found.

- **Who it is for first:** someone new to a city. Survival comes first: cheap clothes, cheap food, groceries, deals,
  free places to study.
- **What goes on the map:** almost anything with a location. Thrift stores, food spots, study places, views, wildlife,
  events. Also things people have or do: a room for rent, property, a legendary vintage bike, a tattoo artist, a wall
  designer. Later: treasure hunts and marathons from one place to another.
- **Two maps.** *Global* holds places, for everyone: see what others found, then go there. *My map* holds your memories,
  for you and the few people you allow. Details below.
- **Community first.** People can sell or promote through it, but it is not purely a marketplace.

### My map: a private map of memories (decided 17 December 2026)

A personal database where the location is the key and the memory is the value: the photo or video, pinned where it
happened, shown on the map the way offers are on Global. Instead of a photo sitting somewhere in a gallery, you find it by
where you were.

- **What goes in:** anything worth keeping for life. A birthday, a trip, or a milestone with a title on it, such as a selfie
  at the top of Everest.
- **Who sees it:** only you, plus the few people you allow. It is not a social network: no friend suggestions. The owner
  has a plan for how allowing people works. Ask for it, don't invent it.
- **It can hold very private photos,** including romantic and intimate ones, so security is the feature, not an extra.
- **The fog is dropped.** Global already shows every place, so hiding the same city on My map gave people no reason to use it.

Our notes on building it (proposals, not decided by the owner):
- Each memory has its own id, and the location is how you find it. Many memories can share one spot, and phone GPS is
  only roughly right.
- GPS works without a network. A memory made offline can be saved on the phone with its location and uploaded later.
- Old photos often carry where they were taken, so people could add memories from before they had findit.

**Must be true before anyone's private photo goes in:**
- Private photos never go in `backend/uploads/`. That folder is public: its links open without signing in. Right for
  Global pins, wrong for memories.
- Every private photo is checked against who is asking, on every request, and is stored encrypted.
- Deleting a memory, or removing someone's access, takes effect straight away.
- Someone who is in a photo can report it and get it removed, even if they didn't post it. India's rules since February
  2026 give two hours for intimate images shared without consent. Both app stores ban such images, and Google Play
  restricts sexual content in general. Apple also expects apps to filter what people upload, which pulls against storing
  photos that even findit can't open. Get a lawyer to check this before launch.
- Never write "absolutely secure" in the app. Say exactly what is protected, and from whom.

**Getting back in after losing the phone (the owner's idea, 17 December 2026):** each person gets a recovery key, an ID and
a secret that must both match. It works only for recovery. Like an API token, it can be revoked in account settings and a
new one made.

What we suggest adding (not agreed yet):
- The secret must also unlock the memories. A hash can check a secret but can't open anything, so the server keeps the hash
  for checking, plus a copy of the person's memory key that only the secret can unlock.
- Recovery also needs a code sent to their email. An ID and a secret saved in the same note are really one thing.
- The secret is long, random, made by findit and shown once. Settings shows only the ID and the date it was made.
- Using it replaces it with a new one and emails the owner. Wrong tries are limited.
- Lose the phone and the recovery key, and the memories are gone. Say this clearly when the key is made.

### Apple's rules (decided 17 December 2026: iPhone users can't be skipped, so we follow them)

From Apple's [review guidelines](https://developer.apple.com/app-store/review/guidelines/). Check them again before submitting.

| Rule | What it means for findit | Today |
| --- | --- | --- |
| 1.2 | Filter bad content, report it, block people, publish a way to contact us | None of the four built |
| 1.2, October 2026 | Prevent and remove intimate images shared without consent | Not built |
| 5.1.1(v) | Delete your account inside the app | Not built |
| 5.1.1(v) | Don't require personal details the app doesn't need | Phone number is required but not used for anything yet |
| 3.1.3(g) | Promotions that show inside findit must be bought with Apple's in-app purchase on iPhone | Nothing is sold yet |
| 5.1.5 | Say why we use location, and ask first | Asks first; the iPhone wording isn't set |

Apple says nothing about private or locked photos, and makes no exception for them. Suggested for the first version: a
memory only you can see can hold anything legal. When you share one, the phone checks it for nudity before it is locked and
sent, and doesn't share it if it finds any.

### Real examples to design with

Use these, not invented ones, when checking whether a screen works. Prices are as remembered by the person who told us.

| Place | Where | Why it matters |
| --- | --- | --- |
| Johnny's Thrift Store | Edappally | About 3 very good shirts for about ₹400. Found by scrolling social media for a long time. |
| A small hotel near work (name not known yet) | Not given yet | Kerala meals ₹60. ₹10 more adds half a chicken biryani, ₹10 more again gets egg biryani with more rice and salad. |
| TinkerSpace | Kalamassery | Free for anyone in tech to study and build. |

What they share: the price or "free" is the reason to go, and you would only hear about it from a person.

## Principles

1. **Real, not generated.** Real photos, real places, plain words. If a screen could belong to any app, redo it.
2. **Not a game.** The map can feel like discovery, but nobody is told to "go play". Titles say what a person knows
   ("Food local"), never a level or a score. (An early idea called it a "game map"; this replaces that.)
3. **People come back because it is pleasant and useful.** No dark tactics: no streaks, no guilt, no fake urgency, no
   notifications made to pull people in.
4. **Never get in the way of the map.** Controls step aside when someone is looking at a place or walking to it.
5. **Credit the discoverer.** Whoever marks something first has their name on it.
6. **A small place can win.** A ₹60 lunch counter deserves the same card as a shop that pays.
7. **Private means private.** Nothing moves from My map to Global, or to another person, unless its owner does it on purpose.
8. **Keep it able to grow.** Add a kind, a mood or a city by adding data, not by rewriting screens.

## Look and feel

- White with electric indigo `#5B3CFF`. Other colours only carry meaning (offer, live, sight). Colourful comes from
  people's photos, not from the interface.
- Motion is fluid and answers a touch: sheets follow the finger, highlights glide, pins grow. Nothing moves for show.
- Map pins are photos of the thing itself, with news ("30% off") written on the photo. Never a category icon.
- **Minimal first** (17 December 2026). The map carries one sentence, "2 offers and 4 new things near you", and that
  sentence is the menu: tap a part to see only that, then step through it nearest first. No filter pills, no cards over
  the map. The owner found those cluttered and the same as every other app.
- Before adding a button to the map, try to say it in the sentence. Choices elsewhere are plain words, not pills.
- Already rejected: bright stickers, dark neon, pixel/retro, rows of filter pills, offer cards on the map.
- Design source: the [brand book](https://claude.ai/artifact/J5M48hQQbdxj6j8RVTqBQK). Four moods (Clear, Ink, Night,
  Monsoon). Only Clear is built; the others follow after testing on a phone.
- Colours, radii and shadows live in `frontend/src/theme.js`. Shared pieces live in `frontend/src/ui.jsx`. Reuse them.

## How we work

- Bit by bit. UI first, one slice at a time. The owner reviews each slice and says what to change.
- Pre-built components are welcome when they suit the case. They must run in React Native: shadcn, Base UI and Meta's
  Astryx are web only. In use: Reanimated and Gesture Handler for motion, `@gorhom/bottom-sheet` for the sheet.
- The owner dictates messages, so expect sound-alike words. Say how you read one when it changes what gets built.
- Ask one plain question at a time about the vision, only when the answer changes what we build.
- Commit or push only when asked. Never commit `.env`.
- The owner's personal stories are for understanding only. Leave out the ones they ask to keep private.

## The code

| Part | What it is |
| --- | --- |
| `frontend/` | One Expo app (SDK 59, JavaScript, Expo Router) for phone and web |
| `backend/` | Express API, Neon Postgres, photos in `backend/uploads/` |
| `docs/superpowers/` | Earlier specs and plans |

- `frontend/src/app/(tabs)/`: the map, Discoveries, You. The map stays loaded between tabs.
- The map's sentence: the words are in `newsLine` (`format.js`), the look in `MapLine.jsx`, the taps in `map.jsx`.
- `frontend/src/map/`: a MapLibre page inside a web view (phone) or iframe (web), driven by messages. Add a message in
  both `bridge.js` (`KEYS`) and `mapHtml.js` (`H`).
- **Adding a kind of place:** `backend/kinds.js`, the check in `backend/schema.sql` (then `npm run db:init`),
  `KINDS` in `frontend/src/format.js`, and `UNFOUND` in `discoveries.jsx`.
- **Titles:** 1, 5 and 15 first finds of a kind give "Food finder", "Food local", "Food guide".

### Run and test

```bash
npm run findit                     # from the repo root: backend and app together, Ctrl+C stops both
                                   # web on http://localhost:8081, phone by scanning the QR code in Expo Go
                                   # first time: npm install in backend/ and frontend/, and backend/.env (see .env.example)
cd backend && npm run dev          # only the API, on port 5000
cd frontend && npm start           # only the app
cd backend && npm test             # uses the database in .env
cd frontend && npm test
```

### Test on a real phone (the dev branch)

- Push to `dev`: `.github/workflows/dev.yml` runs both test suites, then publishes an EAS Update to the `preview`
  channel. The installed preview APK gets it after you fully close and reopen it, up to twice.
- A new APK is needed only when native parts change (a native library, most `app.json` fields). Bump `version` in
  `frontend/app.json` first, so the old APK stops receiving updates it can't run. Then press "Run workflow" on GitHub, or
  run `eas build --profile preview -p android` in `frontend/`, and install from the link on expo.dev.
- The APK finds the API through `EXPO_PUBLIC_API_URL` (EAS environment "preview", must be https and end in `/api`).
  Without it, the app looks for the API on the computer that ran Expo, so it only works on the same Wi-Fi.
- GitHub needs one secret, `EXPO_TOKEN` (a robot token from expo.dev).
- The API runs on AWS EC2 in Sydney (`ap-southeast-2`, the only region the AWS free plan allows) at
  `https://52-62-18-113.sslip.io/api`, next to the Neon database, also in Sydney (moved 20 December 2026). On the server:
  the code in `~/findit/backend` with its own `.env`, the `findit-api` systemd service (`journalctl -u findit-api -f` for
  its log), and Caddy in front for https. Only ports 22, 80 and 443 are open; 5000 must stay closed. It is deployed by
  hand for now, and the laptop and the server share the one database.
- Log in from PowerShell: `ssh -i "$env:USERPROFILE\.ssh\findit-ec2.pem" ubuntu@52.62.18.113`. SSH lets in only the
  owner's home IP: if it hangs, set the SSH rule in the EC2 security group to "My IP" again.
- Deploy by hand (until the pipeline does it): pack `backend/` without `node_modules`, `.env` and `uploads`, copy it with
  `scp`, unpack it over `~/findit/backend`, then `npm ci --omit=dev` and `sudo systemctl restart findit-api`. Never copy
  over the server's `.env` (its own JWT secret) or `uploads/` (photos people added on the server).
- The AWS free plan ends on 15 June 2027. AWS then closes the account unless it is upgraded to a paid plan, and the
  server and the photos on its disk go with it. Decide before then.

## Where we are (20 December 2026)

**Works:** sign-up and sign-in, onboarding area, Global map with photo pins and the sentence, spot sheet, walking
directions, adding a find with a photo, a price and a spot chosen on the map, first-find credit, titles, leaderboard,
search, events. My map shows only the places you found first until memories are built.

**Sample data only:** offers, products, events and the shop owner screen. Nobody can create these in the app yet.

**Not tested on a real phone:** the sentence, the spot sheet, choosing a spot, the tab bar and the Discoveries tab.

**Removed on 17 December 2026:** the fog, explored %, the "something's here" hints and the walking trail. findit no longer
saves where people walk. The old trail went with the Ohio database (deleted 20 December 2026); the schema no longer has it.

**Deployment (20 December 2026):** the API is live on EC2, and the preview APK was pointed at it by an EAS Update
published from the laptop. The Sydney database started fresh with the sample data only: the 11 accounts and 13 places in
the old Ohio database were deleted with it. The owner is learning CI/CD through this, for DevOps-type work, so teach the
idea behind each step and let them write and run what they can.
- Not done yet: `dev` is only on the laptop, so `dev.yml` has never run on GitHub. Whether the `EXPO_TOKEN` secret is saved
  in GitHub is not confirmed. There is no job that deploys the API, so the server runs the 20 December code.
- Suggested next (part 4): push `dev` and read the first run; break a test on purpose and watch the update stop; change CI's
  `postgres:17` to 18 to match Neon; the owner writes a `deploy-api` job (test, deploy to EC2, check `/api/health`, then
  update the app) with Claude reviewing; break a deploy on purpose and roll back. Open choice: how GitHub reaches the
  server while SSH is limited to one IP (a short-lived SSH rule through AWS OIDC, or AWS Systems Manager). No stored AWS
  keys either way.
- Then (part 5): EC2 CPU credits from Unlimited to Standard, automatic disk snapshots for the photos.
- Loose ends: a stray untracked `app.json` at the repo root, whether to retire the `app-design` branch (`dev` has all of
  it), and whether `com.inloops.findit` stays the Android package name (it is hard to change after Google Play).

**Suggested next (not agreed yet):**
1. Put the three real places above on the map. They need real photos from the owner.
2. Design My map as the memory map, after the owner's plan for who can see it.
3. Report, block and delete account. Needed for the App Store; the owner wants policies left for later.

**Later:** things people offer (rentals, artists), the other three moods, hunts and routes, keeping the Global map
uncluttered. Raised on 20 December 2026: guides made for a friend, private or public as the maker chooses, and creators'
own maps with stats on views and sales.

**Open questions for the owner:**
- How does someone allow a person to see their memories? (The owner has a plan to explain.)
- What should happen when someone posts a fake or wrong place?
- 38 more from the 20 December call, about guides, creators, clutter, money and risks: `docs/questions.md`.
