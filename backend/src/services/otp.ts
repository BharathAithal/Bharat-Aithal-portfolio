import crypto from 'node:crypto';
import { and, desc, eq, isNull } from 'drizzle-orm';
import { getDb, schema } from '../db';
import { env } from '../config/env';

const OTP_EXPIRY_MINUTES = 10;
const MAX_OTP_ATTEMPTS = 5;

interface InMemoryOtp {
  email: string;
  otpHash: string;
  expiresAt: Date;
  attempts: number;
  usedAt: Date | null;
}

const memoryOtps: InMemoryOtp[] = [];

function hashOtp(email: string, otp: string): string {
  return crypto
    .createHmac('sha256', env.JWT_SECRET)
    .update(`${email.toLowerCase()}:${otp}`)
    .digest('hex');
}

export function generateNumericOtp(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

export async function createOtpRecord(email: string): Promise<{ otp: string; expiresAt: Date }> {
  const otp = generateNumericOtp();
  const otpHash = hashOtp(email, otp);
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  const db = getDb();
  if (db) {
    // Invalidate prior unused OTPs for this email
    await db
      .update(schema.adminOtps)
      .set({ usedAt: new Date() })
      .where(and(eq(schema.adminOtps.email, email), isNull(schema.adminOtps.usedAt)));

    await db.insert(schema.adminOtps).values({
      email,
      otpHash,
      expiresAt,
      attempts: 0,
    });
  } else {
    for (const record of memoryOtps) {
      if (record.email === email && !record.usedAt) {
        record.usedAt = new Date();
      }
    }
    memoryOtps.push({ email, otpHash, expiresAt, attempts: 0, usedAt: null });
  }

  return { otp, expiresAt };
}

export async function verifyOtpRecord(
  email: string,
  otpInput: string
): Promise<{ valid: boolean; reason?: string }> {
  const candidateHash = hashOtp(email, otpInput.trim());
  const now = new Date();

  const db = getDb();
  if (db) {
    const rows = await db
      .select()
      .from(schema.adminOtps)
      .where(and(eq(schema.adminOtps.email, email), isNull(schema.adminOtps.usedAt)))
      .orderBy(desc(schema.adminOtps.createdAt))
      .limit(1);

    const record = rows[0];
    if (!record) {
      return { valid: false, reason: 'No active OTP found. Please request a new code.' };
    }
    if (record.expiresAt < now) {
      return { valid: false, reason: 'Verification code has expired. Please request a new code.' };
    }
    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      return { valid: false, reason: 'Too many failed attempts. Please request a new code.' };
    }

    const match = crypto.timingSafeEqual(
      Buffer.from(record.otpHash, 'hex'),
      Buffer.from(candidateHash, 'hex')
    );

    if (!match) {
      await db
        .update(schema.adminOtps)
        .set({ attempts: record.attempts + 1 })
        .where(eq(schema.adminOtps.id, record.id));
      return { valid: false, reason: 'Invalid verification code.' };
    }

    await db
      .update(schema.adminOtps)
      .set({ usedAt: now })
      .where(eq(schema.adminOtps.id, record.id));

    return { valid: true };
  }

  // Fallback in-memory store when DB isn't connected yet
  const record = [...memoryOtps]
    .reverse()
    .find((r) => r.email === email && r.usedAt === null);

  if (!record) {
    return { valid: false, reason: 'No active OTP found. Please request a new code.' };
  }
  if (record.expiresAt < now) {
    return { valid: false, reason: 'Verification code has expired. Please request a new code.' };
  }
  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    return { valid: false, reason: 'Too many failed attempts. Please request a new code.' };
  }

  const match = crypto.timingSafeEqual(
    Buffer.from(record.otpHash, 'hex'),
    Buffer.from(candidateHash, 'hex')
  );

  if (!match) {
    record.attempts += 1;
    return { valid: false, reason: 'Invalid verification code.' };
  }

  record.usedAt = now;
  return { valid: true };
}
