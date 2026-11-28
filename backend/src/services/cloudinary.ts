import crypto from 'node:crypto';
import { getCloudinaryConfig } from '../config/env';

function signParams(params: Record<string, string>, apiSecret: string): string {
  const sorted = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== '')
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');

  return crypto
    .createHash('sha1')
    .update(`${sorted}${apiSecret}`)
    .digest('hex');
}

export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
  width?: number;
  height?: number;
  format?: string;
  bytes?: number;
}

export async function uploadImageToCloudinary(
  buffer: Buffer,
  filename: string,
  mimeType: string,
  folder: string
): Promise<CloudinaryUploadResult> {
  const cfg = getCloudinaryConfig();
  if (!cfg) {
    throw new Error('Cloudinary is not configured in environment variables.');
  }

  const timestamp = String(Math.floor(Date.now() / 1000));
  const targetFolder = `bharath-portfolio/${folder || 'general'}`;
  const signature = signParams(
    {
      folder: targetFolder,
      timestamp,
    },
    cfg.apiSecret
  );

  const form = new FormData();
  const blob = new Blob([new Uint8Array(buffer)], { type: mimeType });
  form.append('file', blob, filename);
  form.append('api_key', cfg.apiKey);
  form.append('timestamp', timestamp);
  form.append('folder', targetFolder);
  form.append('signature', signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cfg.cloudName}/image/upload`,
    {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(20000),
    }
  );

  const json = (await res.json().catch(() => ({}))) as {
    secure_url?: string;
    public_id?: string;
    width?: number;
    height?: number;
    format?: string;
    bytes?: number;
    error?: { message?: string };
  };

  if (!res.ok || !json.secure_url || !json.public_id) {
    throw new Error(
      json.error?.message || `Cloudinary upload failed (${res.status})`
    );
  }

  return {
    secureUrl: json.secure_url,
    publicId: json.public_id,
    width: json.width,
    height: json.height,
    format: json.format,
    bytes: json.bytes,
  };
}

export async function deleteFromCloudinary(publicId: string): Promise<void> {
  const cfg = getCloudinaryConfig();
  if (!cfg || !publicId) return;

  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = signParams({ public_id: publicId, timestamp }, cfg.apiSecret);

  const form = new FormData();
  form.append('public_id', publicId);
  form.append('api_key', cfg.apiKey);
  form.append('timestamp', timestamp);
  form.append('signature', signature);

  try {
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cfg.cloudName}/image/destroy`,
      {
        method: 'POST',
        body: form,
        signal: AbortSignal.timeout(10000),
      }
    );
    const json = (await res.json().catch(() => ({}))) as {
      result?: string;
      error?: { message?: string };
    };
    if (!res.ok || (json.result && json.result !== 'ok' && json.result !== 'not found')) {
      console.warn(
        `[cloudinary] Failed to delete asset ${publicId}:`,
        json.error?.message || json.result || `HTTP ${res.status}`
      );
    }
  } catch (err) {
    console.warn(
      `[cloudinary] Delete error for ${publicId}:`,
      err instanceof Error ? err.message : err
    );
  }
}
