import Constants from 'expo-constants';

// shortcut: dev assumes the backend on port 5000 of the Expo host; set EXPO_PUBLIC_API_URL for production or tunnels.
export function apiBase(envUrl = process.env.EXPO_PUBLIC_API_URL, hostUri = Constants.expoConfig?.hostUri) {
  if (envUrl) return envUrl;
  const host = hostUri?.split(':')[0] ?? globalThis.location?.hostname ?? 'localhost';
  return `http://${host}:5000/api`;
}

// Photos come back as /uploads/... paths on the API server.
export const photoUrl = (path) => (path?.startsWith('/') ? apiBase().replace(/\/api$/, '') + path : path);

// The session lives in an httpOnly cookie (the browser or the phone's native cookie store keeps it); no token in JS.
export async function api(path, body, method = body ? 'POST' : 'GET') {
  let res;
  try {
    res = await fetch(apiBase() + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body && JSON.stringify(body),
      credentials: 'include',
    });
  } catch {
    throw new Error('Can’t reach findit. Check that your phone and computer are on the same Wi‑Fi.');
  }
  const data = res.status === 204 ? {} : await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error ?? 'Something went wrong'), { status: res.status });
  return data;
}

export const query = (params) =>
  Object.entries(params).filter(([, v]) => v != null && v !== '').map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
