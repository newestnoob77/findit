// Integration test against DATABASE_URL; creates one throwaway user and deletes it afterwards.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../app.js';
import { pool } from '../db.js';

const server = app.listen(0);
await new Promise((resolve) => server.once('listening', resolve));
const base = `http://localhost:${server.address().port}/api`;
const email = `test-${Date.now()}@example.com`;
const password = 'correct horse battery';
const phone = '98765 43210';

after(async () => {
  await pool.query('DELETE FROM users WHERE email = $1', [email]);
  server.close();
  await pool.end();
});

async function call(path, { body, raw, cookie, method = body || raw ? 'POST' : 'GET' } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(cookie && { cookie }) },
    body: raw ?? (body && JSON.stringify(body)),
  });
  const setCookie = res.headers.get('set-cookie') ?? '';
  return { status: res.status, body: await res.json().catch(() => null), setCookie, cookie: setCookie.split(';')[0] };
}

test('sign-up validates input and never accepts a role', async () => {
  assert.equal((await call('/auth/signup', { body: { fullName: 'T', email, phone, password: 'short' } })).status, 400);
  assert.equal((await call('/auth/signup', { body: { fullName: 'T', email: 'nope', phone, password } })).status, 400);
  assert.deepEqual((await call('/auth/signup', { body: { fullName: 'T', email, password } })).body, { error: 'Enter a valid phone number' });
  assert.deepEqual((await call('/auth/check-email', { body: { email } })).body, { taken: false });

  const res = await call('/auth/signup', { body: { fullName: ' Test User ', email: email.toUpperCase(), phone, password, role: 'admin' } });
  assert.equal(res.status, 201);
  assert.deepEqual(
    { fullName: res.body.user.fullName, email: res.body.user.email, role: res.body.user.role },
    { fullName: 'Test User', email, role: 'user' },
  );
  assert.equal(res.body.user.password_hash, undefined);
  assert.match(res.setCookie, /HttpOnly/);
  assert.match(res.setCookie, /SameSite=Strict/);

  const dup = await call('/auth/signup', { body: { fullName: 'Again', email, phone, password } });
  assert.equal(dup.status, 409);
});

test('check-email finds a used email in any case, and stops someone testing a long list', async () => {
  assert.deepEqual((await call('/auth/check-email', { body: { email: ` ${email.toUpperCase()} ` } })).body, { taken: true });
  assert.equal((await call('/auth/check-email', { body: { email: 'nope' } })).status, 400);
  assert.equal((await call('/auth/check-email', { method: 'POST' })).status, 400);

  let status;
  for (let i = 0; i < 30 && status !== 429; i++) ({ status } = await call('/auth/check-email', { body: { email: 'nope' } }));
  assert.equal(status, 429);
  assert.equal((await call('/auth/signin', { body: { email, password } })).status, 200); // checks don't use up sign-in attempts
});

test('sign-in does not reveal whether an email exists', async () => {
  const wrongPassword = await call('/auth/signin', { body: { email, password: 'wrong password' } });
  const unknownEmail = await call('/auth/signin', { body: { email: `nobody-${email}`, password } });
  assert.equal(wrongPassword.status, 401);
  assert.deepEqual(wrongPassword.body, unknownEmail.body);
});

test('session token, authorization and sign-out', async () => {
  const { status, cookie } = await call('/auth/signin', { body: { email, password } });
  assert.equal(status, 200);

  assert.equal((await call('/auth/me', { cookie })).body.user.email, email);
  assert.equal((await call('/auth/me')).status, 401);
  assert.equal((await call('/auth/me', { cookie: cookie.replace(/\.[^.]+$/, '.forged') })).status, 401); // tampered signature

  assert.equal((await call('/users', { cookie })).status, 403); // plain user
  await pool.query("UPDATE users SET role = 'admin' WHERE email = $1", [email]);
  assert.equal((await call('/users', { cookie })).status, 200); // role read fresh from the database

  assert.equal((await call('/auth/signout', { cookie, method: 'POST' })).status, 204);
  assert.equal((await call('/auth/me', { cookie })).status, 401); // old token revoked server-side
});

test('error handler returns JSON for bad input and unknown routes', async () => {
  const badJson = await call('/auth/signin', { raw: '{not json' });
  assert.equal(badJson.status, 400);
  assert.ok(badJson.body.error);
  assert.deepEqual((await call('/nope')).body, { error: 'Not found' });
});

test('a dropped idle database connection does not crash the server', () => {
  assert.doesNotThrow(() => pool.emit('error', new Error('Connection terminated (test)')));
});
