import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { listUsers, toPublicUser } from '../models/user.js';

const router = Router();

router.get('/', authenticate, authorize('admin'), async (req, res) => {
  res.json({ users: (await listUsers()).map(toPublicUser) });
});

export default router;
