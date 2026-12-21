import express from 'express';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import placeRoutes, { UPLOADS } from './routes/places.js';
import meRoutes from './routes/me.js';
import rankingRoutes from './routes/ranking.js';
import eventRoutes from './routes/events.js';
import { notFound, errorHandler } from './middleware/error.js';
import { authenticate } from './middleware/auth.js';

export const app = express();
// One proxy sits in front (Caddy on the server, cloudflared for tunnels): trust it, so rate limits see each phone's IP.
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL ?? false, credentials: true })); // unset CLIENT_URL = no cross-origin access
// A find carries its photo, so this route takes 8 MB, and only from someone signed in. Every other route stays at 10 kB.
app.use('/api/places', authenticate, express.json({ limit: '8mb' }));
app.use(express.json({ limit: '10kb' }));
// Photos are public (they are the map pins) and load from the app's own origin, so allow cross-origin reads.
app.use('/uploads', express.static(fileURLToPath(UPLOADS), {
  setHeaders: (res) => res.set('Cross-Origin-Resource-Policy', 'cross-origin'),
}));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/places', placeRoutes);
app.use('/api/me', meRoutes);
app.use('/api/ranking', rankingRoutes);
app.use('/api/events', eventRoutes);

app.use(notFound);
app.use(errorHandler);
