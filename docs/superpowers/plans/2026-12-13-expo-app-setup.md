# Expo App Setup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Vite website in `frontend/` with one Expo app that runs on web, Android and iPhone. It keeps today's sign-in / sign-up / sign-out against the existing backend.

**Architecture:** Expo SDK 58 with Expo Router (routes in `frontend/src/app/`), and react-native-web for the browser. Session state lives in a React context provided by the root layout. The API client finds the backend from the Expo dev host, so the phone reaches the PC over Wi-Fi. Sign-in stays on the existing httpOnly cookie, with no backend code change.

**Tech Stack:** Expo 58 (`create-expo-app@latest`), expo-router, react-native-web, jest-expo + @testing-library/react-native. JavaScript (`.js` / `.jsx`, as in the current code).

**Spec:** `docs/superpowers/specs/2026-12-13-expo-app-setup-design.md`

## Global Constraints

- Work on the branch `app-design` (created off `main`). Never commit `.env` files.
- JavaScript only (no TypeScript). Files containing JSX use `.jsx`.
- Routes live in `frontend/src/app/`. Tests live outside `src/app/`, or Expo Router treats them as routes.
- The app uses the user-facing copy from the current web app, word for word: "Sign in to findit", "Create your account", "Full name", "Email", "Phone (optional)", "Password", "Confirm password", "Passwords do not match", "Please wait…", "Sign in", "Sign up", "Already have an account? ", "New to findit? ", "Create an account", "Welcome, {fullName}", "Signed in as {email}", "Sign out", "Loading…".
- Install native packages with `npx expo install` (not plain `npm install`) so versions match the SDK.
- Backend dev port is 5000, and the Expo dev server is on port 8081.

## Review Focus

- The phone app is killed and reopened → the user is still signed in (cookie persisted natively). Manual check in Task 4.
- The phone can't reach the backend (wrong Wi-Fi, firewall) → the form shows the network error text instead of crashing. Test in Task 3 (`shows a network failure`).
- A signed-in user opens `/signin` or `/signup` on web → redirected to `/`. Test in Task 3 (`redirects a signed-in user home`).
- Typing on a small phone → the keyboard doesn't cover the focused field, and tapping "Sign in" with the keyboard open submits on the first tap. Manual check in Task 4.
- Double-tapping submit → only one request (the button is disabled while busy). Test in Task 3 (`disables the button while submitting`).

---

### Task 1: Save current work and scaffold the Expo app

**Files:**
- Delete: everything in `frontend/` (Vite app; preserved in git by Step 1)
- Create: `frontend/` via `create-expo-app`, `frontend/src/app/index.jsx` (placeholder)
- Modify: `frontend/package.json`, `frontend/app.json`

**Interfaces:**
- Produces: a runnable Expo project. `npm test` runs Jest with the `jest-expo` preset; `npm run web` / `npx expo start` serve the app.

- [x] **Step 1: Branch and commit the current work.** Done: branch `app-design`, commit "Add auth backend, web sign-in and Expo setup plan".
- [ ] **Step 2: Remove the Vite app.** `git rm -r -q frontend`, then delete the leftover untracked `frontend/node_modules` and `frontend/dist`.
- [ ] **Step 3: Scaffold.** From the repo root, run `npx create-expo-app@latest frontend --template blank --no-install`, then `cd frontend && npm install`. Confirm there's no nested `frontend/.git`.
- [ ] **Step 4: Add the router, web support and tests.**
  `npx expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar react-dom react-native-web @expo/metro-runtime`
  `npx expo install -- --save-dev jest-expo jest @testing-library/react-native`
- [ ] **Step 5: Wire it up.**
  - `package.json`: `"main": "expo-router/entry"`, add `"test": "jest"` to scripts, and `"jest": { "preset": "jest-expo" }`.
  - `app.json`: name `findit`, slug `findit`, `"scheme": "findit"`, `"web": { "bundler": "metro", "output": "single" }`, `"plugins": ["expo-router"]`.
  - Delete the template's `App.js` and `index.js`. Create `src/app/index.jsx`, which renders `<Text>findit</Text>`.
- [ ] **Step 6: Verify.** `npx expo-doctor` → all checks pass. `npx expo export -p web` → finishes and writes `dist/`. Then delete `dist/`, which the template's `.gitignore` already covers. `npm test -- --passWithNoTests` → exit 0.
- [ ] **Step 7: Commit:** "Replace Vite website with Expo app (web + Android + iOS)".

### Task 2: API client

**Files:**
- Create: `frontend/src/api.js`, `frontend/src/api.test.js`

**Interfaces:**
- Produces: `apiBase(envUrl?: string, hostUri?: string): string`, and `api(path: string, body?: object): Promise<object>`. `api` POSTs JSON when `body` is given, otherwise GETs. It resolves `{}` on 204 and throws `Error(data.error ?? 'Something went wrong')` when the response is not ok. It sends `credentials: 'include'`.

- [ ] **Step 1: Write the failing tests** in `src/api.test.js`:
  - `apiBase('https://findit.example/api', '192.168.1.5:8081')` → `'https://findit.example/api'`
  - `apiBase(undefined, '192.168.1.5:8081')` → `'http://192.168.1.5:5000/api'`
  - `apiBase(undefined, undefined)` → `'http://localhost:5000/api'`
  - `api('/auth/me')`, with `global.fetch` mocked to `{ ok: false, status: 401, json: async () => ({ error: 'Please sign in' }) }` → rejects with `'Please sign in'`
  - `api('/auth/signout', {})`, with fetch mocked to `{ ok: true, status: 204 }` → resolves `{}`, and fetch was called with `method: 'POST'`, `credentials: 'include'`
- [ ] **Step 2: Run** `npm test -- src/api.test.js` → FAIL (module not found).
- [ ] **Step 3: Implement.** Port `api()` from the old `frontend/src/api.js` (see `git show HEAD~1:frontend/src/api.js`), prefixing paths with `apiBase()`.
  `apiBase` defaults its arguments to `process.env.EXPO_PUBLIC_API_URL` (written literally, so Expo inlines it) and `Constants.expoConfig?.hostUri`.
  Without an env URL it returns `http://${host}:5000/api`, where `host` is `hostUri?.split(':')[0] ?? globalThis.location?.hostname ?? 'localhost'`.
  Add the comment `// shortcut: dev assumes backend on port 5000 of the Expo host; set EXPO_PUBLIC_API_URL for production or tunnels.`
- [ ] **Step 4: Run** `npm test -- src/api.test.js` → PASS.
- [ ] **Step 5: Commit:** "Add API client with dev host detection".

### Task 3: Session, screens and auth form

**Files:**
- Create: `frontend/src/session.js`, `frontend/src/AuthForm.jsx`, `frontend/src/AuthForm.test.jsx`
- Create: `frontend/src/app/_layout.jsx`, `frontend/src/app/signin.jsx`, `frontend/src/app/signup.jsx`, `frontend/src/app/+not-found.jsx`
- Modify: `frontend/src/app/index.jsx`

**Interfaces:**
- Consumes: `api(path, body?)` from Task 2.
- Produces: `SessionContext` and `useSession(): { user, setUser, signOut }` in `src/session.js`.
  `user` is `undefined` while checking, `null` when signed out, otherwise `{ fullName, email, ... }`. `<AuthForm mode="signin" | "signup" />` is the default export of `src/AuthForm.jsx`.

- [ ] **Step 1: Write the failing tests** in `src/AuthForm.test.jsx`.
  Mock `./api`, and mock `expo-router` so that `Link` renders its children and `Redirect` renders `<Text>redirect:{href}</Text>`. Render inside `SessionContext.Provider`.
  - `blocks mismatched passwords`: mode `signup`, user `null`. Fill Password `abcdefgh` and Confirm password `abcdefgx`, then press "Sign up" → "Passwords do not match" is shown, and `api` was not called.
  - `signs in`: mode `signin`. `api` resolves `{ user: { fullName: 'A', email: 'a@b.co' } }`. Fill Email and Password, then press "Sign in" → `api` was called with `('/auth/signin', { email: 'a@b.co', password: 'secret123' })`, and `setUser` with that user.
  - `shows a network failure`: `api` rejects with `new TypeError('Network request failed')` → that text is shown, and the "Sign in" button works again.
  - `disables the button while submitting`: `api` returns a promise that never settles. Press "Sign in" → the button reads "Please wait…" and is disabled. A second press doesn't call `api` again.
  - `redirects a signed-in user home`: user `{ fullName: 'A' }` → "redirect:/" is shown.
- [ ] **Step 2: Run** `npm test -- src/AuthForm.test.jsx` → FAIL.
- [ ] **Step 3: Implement.**
  - `session.js`: a context and its hook.
  - `_layout.jsx`: holds `user`, loads it with `api('/auth/me')` (a failure means `null`), and defines `signOut = () => api('/auth/signout', {}).finally(() => setUser(null))`. It shows "Loading…" while `user === undefined`, otherwise `<Stack screenOptions={{ headerShown: false }} />` inside the provider.
  - `index.jsx`: if there's no user, `<Redirect href="/signin" />`; otherwise the welcome card with "Sign out".
  - `signin.jsx` and `signup.jsx`: each renders `<AuthForm mode=… />`.
  - `+not-found.jsx`: `<Redirect href="/" />`.
  - `AuthForm.jsx`: port the old `AuthForm.jsx` (see `git show HEAD~2:frontend/src/AuthForm.jsx`) with controlled `TextInput`s.
    - Set `autoComplete` as before. Email gets `keyboardType="email-address"` and `autoCapitalize="none"`, phone gets `keyboardType="phone-pad"`, password fields get `secureTextEntry`, and full name gets `maxLength={100}`.
    - Give each input an `accessibilityLabel` equal to its visible label. The error `Text` gets `accessibilityRole="alert"`. Submit is a `Pressable` with `accessibilityRole="button"`.
    - Wrap the form in a `ScrollView` with `keyboardShouldPersistTaps="handled"` inside a `KeyboardAvoidingView`.
    - If there's already a user, render `<Redirect href="/" />`.
  - Styling: port `index.css` (removed in Task 1, see `git show HEAD~2:frontend/src/index.css`) into `StyleSheet`. Use a card with `maxWidth: 380`, `width: '100%'` and `alignSelf: 'center'`, so it fits a phone and centres on desktop. Light theme only for now.
- [ ] **Step 4: Run** `npm test` → all PASS.
- [ ] **Step 5: Commit:** "Port sign-in, sign-up and session to Expo Router".

### Task 4: Backend origin + end-to-end check on web and phone

**Files:**
- Modify: `backend/.env.example` (`CLIENT_URL=http://localhost:8081`), `backend/.env` (same line only; not committed)

- [ ] **Step 1:** Change `CLIENT_URL` in both files. Leave every other `.env` value untouched and never print `.env`.
- [ ] **Step 2:** `cd backend && npm test` → all pass.
- [ ] **Step 3: Web check.** Start the backend (`npm run dev`) and `npx expo start --web` in the background. In the browser at `http://localhost:8081`, using Playwright:
  - Sign up `expo-check-<timestamp>@example.com` → the welcome card appears.
  - Reload → still signed in.
  - Sign out → back at `/signin`.
  - Sign in with a wrong password → "Invalid email or password".
  - Sign in correctly → welcome. Open `/signin` → redirected to `/`.
- [ ] **Step 4: Phone check (user).** The user runs `npx expo start` in `frontend/` and scans the QR code with Expo Go (Android) or the Camera app (iPhone), on the same Wi-Fi, allowing any firewall prompt. On the phone they confirm:
  - sign in works, and the keyboard doesn't hide fields;
  - closing and reopening the app keeps them signed in;
  - sign out works.
- [ ] **Step 5: Commit:** "Point backend CORS at the Expo web dev server".
