import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));

const { PORT = 5000, MONGO_URI } = process.env;
if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set (see .env.example)');

await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
