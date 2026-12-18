import { pool } from '../db.js';
import { jitter } from '../geo.js';

// Everything a pin needs: the place, who found it, and the one piece of news it shows (live > offer > sighting > new).
const SELECT = `
  SELECT p.*, u.full_name AS finder_name, o.headline AS offer_headline, o.ends_at AS offer_ends,
    (SELECT title FROM events e WHERE e.place_id = p.id AND now() BETWEEN e.starts_at AND e.ends_at LIMIT 1) AS live_title,
    (SELECT name FROM products pr WHERE pr.place_id = p.id AND pr.created_at > now() - interval '7 days'
      ORDER BY pr.created_at DESC LIMIT 1) AS new_product
  FROM places p
  LEFT JOIN users u ON u.id = p.found_by
  LEFT JOIN LATERAL (SELECT headline, ends_at FROM offers WHERE place_id = p.id AND ends_at > now()
    ORDER BY ends_at LIMIT 1) o ON true`;

export function ago(date) {
  const min = Math.max(1, Math.round((Date.now() - new Date(date)) / 60000));
  if (min < 60) return `${min}m ago`;
  if (min < 48 * 60) return `${Math.round(min / 60)}h ago`;
  return `${Math.round(min / 1440)}d ago`;
}

function news(row) {
  const ageH = (Date.now() - new Date(row.created_at)) / 3600000;
  if (row.live_title) return { signal: 'live', badge: 'Live' };
  if (row.offer_headline) return { signal: 'offer', badge: row.offer_headline };
  if (row.kind === 'wildlife' && ageH < 24) return { signal: 'sight', badge: ago(row.created_at) };
  if (row.new_product) return { signal: 'new', badge: `New: ${row.new_product}` };
  if (ageH < 24 * 7) return { signal: 'new', badge: row.price ?? 'New find' };
  return { signal: null, badge: null };
}

// Hidden spots (wildlife by default) move about 250 m for everyone except the person who found them.
export function toPlace(row, viewerId) {
  const mine = row.found_by === viewerId;
  const off = row.hide_exact && !mine ? jitter(row.id, 250) : { dLat: 0, dLng: 0 };
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    note: row.note,
    price: row.price,
    lat: row.lat + off.dLat,
    lng: row.lng + off.dLng,
    photo: row.photo,
    hideExact: row.hide_exact,
    createdAt: row.created_at,
    foundBy: row.finder_name ? { name: row.finder_name } : null,
    foundByMe: mine,
    offer: row.offer_headline ? { headline: row.offer_headline, endsAt: row.offer_ends } : null,
    ...news(row),
  };
}

export async function placesInBox({ minLat, maxLat, minLng, maxLng }, { q, kind } = {}) {
  const { rows } = await pool.query(
    `${SELECT} WHERE p.lat BETWEEN $1 AND $2 AND p.lng BETWEEN $3 AND $4
       AND ($5::text IS NULL OR p.name ILIKE '%' || $5 || '%' OR p.note ILIKE '%' || $5 || '%')
       AND ($6::text IS NULL OR p.kind = $6)
     ORDER BY p.created_at DESC LIMIT 300`,
    [minLat, maxLat, minLng, maxLng, q || null, kind || null],
  );
  return rows;
}

export async function placeById(id) {
  const { rows } = await pool.query(`${SELECT} WHERE p.id = $1`, [id]);
  return rows[0];
}

export async function placesFoundBy(userId) {
  const { rows } = await pool.query(`${SELECT} WHERE p.found_by = $1 ORDER BY p.created_at DESC`, [userId]);
  return rows;
}

export async function productsOf(placeId) {
  const { rows } = await pool.query(
    'SELECT id, name, price, was_price, photo, sold_out FROM products WHERE place_id = $1 ORDER BY sold_out, created_at DESC',
    [placeId],
  );
  return rows.map((p) => ({ id: p.id, name: p.name, price: p.price, wasPrice: p.was_price, photo: p.photo, soldOut: p.sold_out }));
}
