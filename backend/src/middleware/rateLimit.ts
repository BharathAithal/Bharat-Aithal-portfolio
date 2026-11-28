import type { Request, Response, NextFunction } from 'express';

interface RateEntry {
  count: number;
  resetAt: number;
}

export function createRateLimiter({
  windowMs,
  max,
  message,
}: {
  windowMs: number;
  max: number;
  message: string;
}) {
  const store = new Map<string, RateEntry>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();

    if (store.size > 500) {
      for (const [entryKey, entryVal] of store.entries()) {
        if (entryVal.resetAt <= now) {
          store.delete(entryKey);
        }
      }
    }

    const existing = store.get(key);

    if (!existing || existing.resetAt <= now) {
      store.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (existing.count >= max) {
      res.status(429).json({ error: message });
      return;
    }

    existing.count += 1;
    next();
  };
}
