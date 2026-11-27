import { sql } from 'drizzle-orm';
import { getPool, getDb } from './index';
import * as schema from './schema';
import { defaultPortfolioBundle } from '@portfoliobharat/util';
import { invalidatePortfolioCache } from '../services/portfolioService';

let initialized = false;
let initPromise: Promise<void> | null = null;

export async function ensureTables(): Promise<void> {
  const pool = getPool();
  if (!pool) return;

  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin_otps (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL,
      otp_hash TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      used_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS site_profile (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      designation TEXT NOT NULL,
      department TEXT NOT NULL,
      institution TEXT NOT NULL,
      group_name TEXT NOT NULL,
      badges JSONB NOT NULL,
      focus_tags JSONB NOT NULL,
      bio TEXT NOT NULL,
      profile_image TEXT NOT NULL,
      nptel_course_url TEXT NOT NULL,
      nptel_course_label TEXT NOT NULL,
      iitkgp_logo_url TEXT NOT NULL,
      eurg_logo_url TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS contact_info (
      id SERIAL PRIMARY KEY,
      hero_name TEXT NOT NULL,
      hero_subtitle TEXT NOT NULL,
      position TEXT NOT NULL,
      school TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      institution TEXT NOT NULL,
      office_floor TEXT NOT NULL,
      region TEXT NOT NULL,
      map_embed_url TEXT NOT NULL,
      profile_links JSONB NOT NULL,
      academic_ids JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS research_areas (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      tags JSONB NOT NULL,
      image_url TEXT,
      marquee_row INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS projects (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      agency TEXT NOT NULL,
      years TEXT NOT NULL DEFAULT '',
      description TEXT,
      image_url TEXT,
      status TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS research_group_members (
      id SERIAL PRIMARY KEY,
      category TEXT NOT NULL,
      name TEXT NOT NULL,
      status TEXT,
      tenure TEXT,
      start_year TEXT,
      end_year TEXT,
      research_area TEXT,
      qualification TEXT,
      thesis_title TEXT,
      graduating_year TEXT,
      current_job TEXT,
      email TEXT,
      image_url TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS publications (
      id SERIAL PRIMARY KEY,
      category TEXT NOT NULL,
      authors TEXT,
      title TEXT,
      venue TEXT,
      publisher TEXT,
      institution TEXT,
      year INTEGER,
      date TEXT,
      location TEXT,
      pages TEXT,
      isbn TEXT,
      doi TEXT,
      impact_factor TEXT,
      note TEXT,
      full_text TEXT,
      image_url TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS publication_covers (
      id SERIAL PRIMARY KEY,
      title TEXT,
      image_url TEXT NOT NULL,
      publication_id INTEGER,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS professional_activities (
      id SERIAL PRIMARY KEY,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT,
      date TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS talk_activities (
      id SERIAL PRIMARY KEY,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      context TEXT,
      date TEXT,
      role TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS media_assets (
      id SERIAL PRIMARY KEY,
      filename TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      folder TEXT NOT NULL DEFAULT 'general',
      size_bytes INTEGER NOT NULL,
      data_base64 TEXT NOT NULL DEFAULT '',
      external_url TEXT,
      public_id TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    ALTER TABLE media_assets ADD COLUMN IF NOT EXISTS external_url TEXT;
    ALTER TABLE media_assets ADD COLUMN IF NOT EXISTS public_id TEXT;
  `);
}

export async function seedPortfolioData(force = false): Promise<{ seeded: boolean; counts: Record<string, number> }> {
  const db = getDb();
  if (!db) {
    throw new Error('DATABASE_URL is not configured');
  }

  await ensureTables();

  const existingProfile = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(schema.siteProfile);

  if (!force && (existingProfile[0]?.count ?? 0) > 0) {
    return { seeded: false, counts: {} };
  }

  const data = defaultPortfolioBundle;

  await db.transaction(async (tx) => {
    if (force) {
      await tx.delete(schema.publicationCovers);
      await tx.delete(schema.publications);
      await tx.delete(schema.researchGroupMembers);
      await tx.delete(schema.projects);
      await tx.delete(schema.researchAreas);
      await tx.delete(schema.professionalActivities);
      await tx.delete(schema.talkActivities);
      await tx.delete(schema.contactInfo);
      await tx.delete(schema.siteProfile);
    }

    await tx.insert(schema.siteProfile).values({
      name: data.profile.name,
      shortName: data.profile.shortName,
      designation: data.profile.designation,
      department: data.profile.department,
      institution: data.profile.institution,
      groupName: data.profile.groupName,
      badges: data.profile.badges,
      focusTags: data.profile.focusTags,
      bio: data.profile.bio,
      profileImage: data.profile.profileImage,
      nptelCourseUrl: data.profile.nptelCourseUrl,
      nptelCourseLabel: data.profile.nptelCourseLabel,
      iitkgpLogoUrl: data.profile.iitkgpLogoUrl,
      eurgLogoUrl: data.profile.eurgLogoUrl,
    });

    await tx.insert(schema.contactInfo).values({
      heroName: data.contact.heroName,
      heroSubtitle: data.contact.heroSubtitle,
      position: data.contact.position,
      school: data.contact.school,
      address: data.contact.address,
      phone: data.contact.phone,
      email: data.contact.email,
      institution: data.contact.institution,
      officeFloor: data.contact.officeFloor,
      region: data.contact.region,
      mapEmbedUrl: data.contact.mapEmbedUrl,
      profileLinks: data.contact.profileLinks,
      academicIds: data.contact.academicIds,
    });

    if (data.researchAreas.length > 0) {
      await tx.insert(schema.researchAreas).values(
        data.researchAreas.map((r) => ({
          title: r.title,
          description: r.description,
          tags: r.tags,
          imageUrl: r.imageUrl ?? null,
          marqueeRow: r.marqueeRow,
          sortOrder: r.sortOrder,
        }))
      );
    }

    if (data.projects.length > 0) {
      await tx.insert(schema.projects).values(
        data.projects.map((p) => ({
          title: p.title,
          agency: p.agency,
          years: p.years,
          description: p.description ?? null,
          imageUrl: p.imageUrl ?? null,
          status: p.status ?? null,
          sortOrder: p.sortOrder,
        }))
      );
    }

    if (data.researchGroup.members.length > 0) {
      await tx.insert(schema.researchGroupMembers).values(
        data.researchGroup.members.map((m) => ({
          category: m.category,
          name: m.name,
          status: m.status ?? null,
          tenure: m.tenure ?? null,
          startYear: m.startYear ?? null,
          endYear: m.endYear ?? null,
          researchArea: m.researchArea ?? null,
          qualification: m.qualification ?? null,
          thesisTitle: m.thesisTitle ?? null,
          graduatingYear: m.graduatingYear ?? null,
          currentJob: m.currentJob ?? null,
          email: m.email ?? null,
          imageUrl: m.imageUrl ?? null,
          sortOrder: m.sortOrder,
        }))
      );
    }

    if (data.publications.items.length > 0) {
      await tx.insert(schema.publications).values(
        data.publications.items.map((pub) => ({
          category: pub.category,
          authors: pub.authors ?? null,
          title: pub.title ?? null,
          venue: pub.venue ?? null,
          publisher: pub.publisher ?? null,
          institution: pub.institution ?? null,
          year: pub.year ?? null,
          date: pub.date ?? null,
          location: pub.location ?? null,
          pages: pub.pages ?? null,
          isbn: pub.isbn ?? null,
          doi: pub.doi ?? null,
          impactFactor: pub.impactFactor ?? null,
          note: pub.note ?? null,
          fullText: pub.fullText ?? null,
          imageUrl: pub.imageUrl ?? null,
          sortOrder: pub.sortOrder,
        }))
      );
    }

    if (data.publications.covers.length > 0) {
      await tx.insert(schema.publicationCovers).values(
        data.publications.covers.map((c) => ({
          title: c.title ?? null,
          imageUrl: c.imageUrl,
          publicationId: c.publicationId ?? null,
          sortOrder: c.sortOrder,
        }))
      );
    }

    if (data.professionalActivities.length > 0) {
      await tx.insert(schema.professionalActivities).values(
        data.professionalActivities.map((a) => ({
          category: a.category,
          title: a.title,
          subtitle: a.subtitle ?? null,
          date: a.date ?? null,
          sortOrder: a.sortOrder,
        }))
      );
    }

    if (data.talksAndTraining.length > 0) {
      await tx.insert(schema.talkActivities).values(
        data.talksAndTraining.map((t) => ({
          category: t.category,
          title: t.title,
          context: t.context ?? null,
          date: t.date ?? null,
          role: t.role ?? null,
          sortOrder: t.sortOrder,
        }))
      );
    }
  });

  invalidatePortfolioCache();

  return {
    seeded: true,
    counts: {
      researchAreas: data.researchAreas.length,
      projects: data.projects.length,
      researchGroupMembers: data.researchGroup.members.length,
      publications: data.publications.items.length,
      publicationCovers: data.publications.covers.length,
      professionalActivities: data.professionalActivities.length,
      talkActivities: data.talksAndTraining.length,
    },
  };
}

export async function initializeDatabaseOnce(): Promise<void> {
  if (initialized) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      if (!getDb()) return;
      await ensureTables();
      const result = await seedPortfolioData(false);
      if (result.seeded) {
        console.log('[db] Auto-seeded Neon PostgreSQL with initial portfolio data:', result.counts);
      }
      initialized = true;
    } catch (err) {
      console.error('[db] Initialization warning:', err instanceof Error ? err.message : err);
    } finally {
      initPromise = null;
    }
  })();

  return initPromise;
}
