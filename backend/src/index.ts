import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env, isCloudinaryConfigured, isSmtpConfigured } from './config/env';
import { isDatabaseConfigured } from './db';
import { initializeDatabaseOnce } from './db/ensureTables';
import authRoutes from './routes/auth';
import publicRoutes from './routes/public';
import adminRoutes from './routes/admin';
import mediaRoutes from './routes/media';
import { getPool } from './db';
import { HttpError, errorHandler } from './middleware/error';

const DEV_LOCAL_ORIGIN_RE = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (
          env.CORS_ORIGINS.includes(origin) ||
          (env.NODE_ENV === 'development' && DEV_LOCAL_ORIGIN_RE.test(origin))
        ) {
          return callback(null, true);
        }
        return callback(new HttpError(403, `Origin ${origin} not allowed by CORS`));
      },
      credentials: true,
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'portfoliobharat-backend',
      dbConfigured: isDatabaseConfigured(),
      smtpConfigured: isSmtpConfigured(),
      cloudinaryConfigured: isCloudinaryConfigured(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/media', mediaRoutes);
  app.use('/api', publicRoutes);

  app.use(errorHandler);
  return app;
}

if (require.main === module) {
  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`[backend] Server listening on http://localhost:${env.PORT}`);
    console.log(
      `[backend] Neon DB configured: ${isDatabaseConfigured()} | SMTP (${env.SMTP_HOST}) configured: ${isSmtpConfigured()}`
    );
    void initializeDatabaseOnce();
  });

  server.on('error', (error: unknown) => {
    const message = error instanceof Error ? error.stack ?? error.message : String(error);
    console.error(`[backend] HTTP server error: ${message}`);
    process.exit(1);
  });

  process.on('unhandledRejection', (reason: unknown) => {
    const message = reason instanceof Error ? reason.stack ?? reason.message : String(reason);
    console.error(`[backend] Unhandled promise rejection: ${message}`);
  });

  let isShuttingDown = false;
  const shutdown = (signal: string) => {
    if (isShuttingDown) {
      return;
    }
    isShuttingDown = true;
    console.log(`[backend] Received ${signal}. Closing HTTP server and database pool...`);

    const forceExitTimer = setTimeout(() => {
      console.error('[backend] Graceful shutdown timed out. Forcing exit.');
      process.exit(1);
    }, 10000);
    forceExitTimer.unref();

    server.close((closeErr) => {
      if (closeErr) {
        console.error(`[backend] Error closing HTTP server: ${closeErr.message}`);
      }
      const pool = getPool();
      Promise.resolve(pool ? pool.end() : undefined)
        .catch((poolErr: unknown) => {
          const msg = poolErr instanceof Error ? poolErr.message : String(poolErr);
          console.error(`[backend] Error closing PostgreSQL pool: ${msg}`);
        })
        .finally(() => {
          clearTimeout(forceExitTimer);
          process.exit(closeErr ? 1 : 0);
        });
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}
