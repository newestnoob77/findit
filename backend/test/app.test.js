// Integration test for places, ranking and events against DATABASE_URL.
// Creates two throwaway users far from Kochi (so seed data never interferes) and deletes them afterwards.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { rm } from 'node:fs/promises';
import { app } from '../app.js';
import { pool } from '../db.js';
import { knowledge, titleOf } from '../kinds.js';

const server = app.listen(0);
await new Promise((resolve) => server.once('listening', resolve));
const base = `http://localhost:${server.address().port}`;
const stamp = Date.now();
const emails = [`a-${stamp}@example.com`, `b-${stamp}@example.com`];
const HOME = { lat: -33.8568, lng: 151.2153 }; // Sydney: empty of seed places
// Smallest valid-looking JPEG body: the FF D8 FF signature plus padding.
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200)]).toString('base64');
const photos = [];

after(async () => {
  await pool.query('DELETE FROM places WHERE found_by IN (SELECT id FROM users WHERE email = ANY($1))', [emails]);
  await pool.query('DELETE FROM users WHERE email = ANY($1)', [emails]);
  await Promise.all(photos.map((p) => rm(new URL(`..${p}`, import.meta.url), { force: true })));
  server.close();
  await pool.end();
});

async function call(path, { body, cookie, method = body ? 'POST' : 'GET' } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(cookie && { cookie }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json().catch(() => null), cookie: (res.headers.get('set-cookie') ?? '').split(';')[0] };
}

const [a, b] = await Promise.all(emails.map(async (email, i) => {
  const res = await call('/api/auth/signup', { body: { fullName: `Tester ${i}`, email, phone: '98765 43210', password: 'correct horse battery' } });
  return res.cookie;
}));

test('titles say what someone knows and change at 1, 5 and 15 first finds', () => {
  assert.deepEqual([0, 1, 4, 5, 14, 15, 99].map((n) => titleOf('food', n)),
    [null, 'Food finder', 'Food finder', 'Food local', 'Food local', 'Food guide', 'Food guide']);
  const [best, second] = knowledge([...Array(5).fill({ kind: 'learn' }), { kind: 'view' }]);
  assert.deepEqual(best, { kind: 'learn', count: 5, title: 'Study local', next: { title: 'Study guide', more: 10 } });
  assert.deepEqual(second, { kind: 'view', count: 1, title: 'Scenic finder', next: { title: 'Scenic local', more: 4 } });
});

test('everything needs a session', async () => {
  for (const path of ['/api/places?lat=0&lng=0', '/api/me/finds', '/api/ranking', '/api/events']) {
    assert.equal((await call(path)).status, 401, path);
  }
  assert.equal((await call('/api/places', { body: { name: 'x', photo: JPEG } })).status, 401);
});

test('onboarding saves the area and validates it', async () => {
  const bad = await call('/api/me', { method: 'PATCH', cookie: a, body: { area: { name: 'Home', lat: 200, lng: 0 } } });
  assert.equal(bad.status, 400);
  const ok = await call('/api/me', { method: 'PATCH', cookie: a, body: { area: { name: 'Home', ...HOME } } });
  assert.equal(ok.status, 200);
  assert.deepEqual(ok.body.user.area, { name: 'Home', ...HOME });
});

test('adding a find: validation, first-finder credit, duplicates and hidden spots', async () => {
  const find = { name: 'Harbour otters', kind: 'wildlife', note: 'Under the jetty', ...HOME, photo: JPEG };
  assert.equal((await call('/api/places', { cookie: a, body: { ...find, photo: 'bm90IGEganBlZw==' } })).status, 400, 'not a JPEG');
  assert.equal((await call('/api/places', { cookie: a, body: { ...find, kind: 'alien' } })).status, 400);
  assert.equal((await call('/api/places', { cookie: a, body: { ...find, lat: 200 } })).status, 400);

  const made = await call('/api/places', { cookie: a, body: find });
  assert.equal(made.status, 201);
  photos.push(made.body.place.photo);
  assert.equal(made.body.firstFinds, 1);
  assert.equal(made.body.newTitle, 'Wildlife finder', 'the first of a kind earns its title');
  assert.equal(made.body.place.foundByMe, true);
  assert.equal(made.body.place.hideExact, true, 'wildlife hides its exact spot by default');
  assert.equal(made.body.place.signal, 'sight');
  assert.equal((await fetch(base + made.body.place.photo)).status, 200, 'photo is served');

  const desk = await call('/api/places', { cookie: a, body: { ...find, name: 'Quiet desks', kind: 'learn', price: ' Free ', lat: HOME.lat + 0.004 } });
  assert.equal(desk.status, 201, 'places to learn are a kind');
  photos.push(desk.body.place.photo);
  assert.equal(desk.body.newTitle, 'Study finder');
  assert.equal(desk.body.place.price, 'Free');
  assert.equal(desk.body.place.badge, 'Free', 'the price is the news on a new pin');
  assert.equal((await call('/api/places', { cookie: a, body: { ...find, price: 'x'.repeat(21) } })).status, 400);
  const desk2 = await call('/api/places', { cookie: a, body: { ...find, name: 'More desks', kind: 'learn', lat: HOME.lat + 0.005 } });
  photos.push(desk2.body.place.photo);
  assert.equal(desk2.body.newTitle, null, 'no news when the title stays the same');
  await pool.query('DELETE FROM places WHERE id = ANY($1)', [[desk.body.place.id, desk2.body.place.id]]);

  const dup = await call('/api/places', { cookie: b, body: { ...find, name: 'otters', kind: 'wildlife', lat: HOME.lat + 0.0001 } });
  assert.equal(dup.status, 409);
  assert.match(dup.body.error, /Already on the map: Harbour otters, found by Tester 0/);

  const asB = (await call(`/api/places?lat=${HOME.lat}&lng=${HOME.lng}&km=2`, { cookie: b })).body.places;
  const seen = asB.find((p) => p.id === made.body.place.id);
  assert.equal(seen.foundBy.name, 'Tester 0');
  assert.notEqual(seen.lat, HOME.lat, 'others see a moved spot');
  const asA = (await call(`/api/places/${made.body.place.id}`, { cookie: a })).body.place;
  assert.equal(asA.lat, HOME.lat, 'the finder sees the real spot');

  assert.equal((await call('/api/places/not-an-id', { cookie: a })).status, 404);
});

test('your finds, ranking, events and shop', async () => {
  const mine = (await call('/api/me/finds', { cookie: a })).body;
  assert.equal(mine.finds.length, 1);
  assert.equal(mine.knowledge[0].title, 'Wildlife finder');

  const ranking = (await call('/api/ranking?period=week', { cookie: a })).body;
  assert.equal(ranking.me.firstFinds, 1);
  assert.equal(ranking.me.title, 'Wildlife finder');
  assert.ok(ranking.rows.every((r, i) => i === 0 || ranking.rows[i - 1].firstFinds >= r.firstFinds));

  const events = await call('/api/events?range=week', { cookie: a });
  assert.equal(events.status, 200);
  assert.ok(Array.isArray(events.body.events));

  assert.equal((await call('/api/me/shop', { cookie: b })).status, 404);
});
