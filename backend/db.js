import pg from 'pg';

// Connecting to the remote database takes seconds and a query a fraction of one, so keep idle connections for 5 minutes.
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, idleTimeoutMillis: 5 * 60 * 1000 });

// Idle connections do drop (the database sleeps, the network changes). Without a listener that stops the whole server;
// the pool already replaces the connection on the next query.
pool.on('error', (err) => console.error('Idle database connection dropped:', err.message));
