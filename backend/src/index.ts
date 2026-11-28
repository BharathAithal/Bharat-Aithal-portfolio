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
  app.listen(env.PORT, () => {
    console.log(`[backend] Server listening on http://localhost:${env.PORT}`);
    console.log(
      `[backend] Neon DB configured: ${isDatabaseConfigured()} | SMTP (${env.SMTP_HOST}) configured: ${isSmtpConfigured()}`
    );
    void initializeDatabaseOnce();
  });
}
