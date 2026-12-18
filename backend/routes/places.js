import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { HttpError } from '../middleware/error.js';
import { pool } from '../db.js';
import { bbox, distM, isLatLng } from '../geo.js';
import { KINDS, titleOf } from '../kinds.js';
import { placeById, placesInBox, productsOf, toPlace } from '../models/place.js';

export const UPLOADS = new URL('../uploads/', import.meta.url);
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const DUPLICATE_M = 40;

const router = Router(); // app.js signs people in before this router

const num = (v) => (v === undefined || v === '' ? NaN : Number(v));
function point(src) {
  const p = { lat: num(src.lat), lng: num(src.lng) };
  if (!isLatLng(p)) throw new HttpError(400, 'A valid lat and lng are required');
  return p;
}

router.get('/', async (req, res) => {
  const km = Math.min(Math.max(num(req.query.km) || 3, 0.5), 15);
  const kind = KINDS.includes(req.query.kind) ? req.query.kind : null;
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 60) : '';
  const rows = await placesInBox(bbox(point(req.query), km), { q, kind });
  res.json({ places: rows.map((r) => toPlace(r, req.user.id)) });
});

router.get('/:id', async (req, res) => {
  if (!/^[0-9a-f-]{36}$/i.test(req.params.id)) throw new HttpError(404, 'Not found');
  const row = await placeById(req.params.id);
  if (!row) throw new HttpError(404, 'This place is not on the map any more');
  const [products, events] = await Promise.all([
    productsOf(row.id),
    pool.query("SELECT id, title, starts_at, ends_at, tag, tag_kind FROM events WHERE place_id = $1 AND ends_at > now() ORDER BY starts_at LIMIT 5", [row.id]),
  ]);
  if (row.owner_id !== req.user.id) {
    await pool.query(
      `INSERT INTO place_views (place_id, day, views) VALUES ($1, current_date, 1)
       ON CONFLICT (place_id, day) DO UPDATE SET views = place_views.views + 1`,
      [row.id],
    );
  }
  res.json({
    place: {
      ...toPlace(row, req.user.id),
      products,
      events: events.rows.map((e) => ({ id: e.id, title: e.title, startsAt: e.starts_at, endsAt: e.ends_at, tag: e.tag, tagKind: e.tag_kind })),
    },
  });
});

// Saves a base64 JPEG and returns its public path. Only real JPEGs get through.
async function savePhoto(base64) {
  if (typeof base64 !== 'string' || !base64) throw new HttpError(400, 'Add a photo of the find');
  const bytes = Buffer.from(base64.replace(/^data:image\/jpeg;base64,/, ''), 'base64');
  if (bytes.length > MAX_PHOTO_BYTES) throw new HttpError(413, 'That photo is too large (5 MB max)');
  if (bytes.length < 100 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
    throw new HttpError(400, 'The photo must be a JPEG');
  }
  await mkdir(UPLOADS, { recursive: true });
  const name = `${randomUUID()}.jpg`;
  await writeFile(new URL(name, UPLOADS), bytes);
  return `/uploads/${name}`;
}

router.post('/', async (req, res) => {
  const body = req.body ?? {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const note = typeof body.note === 'string' ? body.note.trim() : '';
  const price = typeof body.price === 'string' ? body.price.trim() : '';
  if (!name || name.length > 60) throw new HttpError(400, 'Give the find a name (up to 60 characters)');
  if (note.length > 280) throw new HttpError(400, 'Keep the note under 280 characters');
  if (price.length > 20) throw new HttpError(400, 'Keep the price short, like ₹60 or Free');
  if (!KINDS.includes(body.kind)) throw new HttpError(400, 'Pick what kind of find it is');
  const at = point(body);

  // Same name (or one inside the other) within 40 m means someone already found it.
  const near = await placesInBox(bbox(at, DUPLICATE_M / 1000));
  const lower = name.toLowerCase();
  const dup = near.find((p) => distM(p, at) <= DUPLICATE_M &&
    (p.name.toLowerCase().includes(lower) || lower.includes(p.name.toLowerCase())));
  if (dup) throw new HttpError(409, `Already on the map: ${dup.name}${dup.finder_name ? `, found by ${dup.finder_name}` : ''}`);

  const photo = await savePhoto(body.photo);
  const hideExact = typeof body.hideExact === 'boolean' ? body.hideExact : body.kind === 'wildlife';
  const { rows } = await pool.query(
    `INSERT INTO places (name, kind, note, price, lat, lng, photo, hide_exact, found_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
    [name, body.kind, note, price || null, at.lat, at.lng, photo, hideExact, req.user.id],
  );
  const { rows: [count] } = await pool.query(
    'SELECT count(*)::int AS total, count(*) FILTER (WHERE kind = $2)::int AS of_kind FROM places WHERE found_by = $1',
    [req.user.id, body.kind],
  );
  const title = titleOf(body.kind, count.of_kind);

  res.status(201).json({
    place: toPlace(await placeById(rows[0].id), req.user.id),
    firstFinds: count.total,
    newTitle: title === titleOf(body.kind, count.of_kind - 1) ? null : title,
  });
});

export default router;
