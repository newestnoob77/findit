// Sample Kochi data from the brand book, for testing. Safe to re-run: it replaces its own rows and refreshes dates.
// npm run db:seed                         seed or refresh
// npm run db:seed -- --owner you@x.com    also make that account the owner of Vintage Vault
import { copyFile, mkdir, readdir } from 'node:fs/promises';
import { pool } from '../db.js';

const PHOTOS = new URL('./photos/', import.meta.url);
const UPLOADS = new URL('../uploads/seed/', import.meta.url);
const photo = (name) => `/uploads/seed/${name}.jpg`;

const PEOPLE = ['anu.walks', 'meera.finds', 'sid_k', 'jo.kochi', 'faiz.walks', 'rinu.r'];

// [name, kind, lat, lng, photo, finder, minutes ago, note, hide exact]
const PLACES = [
  ['Vintage Vault', 'shop', 9.9806, 76.2782, 'p-yellow-jacket', 'anu.walks', 60 * 24 * 60, 'Thrift store on Broadway. Racks of 90s denim and jackets.'],
  ['Basement Records', 'shop', 9.9772, 76.2830, 'p-vinyl', 'sid_k', 45 * 24 * 60, 'Vinyl downstairs, small stage at the back.'],
  ["Biju's bike mods", 'shop', 9.9842, 76.2862, 'p-bike', 'jo.kochi', 40 * 24 * 60, 'Custom paint and seats. Ask for Biju.'],
  ['Otters at Mangalavanam', 'wildlife', 9.9888, 76.2743, 'p-otter', 'faiz.walks', 20, 'A family of three by the mangrove edge.', true],
  ['Kingfisher by the canal', 'wildlife', 9.9897, 76.2752, 'p-kingfisher', 'rinu.r', 5 * 24 * 60, 'Sits on the same branch most mornings.', true],
  ["Ammachi's kitchen", 'food', 9.9744, 76.2847, 'p-biryani', 'meera.finds', 30 * 24 * 60, 'Home kitchen, six tables, lunch only.'],
  ['Kaapi Corner', 'food', 9.9935, 76.2953, 'p-filter-coffee', 'sid_k', 25 * 24 * 60, 'Filter coffee in steel tumblers.'],
  ['Kaloor street mural', 'place', 9.9946, 76.2920, 'p-mural', 'anu.walks', 120, 'Whole wall of faces down the lane behind the bus stand.'],
  ['Marine Drive dosa cart', 'food', 9.9783, 76.2764, 'p-dosa', 'faiz.walks', 15 * 24 * 60, 'Ghee roast after 6 pm.'],
  ['Second Stitch', 'shop', 9.9955, 76.2987, 'p-denim-rack', 'meera.finds', 3 * 24 * 60, 'Second-hand denim, sorted by size.'],
  ['Rack 47', 'shop', 9.9682, 76.2887, 'p-jacket-rack', 'jo.kochi', 50 * 24 * 60, 'Jackets and shirts upstairs on MG Road.'],
  ['Panampilly corner', 'place', 9.9576, 76.2968, 'p-shades', 'rinu.r', 20 * 24 * 60, 'Weekend pop-ups on the corner lot.'],
];

// A time in Kochi (UTC+5:30), days from today.
function ist(days, hour, minute = 0) {
  const now = new Date(Date.now() + 5.5 * 3600000);
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + days, hour, minute) - 5.5 * 3600000);
}
const inMin = (min) => new Date(Date.now() + min * 60000);
const halfHour = (d) => new Date(Math.ceil(d / 1800000) * 1800000);

const ownerAt = process.argv.indexOf('--owner');
const ownerEmail = ownerAt > -1 ? process.argv[ownerAt + 1] : null;

await mkdir(UPLOADS, { recursive: true });
for (const f of await readdir(PHOTOS)) if (f.endsWith('.jpg')) await copyFile(new URL(f, PHOTOS), new URL(f, UPLOADS));

const client = await pool.connect();
try {
  await client.query('BEGIN');
  const ids = {};
  for (const name of PEOPLE) {
    // password_hash '!' never matches a bcrypt hash, so sample explorers can't be signed into
    const { rows } = await client.query(
      `INSERT INTO users (full_name, email, password_hash, is_seed, area_name, area_lat, area_lng)
       VALUES ($1, $2, '!', true, 'Ernakulam', 9.979, 76.283)
       ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name RETURNING id`,
      [name, `${name}@seed.findit.local`],
    );
    ids[name] = rows[0].id;
  }
  await client.query('DELETE FROM places WHERE found_by = ANY($1::uuid[])', [Object.values(ids)]);

  const place = {};
  for (const [name, kind, lat, lng, pic, finder, minAgo, note, hide = false] of PLACES) {
    const { rows } = await client.query(
      `INSERT INTO places (name, kind, note, lat, lng, photo, hide_exact, found_by, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, now() - $9 * interval '1 minute') RETURNING id`,
      [name, kind, note, lat, lng, photo(pic), hide, ids[finder], minAgo],
    );
    place[name] = rows[0].id;
  }

  const q = (sql, params) => client.query(sql, params);
  await q('INSERT INTO offers (place_id, headline, photo, ends_at) VALUES ($1, $2, $3, $4), ($5, $6, $7, $8)', [
    place['Vintage Vault'], '30% off denim', photo('p-yellow-jacket'), ist(6, 21),
    place['Kaapi Corner'], '2 for 1', photo('p-filter-coffee'), ist(6, 18),
  ]);
  const products = [
    ['Vintage Vault', 'Denim jacket', '₹840', '₹1,200', 'p-yellow-jacket', false, 50],
    ['Vintage Vault', '90s windbreakers', 'from ₹600', null, 'p-jacket-rack', false, 3],
    ['Vintage Vault', 'Retro shades', '₹350', null, 'p-shades', false, 20],
    ['Vintage Vault', 'Wide-leg jeans', '₹700', null, 'p-denim-rack', true, 30],
    ["Ammachi's kitchen", 'Kappa biryani', '₹180', null, 'p-biryani', false, 1],
    ['Marine Drive dosa cart', 'Ghee roast', '₹90', null, 'p-dosa', false, 15],
  ];
  for (const [at, name, price, was, pic, sold, daysAgo] of products) {
    await q(
      `INSERT INTO products (place_id, name, price, was_price, photo, sold_out, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, now() - $7 * interval '1 day')`,
      [place[at], name, price, was, photo(pic), sold, daysAgo],
    );
  }

  const events = [
    ['Basement Records', 'Live set at Basement Records', 'Basement Records', 'p-gig', 'Live', 'live', inMin(-30), inMin(240)],
    ['Marine Drive dosa cart', 'Night food market', 'Marine Drive', 'p-dosa', '12 new stalls', 'new', halfHour(inMin(60)), halfHour(inMin(300))],
    ['Kaapi Corner', 'Open mic', 'Kaapi Corner, Kaloor', 'p-filter-coffee', '2 for 1', 'offer', halfHour(inMin(120)), halfHour(inMin(240))],
    ['Kaloor street mural', 'Wall painting jam', 'Kaloor lane', 'p-mural', 'Free', 'free', halfHour(inMin(180)), halfHour(inMin(300))],
    ['Kingfisher by the canal', 'Dawn bird walk', 'Mangalavanam', 'p-kingfisher', 'Wildlife', 'sight', ist(2, 6), ist(2, 8)],
    ['Panampilly corner', 'Thrift pop-up', 'Panampilly Nagar', 'p-denim-rack', 'From ₹199', 'offer', ist(4, 11), ist(4, 18)],
    ['Basement Records', 'Record swap', 'Basement Records', 'p-vinyl', 'New', 'new', ist(5, 19), ist(5, 22)],
  ];
  for (const [at, title, where, pic, tag, tagKind, starts, ends] of events) {
    await q(
      `INSERT INTO events (place_id, title, where_txt, lat, lng, photo, tag, tag_kind, starts_at, ends_at)
       SELECT id, $2, $3, lat, lng, $4, $5, $6, $7, $8 FROM places WHERE id = $1`,
      [place[at], title, where, photo(pic), tag, tagKind, starts, ends],
    );
  }

  const views = [118, 142, 109, 176, 228, 312, 261];
  await q(
    `INSERT INTO place_views (place_id, day, views)
     SELECT $1, current_date - (6 - i), ($2::int[])[i + 1] FROM generate_series(0, 6) i`,
    [place['Vintage Vault'], views],
  );

  if (ownerEmail) {
    const { rowCount } = await q('UPDATE places SET owner_id = (SELECT id FROM users WHERE email = $1) WHERE id = $2 AND EXISTS (SELECT 1 FROM users WHERE email = $1)',
      [ownerEmail.toLowerCase(), place['Vintage Vault']]);
    console.log(rowCount ? `${ownerEmail} now owns Vintage Vault` : `No account with the email ${ownerEmail}; sign up first, then run this again`);
  }
  await client.query('COMMIT');
  console.log(`Seeded ${PEOPLE.length} explorers, ${PLACES.length} places, ${products.length} products, ${events.length} events`);
} catch (err) {
  await client.query('ROLLBACK');
  throw err;
} finally {
  client.release();
  await pool.end();
}
