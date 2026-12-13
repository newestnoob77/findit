import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import { notFound, errorHandler } from './middleware/error.js';

export const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL ?? false, credentials: true })); // unset CLIENT_URL = no cross-origin access
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

app.use(notFound);
app.use(errorHandler);
