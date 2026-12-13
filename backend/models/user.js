import { pool } from '../db.js';

const COLUMNS = 'id, full_name, email, phone, role, token_version, created_at';

// The only shape that leaves the API: never includes password_hash or token_version.
export const toPublicUser = ({ id, full_name, email, phone, role, created_at }) =>
  ({ id, fullName: full_name, email, phone, role, createdAt: created_at });

export async function createUser({ fullName, email, phone, passwordHash }) {
  const { rows } = await pool.query(
    `INSERT INTO users (full_name, email, phone, password_hash) VALUES ($1, $2, $3, $4) RETURNING ${COLUMNS}`,
    [fullName, email, phone, passwordHash],
  );
  return rows[0];
}

export async function findUserById(id) {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM users WHERE id = $1`, [id]);
  return rows[0];
}

export async function findUserByEmailWithHash(email) {
  const { rows } = await pool.query(`SELECT ${COLUMNS}, password_hash FROM users WHERE email = $1`, [email]);
  return rows[0];
}

export async function revokeSessions(id) {
  await pool.query('UPDATE users SET token_version = token_version + 1 WHERE id = $1', [id]);
}

export async function listUsers() {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM users ORDER BY created_at DESC LIMIT 100`);
  return rows;
}
