import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { pool } from '../db.js';
import { distM, isLatLng } from '../geo.js';

// shortcut: "tonight" is cut at 4 am Kochi time; use the person's own time zone once findit leaves India.
const RANGES = {
  tonight: `starts_at < (date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') + interval '28 hours') AT TIME ZONE 'Asia/Kolkata'`,
  week: `starts_at >= (date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') + interval '28 hours') AT TIME ZONE 'Asia/Kolkata'
         AND starts_at < now() + interval '7 days'`,
  free: `tag_kind = 'free' AND starts_at < now() + interval '7 days'`,
};

const router = Router();

router.get('/', authenticate, async (req, res) => {
  const range = RANGES[req.query.range] ? req.query.range : 'tonight';
  const { rows } = await pool.query(
    `SELECT id, place_id, title, where_txt, lat, lng, photo, tag, tag_kind, starts_at, ends_at
     FROM events WHERE ends_at > now() AND ${RANGES[range]} ORDER BY starts_at LIMIT 50`,
  );
  const at = { lat: Number(req.query.lat), lng: Number(req.query.lng) };
  res.json({
    range,
    events: rows.map((e) => ({
      id: e.id,
      placeId: e.place_id,
      title: e.title,
      where: e.where_txt,
      photo: e.photo,
      tag: e.tag,
      tagKind: e.tag_kind,
      startsAt: e.starts_at,
      endsAt: e.ends_at,
      live: new Date(e.starts_at) <= new Date(),
      distance: isLatLng(at) ? Math.round(distM(e, at)) : null,
    })),
  });
});

export default router;
