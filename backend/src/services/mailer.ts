import nodemailer, { type Transporter } from 'nodemailer';
import { env, isSmtpConfigured } from '../config/env';

let cachedTransporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
      tls: {
        rejectUnauthorized: env.NODE_ENV === 'production',
      },
    });
  }
  return cachedTransporter;
}

export async function sendOtpEmail(
  recipientEmail: string,
  otpCode: string,
  expiresInMinutes = 10
): Promise<{ delivered: boolean; mode: 'smtp' | 'dev-console'; messageId?: string }> {
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; background: #f8fafc; border-radius: 16px; border: 1px solid #e2e8f0;">
      <div style="text-align: center; margin-bottom: 24px;">
        <p style="margin: 0; font-size: 12px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: #0284c7;">
          EURG Admin Portal • IIT Kharagpur
        </p>
        <h1 style="margin: 8px 0 0; font-size: 22px; font-weight: 800; color: #0f172a;">
          Admin Sign-In Verification Code
        </h1>
      </div>
      <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; text-align: center;">
        <p style="margin: 0 0 16px; font-size: 14px; color: #475569; line-height: 1.6;">
          Use the following one-time verification code to sign in to the portfolio administration dashboard:
        </p>
        <div style="display: inline-block; padding: 14px 28px; background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 10px; font-size: 32px; font-weight: 800; letter-spacing: 0.25em; color: #0369a1; font-family: monospace;">
          ${otpCode}
        </div>
        <p style="margin: 16px 0 0; font-size: 12px; color: #64748b;">
          This code expires in <strong>${expiresInMinutes} minutes</strong>. Never share this code with anyone.
        </p>
      </div>
      <p style="margin: 20px 0 0; font-size: 11px; color: #94a3b8; text-align: center;">
        Sent via ${env.SMTP_HOST} (${env.SMTP_FROM})
      </p>
    </div>
  `;

  const text = [
    'EURG Admin Portal - Sign-In Verification Code',
    '',
    `Your one-time verification code is: ${otpCode}`,
    `This code expires in ${expiresInMinutes} minutes.`,
    '',
    `Sent from ${env.SMTP_HOST}`,
  ].join('\n');

  if (!isSmtpConfigured()) {
    if (env.NODE_ENV === 'production') {
      throw new Error(
        'SMTP server credentials are not configured in production environment.'
      );
    }
    console.warn(
      `[mailer] SMTP credentials not configured yet. Development OTP for ${recipientEmail} (from ${env.SMTP_FROM}): ${otpCode}`
    );
    return { delivered: true, mode: 'dev-console' };
  }

  const transporter = getTransporter();
  const info = await transporter.sendMail({
    from: env.SMTP_FROM,
    to: recipientEmail,
    subject: `${otpCode} is your Admin Portal verification code`,
    text,
    html,
  });

  return {
    delivered: true,
    mode: 'smtp',
    messageId: info.messageId,
  };
}
