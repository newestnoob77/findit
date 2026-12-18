import { Router } from 'express';
import bcrypt from 'bcrypt';
import { rateLimit } from 'express-rate-limit';
import { authenticate, setSessionCookie, clearSessionCookie } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';
import { createUser, findUserByEmailWithHash, revokeSessions, toPublicUser } from '../models/user.js';

const BCRYPT_ROUNDS = 12;
// Compared against when the email is unknown, so response time doesn't reveal which emails have accounts.
const DUMMY_HASH = await bcrypt.hash('not-a-real-password', BCRYPT_ROUNDS);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9][0-9 -]{6,18}$/;

// shortcut: in-memory, per-process counts; use a shared store (e.g. Redis) when running more than one server instance.
const limiter = (limit) => rateLimit({
  windowMs: 15 * 60 * 1000,
  limit,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res, next) => next(new HttpError(429, 'Too many attempts, please try again in 15 minutes')),
});
const authLimiter = limiter(10);
const emailCheckLimiter = limiter(30); // separate, so typing an email never uses up sign-up attempts

const text = (value) => (typeof value === 'string' ? value.trim() : '');

function parseEmail(value) {
  const email = text(value).toLowerCase();
  if (email.length > 254 || !EMAIL_RE.test(email)) throw new HttpError(400, 'Enter a valid email address');
  return email;
}

function validateSignup(body) {
  const fullName = text(body.fullName);
  const phone = text(body.phone);
  const { password } = body;

  if (!fullName || fullName.length > 100) throw new HttpError(400, 'Full name is required (up to 100 characters)');
  const email = parseEmail(body.email);
  if (!PHONE_RE.test(phone)) throw new HttpError(400, 'Enter a valid phone number');
  // Length over complexity rules (NIST 800-63B). bcrypt ignores everything past 72 bytes, so cap it there.
  if (typeof password !== 'string' || password.length < 8) throw new HttpError(400, 'Password must be at least 8 characters');
  if (Buffer.byteLength(password) > 72) throw new HttpError(400, 'Password is too long (72 bytes max)');

  return { fullName, email, phone, password };
}

const router = Router();

// Lets the sign-up form say an email is used before it is sent. Sign-up's 409 already reveals the same thing.
// POST keeps emails out of URLs and logs; the limit stops anyone testing a long list of them.
router.post('/check-email', emailCheckLimiter, async (req, res) => {
  res.json({ taken: Boolean(await findUserByEmailWithHash(parseEmail(req.body?.email))) });
});

router.post('/signup', authLimiter, async (req, res) => {
  const { password, ...details } = validateSignup(req.body ?? {});
  let user;
  try {
    // role is never read from the request: every sign-up is a plain user
    user = await createUser({ ...details, passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS) });
  } catch (err) {
    if (err.code === '23505') throw new HttpError(409, 'An account with this email already exists');
    throw err;
  }
  setSessionCookie(res, user);
  res.status(201).json({ user: toPublicUser(user) });
});

router.post('/signin', authLimiter, async (req, res) => {
  const email = text(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  const user = await findUserByEmailWithHash(email);
  const passwordOk = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
  // One message for both cases so the response doesn't reveal whether the email exists
  if (!user || !passwordOk) throw new HttpError(401, 'Invalid email or password');

  setSessionCookie(res, user);
  res.json({ user: toPublicUser(user) });
});

router.post('/signout', authenticate, async (req, res) => {
  await revokeSessions(req.user.id); // invalidates this token server-side too, not just the cookie
  clearSessionCookie(res);
  res.status(204).end();
});

router.get('/me', authenticate, (req, res) => res.json({ user: toPublicUser(req.user) }));

export default router;
