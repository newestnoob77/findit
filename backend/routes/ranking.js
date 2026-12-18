import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { pool } from '../db.js';
import { titleOf } from '../kinds.js';

const PERIODS = { week: '7 days', month: '30 days', all: '100 years' };

const router = Router();

// Ranked by first finds in the period; on a tie, whoever got there first.
router.get('/', authenticate, async (req, res) => {
  const period = PERIODS[req.query.period] ? req.query.period : 'week';
  const { rows: people } = await pool.query(
    `SELECT u.id, u.full_name, top.kind, top.n, count(p.id)::int AS finds
     FROM users u LEFT JOIN places p ON p.found_by = u.id AND p.created_at > now() - $2::interval
     LEFT JOIN LATERAL (SELECT kind, count(*)::int AS n FROM places WHERE found_by = u.id
       GROUP BY kind ORDER BY n DESC, kind LIMIT 1) top ON true
     GROUP BY u.id, top.kind, top.n HAVING count(p.id) > 0 OR u.id = $1
     ORDER BY finds DESC, max(p.created_at) LIMIT 100`,
    [req.user.id, PERIODS[period]],
  );
  const rows = people.map((p, i) => ({
    id: p.id,
    name: p.full_name,
    title: p.kind ? titleOf(p.kind, p.n) : null, // what they know best, over all time
    firstFinds: p.finds,
    me: p.id === req.user.id,
    rank: i + 1,
  }));
  res.json({ period, rows: rows.slice(0, 20), me: rows.find((r) => r.me) });
});

export default router;
