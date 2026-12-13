import jwt from 'jsonwebtoken';
import { findUserById } from '../models/user.js';
import { HttpError } from './error.js';

const COOKIE = 'token';
const SESSION_SECONDS = 24 * 60 * 60;
// httpOnly: page JavaScript (and so XSS) can't read the token. sameSite strict: other sites can't send it (CSRF).
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/api',
};

export function setSessionCookie(res, user) {
  const token = jwt.sign({ ver: user.token_version }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    subject: user.id,
    expiresIn: SESSION_SECONDS,
  });
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: SESSION_SECONDS * 1000 });
}

export const clearSessionCookie = (res) => res.clearCookie(COOKIE, cookieOptions);

function readToken(req) {
  const pair = req.headers.cookie?.split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`));
  return pair?.slice(COOKIE.length + 1);
}

// Valid signature + not expired + user still exists + token not revoked by a later sign-out.
export async function authenticate(req, res, next) {
  const token = readToken(req);
  if (!token) throw new HttpError(401, 'Please sign in');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }); // pinned: rejects alg "none" and algorithm-swap tricks
  } catch {
    throw new HttpError(401, 'Your session has expired, please sign in again');
  }

  const user = await findUserById(payload.sub);
  if (!user || user.token_version !== payload.ver) {
    throw new HttpError(401, 'Your session has expired, please sign in again');
  }
  req.user = user;
  next();
}

// Use after authenticate: authorize('admin'). Role comes from the database, not the token, so a demotion applies at once.
export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) throw new HttpError(403, 'You do not have permission to do this');
  next();
};
