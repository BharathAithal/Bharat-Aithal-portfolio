import crypto from 'node:crypto';
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const runtimeFallbackJwt = crypto.randomBytes(32).toString('hex');

function parseBool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) return fallback;
  return value.toLowerCase() === 'true' || value === '1';
}

export const env = {
  PORT: Number(process.env.PORT || 4000),
  NODE_ENV: process.env.NODE_ENV || 'development',
  DATABASE_URL: process.env.DATABASE_URL || '',
  JWT_SECRET:
    process.env.JWT_SECRET && process.env.JWT_SECRET !== 'replace-with-strong-random-64-char-secret'
      ? process.env.JWT_SECRET
      : runtimeFallbackJwt,
  CORS_ORIGINS: (process.env.CORS_ORIGINS || 'http://localhost:3000,http://localhost:3001')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),

  ADMIN_EMAIL: (process.env.ADMIN_EMAIL || 'info@bharathhaithal.com').trim().toLowerCase(),
  ADMIN_LOGIN_ALIASES: (
    process.env.ADMIN_LOGIN_ALIASES || 'info@bharathhaithal.com,info.bharathhaithal.com'
  )
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean),
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '',

  SMTP_HOST: process.env.SMTP_HOST || 'mail.bharathhaithal.com',
  SMTP_PORT: Number(process.env.SMTP_PORT || 465),
  SMTP_SECURE: parseBool(process.env.SMTP_SECURE, Number(process.env.SMTP_PORT || 465) === 465),
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  SMTP_FROM:
    process.env.SMTP_FROM ||
    'Prof. Bharath H Aithal Admin <noreply@mail.bharathhaithal.com>',

  CLOUDINARY_URL: process.env.CLOUDINARY_URL || '',
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',
};

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

export function getCloudinaryConfig(): CloudinaryConfig | null {
  if (env.CLOUDINARY_URL) {
    try {
      const parsed = new URL(env.CLOUDINARY_URL);
      if (parsed.protocol === 'cloudinary:' && parsed.hostname && parsed.username && parsed.password) {
        const cloudName = decodeURIComponent(parsed.hostname);
        const apiKey = decodeURIComponent(parsed.username);
        const apiSecret = decodeURIComponent(parsed.password);
        if (
          cloudName &&
          apiKey &&
          apiSecret &&
          !cloudName.includes('<') &&
          !apiKey.includes('<') &&
          !apiSecret.includes('<')
        ) {
          return { cloudName, apiKey, apiSecret };
        }
      }
    } catch {
      // Fall through to explicit env variables
    }
  }

  if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
    if (
      !env.CLOUDINARY_CLOUD_NAME.includes('<') &&
      !env.CLOUDINARY_API_KEY.includes('<') &&
      !env.CLOUDINARY_API_SECRET.includes('<')
    ) {
      return {
        cloudName: env.CLOUDINARY_CLOUD_NAME,
        apiKey: env.CLOUDINARY_API_KEY,
        apiSecret: env.CLOUDINARY_API_SECRET,
      };
    }
  }

  return null;
}

if (
  env.NODE_ENV === 'production' &&
  (!process.env.JWT_SECRET ||
    process.env.JWT_SECRET === 'replace-with-strong-random-64-char-secret')
) {
  console.warn(
    '[backend] WARNING: JWT_SECRET is not set in production; using an ephemeral secret that will invalidate sessions on restart.'
  );
}

export function isCloudinaryConfigured(): boolean {
  return getCloudinaryConfig() !== null;
}

export function isSmtpConfigured(): boolean {
  return Boolean(
    env.SMTP_HOST &&
      env.SMTP_USER &&
      env.SMTP_PASS &&
      env.SMTP_PASS !== 'your-smtp-password'
  );
}
