import { app } from './app.js';
import { pool } from './db.js';

const { PORT = 5000, JWT_SECRET } = process.env;
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters (see .env.example)');
}

await pool.query('SELECT 1'); // fail fast if the database is unreachable
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
