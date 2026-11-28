import { Router } from 'express';
import { eq } from 'drizzle-orm';
import {
  contactUpdateSchema,
  professionalActivitySchema,
  profileUpdateSchema,
  projectSchema,
  publicationCoverSchema,
  publicationSchema,
  researchAreaSchema,
  researchGroupMemberSchema,
  sanitizeCitationHtml,
  seedRequestSchema,
  talkActivitySchema,
} from '@portfoliobharat/util';
import { getDb, schema } from '../db';
import { initializeDatabaseOnce, seedPortfolioData } from '../db/ensureTables';
import { invalidatePortfolioCache } from '../services/portfolioService';
import { requireAdminAuth } from '../middleware/auth';
import { HttpError, parseIdParam } from '../middleware/error';

const router = Router();

router.use(requireAdminAuth);

// Synchronously invalidate cache right before responding on successful mutations
router.use((req, res, next) => {
  if (req.method !== 'GET') {
    const originalJson = res.json.bind(res);
    res.json = ((body?: unknown) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        invalidatePortfolioCache();
      }
      return originalJson(body);
    }) as typeof res.json;
  }
  next();
});

function requireDb() {
  const db = getDb();
  if (!db) {
    throw new HttpError(
      503,
      'PostgreSQL database (Neon DB) is not configured. Please set DATABASE_URL in backend/.env.'
    );
  }
  return db;
}

// Re-initialize / seed database
router.post('/seed', async (req, res) => {
  requireDb();
  const { force } = seedRequestSchema.parse(req.body ?? {});
  const result = await seedPortfolioData(force);
  res.json({ ok: true, ...result });
});

// ── PROFILE ──────────────────────────────────────────────────────────────────
router.put('/profile', async (req, res) => {
  const db = requireDb();
  await initializeDatabaseOnce();
  const payload = profileUpdateSchema.parse(req.body);
  const existing = await db.select().from(schema.siteProfile).limit(1);

  if (existing[0]) {
    const [updated] = await db
      .update(schema.siteProfile)
      .set({ ...payload, updatedAt: new Date() })
      .where(eq(schema.siteProfile.id, existing[0].id))
      .returning();
    res.json(updated);
    return;
  }

  const [created] = await db
    .insert(schema.siteProfile)
    .values(payload)
    .returning();
  res.json(created);
});

// ── CONTACT ──────────────────────────────────────────────────────────────────
router.put('/contact', async (req, res) => {
  const db = requireDb();
  await initializeDatabaseOnce();
  const payload = contactUpdateSchema.parse(req.body);
  const existing = await db.select().from(schema.contactInfo).limit(1);

  if (existing[0]) {
    const [updated] = await db
      .update(schema.contactInfo)
      .set({ ...payload, updatedAt: new Date() })
      .where(eq(schema.contactInfo.id, existing[0].id))
      .returning();
    res.json(updated);
    return;
  }

  const [created] = await db
    .insert(schema.contactInfo)
    .values(payload)
    .returning();
  res.json(created);
});

// ── RESEARCH AREAS ───────────────────────────────────────────────────────────
router.post('/research-areas', async (req, res) => {
  const db = requireDb();
  await initializeDatabaseOnce();
  const payload = researchAreaSchema.parse(req.body);
  const [created] = await db
    .insert(schema.researchAreas)
    .values({ ...payload, imageUrl: payload.imageUrl ?? null })
    .returning();
  res.status(201).json(created);
});

router.put('/research-areas/:id', async (req, res) => {
  const db = requireDb();
  const id = parseIdParam(req.params.id);
  const payload = researchAreaSchema.parse(req.body);
  const [updated] = await db
    .update(schema.researchAreas)
    .set({ ...payload, imageUrl: payload.imageUrl ?? null, updatedAt: new Date() })
    .where(eq(schema.researchAreas.id, id))
    .returning();
  if (!updated) throw new HttpError(404, 'Research area not found');
  res.json(updated);
});

router.delete('/research-areas/:id', async (req, res) => {
  const db = requireDb();
  const id = parseIdParam(req.params.id);
  const [deleted] = await db
    .delete(schema.researchAreas)
    .where(eq(schema.researchAreas.id, id))
    .returning();
  if (!deleted) throw new HttpError(404, 'Research area not found');
  res.json({ ok: true, id });
});

// ── PROJECTS ─────────────────────────────────────────────────────────────────
router.post('/projects', async (req, res) => {
  const db = requireDb();
  await initializeDatabaseOnce();
  const payload = projectSchema.parse(req.body);
  const [created] = await db
    .insert(schema.projects)
    .values({
      ...payload,
      description: payload.description ?? null,
      imageUrl: payload.imageUrl ?? null,
      status: payload.status ?? null,
    })
    .returning();
  res.status(201).json(created);
});

router.put('/projects/:id', async (req, res) => {
  const db = requireDb();
  const id = parseIdParam(req.params.id);
  const payload = projectSchema.parse(req.body);
  const [updated] = await db
    .update(schema.projects)
    .set({
      ...payload,
      description: payload.description ?? null,
      imageUrl: payload.imageUrl ?? null,
      status: payload.status ?? null,
      updatedAt: new Date(),
    })
    .where(eq(schema.projects.id, id))
    .returning();
  if (!updated) throw new HttpError(404, 'Project not found');
  res.json(updated);
});

router.delete('/projects/:id', async (req, res) => {
  const db = requireDb();
  const id = parseIdParam(req.params.id);
  const [deleted] = await db
    .delete(schema.projects)
    .where(eq(schema.projects.id, id))
    .returning();
  if (!deleted) throw new HttpError(404, 'Project not found');
  res.json({ ok: true, id });
});

// ── RESEARCH GROUP ───────────────────────────────────────────────────────────
router.post('/research-group', async (req, res) => {
  const db = requireDb();
  await initializeDatabaseOnce();
  const payload = researchGroupMemberSchema.parse(req.body);
  const [created] = await db
    .insert(schema.researchGroupMembers)
    .values({
      ...payload,
      status: payload.status ?? null,
      tenure: payload.tenure ?? null,
      startYear: payload.startYear ?? null,
      endYear: payload.endYear ?? null,
      researchArea: payload.researchArea ?? null,
      qualification: payload.qualification ?? null,
      thesisTitle: payload.thesisTitle ?? null,
      graduatingYear: payload.graduatingYear ?? null,
      currentJob: payload.currentJob ?? null,
      email: payload.email ?? null,
      imageUrl: payload.imageUrl ?? null,
    })
    .returning();
  res.status(201).json(created);
});

router.put('/research-group/:id', async (req, res) => {
  const db = requireDb();
  const id = parseIdParam(req.params.id);
  const payload = researchGroupMemberSchema.parse(req.body);
  const [updated] = await db
    .update(schema.researchGroupMembers)
    .set({
      ...payload,
      status: payload.status ?? null,
      tenure: payload.tenure ?? null,
      startYear: payload.startYear ?? null,
      endYear: payload.endYear ?? null,
      researchArea: payload.researchArea ?? null,
      qualification: payload.qualification ?? null,
      thesisTitle: payload.thesisTitle ?? null,
      graduatingYear: payload.graduatingYear ?? null,
      currentJob: payload.currentJob ?? null,
      email: payload.email ?? null,
      imageUrl: payload.imageUrl ?? null,
      updatedAt: new Date(),
    })
    .where(eq(schema.researchGroupMembers.id, id))
    .returning();
  if (!updated) throw new HttpError(404, 'Research group member not found');
  res.json(updated);
});

router.delete('/research-group/:id', async (req, res) => {
  const db = requireDb();
  const id = parseIdParam(req.params.id);
  const [deleted] = await db
    .delete(schema.researchGroupMembers)
    .where(eq(schema.researchGroupMembers.id, id))
    .returning();
  if (!deleted) throw new HttpError(404, 'Research group member not found');
  res.json({ ok: true, id });
});

// ── PUBLICATIONS ─────────────────────────────────────────────────────────────
router.post('/publications', async (req, res) => {
  const db = requireDb();
  await initializeDatabaseOnce();
  const payload = publicationSchema.parse(req.body);
  const cleanFullText = payload.fullText ? sanitizeCitationHtml(payload.fullText) : null;
  const [created] = await db
    .insert(schema.publications)
    .values({
      ...payload,
      authors: payload.authors ?? null,
      title: payload.title ?? null,
      venue: payload.venue ?? null,
      publisher: payload.publisher ?? null,
      institution: payload.institution ?? null,
      year: payload.year ?? null,
      date: payload.date ?? null,
      location: payload.location ?? null,
      pages: payload.pages ?? null,
      isbn: payload.isbn ?? null,
      doi: payload.doi ?? null,
      impactFactor: payload.impactFactor ?? null,
      note: payload.note ?? null,
      fullText: cleanFullText,
      imageUrl: payload.imageUrl ?? null,
    })
    .returning();
  res.status(201).json(created);
});

router.put('/publications/:id', async (req, res) => {
  const db = requireDb();
  const id = parseIdParam(req.params.id);
  const payload = publicationSchema.parse(req.body);
  const cleanFullText = payload.fullText ? sanitizeCitationHtml(payload.fullText) : null;
  const [updated] = await db
    .update(schema.publications)
    .set({
      ...payload,
      authors: payload.authors ?? null,
      title: payload.title ?? null,
      venue: payload.venue ?? null,
      publisher: payload.publisher ?? null,
      institution: payload.institution ?? null,
      year: payload.year ?? null,
      date: payload.date ?? null,
      location: payload.location ?? null,
      pages: payload.pages ?? null,
      isbn: payload.isbn ?? null,
      doi: payload.doi ?? null,
      impactFactor: payload.impactFactor ?? null,
      note: payload.note ?? null,
      fullText: cleanFullText,
      imageUrl: payload.imageUrl ?? null,
      updatedAt: new Date(),
    })
    .where(eq(schema.publications.id, id))
    .returning();
  if (!updated) throw new HttpError(404, 'Publication not found');
  res.json(updated);
});

router.delete('/publications/:id', async (req, res) => {
  const db = requireDb();
  const id = parseIdParam(req.params.id);
  const [deleted] = await db
    .delete(schema.publications)
    .where(eq(schema.publications.id, id))
    .returning();
  if (!deleted) throw new HttpError(404, 'Publication not found');
  res.json({ ok: true, id });
});

// ── PUBLICATION COVERS / SLIDER IMAGES ──────────────────────────────────────
router.post('/publication-covers', async (req, res) => {
  const db = requireDb();
  await initializeDatabaseOnce();
  const payload = publicationCoverSchema.parse(req.body);
  if (payload.publicationId) {
    const pub = await db
      .select({ id: schema.publications.id })
      .from(schema.publications)
      .where(eq(schema.publications.id, payload.publicationId))
      .limit(1);
    if (!pub[0]) throw new HttpError(400, 'Referenced publication does not exist');
  }
  const [created] = await db
    .insert(schema.publicationCovers)
    .values({
      ...payload,
      title: payload.title ?? null,
      publicationId: payload.publicationId ?? null,
    })
    .returning();
  res.status(201).json(created);
});

router.put('/publication-covers/:id', async (req, res) => {
  const db = requireDb();
  const id = parseIdParam(req.params.id);
  const payload = publicationCoverSchema.parse(req.body);
  if (payload.publicationId) {
    const pub = await db
      .select({ id: schema.publications.id })
      .from(schema.publications)
      .where(eq(schema.publications.id, payload.publicationId))
      .limit(1);
    if (!pub[0]) throw new HttpError(400, 'Referenced publication does not exist');
  }
  const [updated] = await db
    .update(schema.publicationCovers)
    .set({
      ...payload,
      title: payload.title ?? null,
      publicationId: payload.publicationId ?? null,
    })
    .where(eq(schema.publicationCovers.id, id))
    .returning();
  if (!updated) throw new HttpError(404, 'Publication cover not found');
  res.json(updated);
});

router.delete('/publication-covers/:id', async (req, res) => {
  const db = requireDb();
  const id = parseIdParam(req.params.id);
  const [deleted] = await db
    .delete(schema.publicationCovers)
    .where(eq(schema.publicationCovers.id, id))
    .returning();
  if (!deleted) throw new HttpError(404, 'Publication cover not found');
  res.json({ ok: true, id });
});

// ── AWARDS & PROFESSIONAL ACTIVITIES ─────────────────────────────────────────
router.post('/activities', async (req, res) => {
  const db = requireDb();
  await initializeDatabaseOnce();
  const payload = professionalActivitySchema.parse(req.body);
  const [created] = await db
    .insert(schema.professionalActivities)
    .values({
      ...payload,
      subtitle: payload.subtitle ?? null,
      date: payload.date ?? null,
    })
    .returning();
  res.status(201).json(created);
});

router.put('/activities/:id', async (req, res) => {
  const db = requireDb();
  const id = parseIdParam(req.params.id);
  const payload = professionalActivitySchema.parse(req.body);
  const [updated] = await db
    .update(schema.professionalActivities)
    .set({
      ...payload,
      subtitle: payload.subtitle ?? null,
      date: payload.date ?? null,
      updatedAt: new Date(),
    })
    .where(eq(schema.professionalActivities.id, id))
    .returning();
  if (!updated) throw new HttpError(404, 'Activity not found');
  res.json(updated);
});

router.delete('/activities/:id', async (req, res) => {
  const db = requireDb();
  const id = parseIdParam(req.params.id);
  const [deleted] = await db
    .delete(schema.professionalActivities)
    .where(eq(schema.professionalActivities.id, id))
    .returning();
  if (!deleted) throw new HttpError(404, 'Activity not found');
  res.json({ ok: true, id });
});

// ── TALKS & TRAINING PROGRAMS ────────────────────────────────────────────────
router.post('/talks', async (req, res) => {
  const db = requireDb();
  await initializeDatabaseOnce();
  const payload = talkActivitySchema.parse(req.body);
  const [created] = await db
    .insert(schema.talkActivities)
    .values({
      ...payload,
      context: payload.context ?? null,
      date: payload.date ?? null,
      role: payload.role ?? null,
    })
    .returning();
  res.status(201).json(created);
});

router.put('/talks/:id', async (req, res) => {
  const db = requireDb();
  const id = parseIdParam(req.params.id);
  const payload = talkActivitySchema.parse(req.body);
  const [updated] = await db
    .update(schema.talkActivities)
    .set({
      ...payload,
      context: payload.context ?? null,
      date: payload.date ?? null,
      role: payload.role ?? null,
      updatedAt: new Date(),
    })
    .where(eq(schema.talkActivities.id, id))
    .returning();
  if (!updated) throw new HttpError(404, 'Talk item not found');
  res.json(updated);
});

router.delete('/talks/:id', async (req, res) => {
  const db = requireDb();
  const id = parseIdParam(req.params.id);
  const [deleted] = await db
    .delete(schema.talkActivities)
    .where(eq(schema.talkActivities.id, id))
    .returning();
  if (!deleted) throw new HttpError(404, 'Talk item not found');
  res.json({ ok: true, id });
});

export default router;
