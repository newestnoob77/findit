import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';
import { pool } from '../db.js';
import { isLatLng } from '../geo.js';
import { knowledge } from '../kinds.js';
import { setArea, toPublicUser } from '../models/user.js';
import { placeById, placesFoundBy, productsOf, toPlace } from '../models/place.js';

const router = Router();
router.use(authenticate);

router.patch('/', async (req, res) => {
  const a = req.body?.area ?? {};
  const name = typeof a.name === 'string' ? a.name.trim() : '';
  if (!name || name.length > 60) throw new HttpError(400, 'Pick an area to explore');
  if (!isLatLng(a)) throw new HttpError(400, 'The area needs a valid lat and lng');
  res.json({ user: toPublicUser(await setArea(req.user.id, { name, lat: a.lat, lng: a.lng })) });
});

// What you found first, and what that says you know.
router.get('/finds', async (req, res) => {
  const finds = await placesFoundBy(req.user.id);
  res.json({ knowledge: knowledge(finds), finds: finds.map((r) => toPlace(r, req.user.id)) });
});

// The owner's view of their shop: views by day for the last week, the live offer and the shelf.
router.get('/shop', async (req, res) => {
  const { rows: [own] } = await pool.query('SELECT id FROM places WHERE owner_id = $1 ORDER BY created_at LIMIT 1', [req.user.id]);
  if (!own) throw new HttpError(404, 'You do not have a shop on findit yet');
  const [row, views, products] = await Promise.all([
    placeById(own.id),
    pool.query(
      `SELECT d::date AS day, coalesce(v.views, 0)::int AS views
       FROM generate_series(current_date - 6, current_date, interval '1 day') d
       LEFT JOIN place_views v ON v.place_id = $1 AND v.day = d::date ORDER BY d`,
      [own.id],
    ),
    productsOf(own.id),
  ]);
  res.json({
    place: toPlace(row, req.user.id),
    views: views.rows.map((v) => ({ day: v.day, views: v.views })),
    products,
  });
});

export default router;
