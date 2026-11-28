import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export const ADMIN_COOKIE_NAME = 'bharath_admin_token';

export interface AdminJwtPayload {
  email: string;
  role: 'admin';
  iat?: number;
  exp?: number;
}

export interface AuthenticatedRequest extends Request {
  admin?: AdminJwtPayload;
}

export function signAdminToken(email: string): string {
  return jwt.sign(
    { email, role: 'admin' } satisfies AdminJwtPayload,
    env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyAdminToken(token: string): AdminJwtPayload | null {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ['HS256'],
    });
    if (
      typeof decoded === 'object' &&
      decoded &&
      'email' in decoded &&
      'role' in decoded &&
      decoded.role === 'admin'
    ) {
      return decoded as AdminJwtPayload;
    }
    return null;
  } catch {
    return null;
  }
}

export function extractTokens(req: Request): string[] {
  const tokens: string[] = [];
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string') {
    const match = /^bearer\s+(.+)$/i.exec(authHeader.trim());
    if (match?.[1]) {
      tokens.push(match[1].trim());
    }
  }
  const cookieToken = req.cookies?.[ADMIN_COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.length > 0 && !tokens.includes(cookieToken)) {
    tokens.push(cookieToken);
  }
  return tokens;
}

export function extractToken(req: Request): string | null {
  return extractTokens(req)[0] ?? null;
}

export function verifyRequestAdminToken(req: Request): AdminJwtPayload | null {
  for (const token of extractTokens(req)) {
    const payload = verifyAdminToken(token);
    if (payload) {
      return payload;
    }
  }
  return null;
}

export function requireAdminAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const tokens = extractTokens(req);
  if (tokens.length === 0) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const payload = verifyRequestAdminToken(req);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired session' });
    return;
  }

  req.admin = payload;
  next();
}
