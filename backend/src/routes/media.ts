import { Router } from 'express';
import multer from 'multer';
import { desc, eq } from 'drizzle-orm';
import { isCloudinaryConfigured } from '../config/env';
import { getDb, schema } from '../db';
import { ensureTables } from '../db/ensureTables';
import { requireAdminAuth } from '../middleware/auth';
import { HttpError, parseIdParam } from '../middleware/error';
import {
  deleteFromCloudinary,
  uploadImageToCloudinary,
} from '../services/cloudinary';

const router = Router();

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
]);

function isValidImageBuffer(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length === 0) return false;
  const mime = mimeType.toLowerCase();

  if (mime === 'image/png') {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }
  if (mime === 'image/jpeg' || mime === 'image/jpg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mime === 'image/gif') {
    const header = buffer.subarray(0, 6).toString('ascii');
    return header === 'GIF87a' || header === 'GIF89a';
  }
  if (mime === 'image/webp') {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (mime === 'image/svg+xml') {
    const text = buffer.toString('utf8').toLowerCase();
    if (!text.includes('<svg')) return false;
    if (/<script\b|<foreignobject\b|javascript:|vbscript:|\bon[a-z]+\s*=/.test(text)) {
      return false;
    }
    return true;
  }
  return false;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max per image
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype.toLowerCase())) {
      cb(null, true);
    } else {
      cb(new HttpError(400, 'Unsupported image type. Allowed: JPEG, PNG, WebP, GIF, SVG.'));
    }
  },
});

router.get('/', requireAdminAuth, async (_req, res) => {
  const db = getDb();
  if (!db) {
    throw new HttpError(503, 'Database is not configured.');
  }
  await ensureTables();
  const rows = await db
    .select({
      id: schema.mediaAssets.id,
      filename: schema.mediaAssets.filename,
      mimeType: schema.mediaAssets.mimeType,
      folder: schema.mediaAssets.folder,
      sizeBytes: schema.mediaAssets.sizeBytes,
      externalUrl: schema.mediaAssets.externalUrl,
      publicId: schema.mediaAssets.publicId,
      createdAt: schema.mediaAssets.createdAt,
    })
    .from(schema.mediaAssets)
    .orderBy(desc(schema.mediaAssets.createdAt));

  res.json(
    rows.map((r) => ({
      ...r,
      url: r.externalUrl || `/api/media/${r.id}`,
    }))
  );
});

router.post('/upload', requireAdminAuth, upload.single('file'), async (req, res) => {
  const file = req.file;
  if (!file || !file.buffer || file.size === 0) {
    throw new HttpError(400, 'Non-empty image file is required in form field "file".');
  }

  if (!isValidImageBuffer(file.buffer, file.mimetype)) {
    throw new HttpError(
      400,
      'Invalid or potentially unsafe image file content. Please upload a valid PNG, JPEG, WebP, GIF, or safe SVG.'
    );
  }

  const sanitizedFolder =
    typeof req.body?.folder === 'string'
      ? req.body.folder.trim().replace(/[^a-zA-Z0-9_-]/g, '')
      : '';
  const folder = sanitizedFolder || 'general';

  const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_') || 'upload';

  let externalUrl: string | null = null;
  let publicId: string | null = null;
  let storage: 'cloudinary' | 'postgres' = 'postgres';

  if (isCloudinaryConfigured()) {
    const uploaded = await uploadImageToCloudinary(
      file.buffer,
      safeName,
      file.mimetype,
      folder
    );
    externalUrl = uploaded.secureUrl;
    publicId = uploaded.publicId;
    storage = 'cloudinary';
  }

  const db = getDb();
  if (!db) {
    if (externalUrl) {
      res.status(201).json({
        id: 0,
        filename: safeName,
        mimeType: file.mimetype,
        folder,
        sizeBytes: file.size,
        url: externalUrl,
        publicId,
        storage,
      });
      return;
    }
    throw new HttpError(
      503,
      'PostgreSQL database (Neon DB) is not configured. Please set DATABASE_URL to upload images.'
    );
  }

  let created;
  try {
    await ensureTables();

    const rows = await db
      .insert(schema.mediaAssets)
      .values({
        filename: safeName,
        mimeType: file.mimetype,
        folder,
        sizeBytes: file.size,
        dataBase64: externalUrl ? '' : file.buffer.toString('base64'),
        externalUrl,
        publicId,
      })
      .returning({
        id: schema.mediaAssets.id,
        filename: schema.mediaAssets.filename,
        mimeType: schema.mediaAssets.mimeType,
        folder: schema.mediaAssets.folder,
        sizeBytes: schema.mediaAssets.sizeBytes,
        externalUrl: schema.mediaAssets.externalUrl,
        publicId: schema.mediaAssets.publicId,
        createdAt: schema.mediaAssets.createdAt,
      });
    created = rows[0];
  } catch (err) {
    if (publicId && isCloudinaryConfigured()) {
      await deleteFromCloudinary(publicId);
    }
    throw err;
  }

  res.status(201).json({
    ...created,
    url: created.externalUrl || `/api/media/${created.id}`,
    storage,
  });
});

router.get('/:id', async (req, res) => {
  const db = getDb();
  if (!db) {
    throw new HttpError(404, 'Media not found');
  }
  const id = parseIdParam(req.params.id);
  const rows = await db
    .select()
    .from(schema.mediaAssets)
    .where(eq(schema.mediaAssets.id, id))
    .limit(1);

  const asset = rows[0];
  if (!asset) {
    throw new HttpError(404, 'Image asset not found');
  }

  if (asset.externalUrl) {
    res.redirect(302, asset.externalUrl);
    return;
  }

  const buffer = Buffer.from(asset.dataBase64, 'base64');
  if (buffer.length === 0) {
    throw new HttpError(404, 'Image asset content missing');
  }
  res.setHeader('Content-Type', asset.mimeType);
  res.setHeader('Content-Length', buffer.length);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (asset.mimeType.toLowerCase() === 'image/svg+xml') {
    res.setHeader('Content-Security-Policy', 'sandbox');
  }
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.send(buffer);
});

router.delete('/:id', requireAdminAuth, async (req, res) => {
  const db = getDb();
  if (!db) {
    throw new HttpError(503, 'Database is not configured.');
  }
  const id = parseIdParam(req.params.id);
  const [deleted] = await db
    .delete(schema.mediaAssets)
    .where(eq(schema.mediaAssets.id, id))
    .returning({
      id: schema.mediaAssets.id,
      publicId: schema.mediaAssets.publicId,
    });
  if (!deleted) {
    throw new HttpError(404, 'Image asset not found');
  }
  if (deleted.publicId && isCloudinaryConfigured()) {
    await deleteFromCloudinary(deleted.publicId);
  }
  res.json({ ok: true, id });
});

export default router;
