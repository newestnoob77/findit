# findit: one Expo app for web, Android and iPhone (setup)

## Intent
findit needs a phone app as well as the website. Both use the same Express backend.
The screens will be mostly the same on web and phone, only resized, so one codebase
should serve all three. This step is setup only: the user's own designs come after.

## Approaches
- **One Expo (React Native) app for web + phone (picked).** Every screen is built once.
  Expo runs on phones through the Expo Go app and in the browser through react-native-web.
- Separate apps (keep the Vite website, add an Expo app): rejected. Near-identical screens would be built twice.
- Bare React Native CLI: rejected. It needs Android Studio, and Windows can't build for iPhone anyway.

## Design
- **Where:** the Expo app replaces the Vite app inside `frontend/`, so the repo stays `backend/` + `frontend/`.
  Vite, `react-router-dom`, `vite.config.js`, `index.html` and `dist/` are removed.
- **Stack:** latest Expo SDK, with Expo Router for screens. Its file-based routes give the
  web the same URLs as today (`/`, `/signin`, `/signup`). Written in JavaScript, like the current code.
- **Port what exists:** `App.jsx` (session check, redirects, sign-out), `AuthForm.jsx`
  (sign in / sign up, with the same validation and messages) and `api.js`. The look is a simple card
  centred with a max width, so it reads well on phone and desktop until the real design arrives.
- **API address:** the app reads `EXPO_PUBLIC_API_URL` when it is set (production).
  In development it builds the address from the host Expo was opened from (`Constants.expoConfig.hostUri`),
  so the phone gets the PC's Wi-Fi IP and the browser gets `localhost` with no setup.
- **Sign-in stays cookie-based, with no backend code change:**
  - Phone: React Native's networking stores the httpOnly cookie natively.
  - Web: the Expo dev server (`localhost:8081`) calls the API on `localhost:5000`.
    That is the same site, so the `SameSite=Strict` cookie is still sent.
    The only backend change is the setting `CLIENT_URL=http://localhost:8081`, in `.env` and `.env.example`, for CORS.

## Non-goals (for now)
The user's screen designs; app-store builds (EAS); hosting the web build in production;
push notifications; an Android emulator; desktop-only layouts.

## Needs from the user
- Install **Expo Go** on the phone, and keep the phone on the same Wi-Fi as the PC.
- Allow Node through the Windows Firewall prompt (private network), for ports 8081 and 5000.
- Approve committing the current uncommitted work first, so the Vite version is kept in git history before it is replaced.

## Done when
On both the phone (Expo Go) and the browser: sign up, sign out, sign in, see the right error messages,
and stay signed in after closing and reopening the app. Backend `npm test` still passes.

## Left to the builder
File layout under `app/`, styling details, and the exact Expo SDK version (whatever `create-expo-app@latest` gives).
