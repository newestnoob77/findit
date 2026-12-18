import { api, apiBase, photoUrl, query } from './api';

afterEach(() => { delete global.fetch; });

test('apiBase prefers the env URL, then the Expo host, then localhost', () => {
  expect(apiBase('https://findit.example/api', '192.168.1.5:8081')).toBe('https://findit.example/api');
  expect(apiBase(undefined, '192.168.1.5:8081')).toBe('http://192.168.1.5:5000/api');
  expect(apiBase(undefined, undefined)).toMatch(/^http:\/\/[^/]+:5000\/api$/);
});

test('api throws the server message and keeps the status', async () => {
  global.fetch = jest.fn(async () => ({ ok: false, status: 401, json: async () => ({ error: 'Please sign in' }) }));
  await expect(api('/auth/me')).rejects.toMatchObject({ message: 'Please sign in', status: 401 });
});

test('api posts JSON with the cookie and handles 204', async () => {
  global.fetch = jest.fn(async () => ({ ok: true, status: 204 }));
  await expect(api('/auth/signout', {})).resolves.toEqual({});
  expect(global.fetch).toHaveBeenCalledWith(expect.stringMatching(/\/api\/auth\/signout$/),
    expect.objectContaining({ method: 'POST', credentials: 'include' }));
});

test('api explains a network failure', async () => {
  global.fetch = jest.fn(async () => { throw new TypeError('Network request failed'); });
  await expect(api('/auth/me')).rejects.toThrow(/same Wi‑Fi/);
});

test('photoUrl and query', () => {
  expect(photoUrl('/uploads/a.jpg')).toMatch(/:5000\/uploads\/a\.jpg$/);
  expect(photoUrl('https://x/y.jpg')).toBe('https://x/y.jpg');
  expect(query({ lat: 1.5, q: 'a b', kind: null, km: '' })).toBe('lat=1.5&q=a%20b');
});
