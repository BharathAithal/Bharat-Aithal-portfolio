import type { Request, Response, NextFunction } from 'express';
import { MulterError } from 'multer';
import { ZodError } from 'zod';
import { env } from '../config/env';

const PG_INT_MAX = 2_147_483_647;

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function parseIdParam(raw: string | string[] | undefined): number {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value || !/^\d+$/.test(value)) {
    throw new HttpError(400, 'Invalid numeric id parameter');
  }
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0 || id > PG_INT_MAX) {
    throw new HttpError(400, 'Invalid numeric id parameter');
  }
  return id;
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      details: err.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  if (err instanceof MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(413).json({ error: 'Image file is too large. Maximum size is 5MB.' });
      return;
    }
    res.status(400).json({ error: err.message || 'File upload failed' });
    return;
  }

  if (err && typeof err === 'object') {
    const anyErr = err as { type?: string; code?: string; status?: number; message?: string };
    if (anyErr.type === 'entity.too.large') {
      res.status(413).json({ error: 'Request payload too large' });
      return;
    }
    if (anyErr.type === 'entity.parse.failed' || (err instanceof SyntaxError && anyErr.status === 400)) {
      res.status(400).json({ error: 'Invalid JSON request body' });
      return;
    }
    if (anyErr.code === '22P02' || anyErr.code === '22003' || anyErr.code === '23503') {
      res.status(400).json({ error: 'Invalid reference or field format' });
      return;
    }
    if (anyErr.code === '23505') {
      res.status(409).json({ error: 'Duplicate record conflict' });
      return;
    }
  }

  console.error('[backend error]', err);
  const message =
    env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err instanceof Error
      ? err.message
      : 'Internal server error';
  res.status(500).json({ error: message });
}
