import crypto from 'node:crypto';
import { Router } from 'express';
import {
  isAuthorizedAdminInput,
  loginSchema,
  normalizeAdminEmail,
} from '@portfoliobharat/util';
import { env } from '../config/env';
import { isDatabaseConfigured } from '../db';
import { createRateLimiter } from '../middleware/rateLimit';
import {
  ADMIN_COOKIE_NAME,
  signAdminToken,
  verifyRequestAdminToken,
} from '../middleware/auth';
import { HttpError } from '../middleware/error';

const router = Router();

const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many login attempts. Please wait a few minutes and try again.',
});

function verifyAdminPassword(inputPassword: string, expectedPassword: string): boolean {
  const inputDigest = crypto.createHash('sha256').update(inputPassword).digest();
  const expectedDigest = crypto.createHash('sha256').update(expectedPassword).digest();
  return crypto.timingSafeEqual(inputDigest, expectedDigest);
}

router.get('/config', (_req, res) => {
  res.json({
    authMode: 'password',
    dbConfigured: isDatabaseConfigured(),
    passwordConfigured: Boolean(env.ADMIN_PASSWORD),
    allowedEmailHint: env.ADMIN_EMAIL,
  });
});

router.post('/login', loginLimiter, (req, res) => {
  const { email, password } = loginSchema.parse(req.body);

  if (!env.ADMIN_PASSWORD) {
    throw new HttpError(
      503,
      'ADMIN_PASSWORD is not configured in backend/.env.'
    );
  }

  if (!isAuthorizedAdminInput(email, env.ADMIN_LOGIN_ALIASES)) {
    throw new HttpError(
      403,
      `Unauthorized email address. Only ${env.ADMIN_EMAIL} is permitted.`
    );
  }

  if (!verifyAdminPassword(password, env.ADMIN_PASSWORD)) {
    throw new HttpError(401, 'Invalid email or password.');
  }

  const canonicalEmail = normalizeAdminEmail(email, env.ADMIN_EMAIL);
  const token = signAdminToken(canonicalEmail);

  res.cookie(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });

  res.json({
    ok: true,
    token,
    admin: {
      email: canonicalEmail,
      role: 'admin',
    },
  });
});

router.get('/me', (req, res) => {
  const payload = verifyRequestAdminToken(req);
  if (!payload) {
    res.status(401).json({ authenticated: false });
    return;
  }
  res.json({
    authenticated: true,
    admin: {
      email: payload.email,
      role: payload.role,
    },
  });
});

router.post('/logout', (_req, res) => {
  res.clearCookie(ADMIN_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    path: '/',
  });
  res.json({ ok: true });
});

export default router;
