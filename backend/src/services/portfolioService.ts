import { asc } from 'drizzle-orm';
import {
  defaultPortfolioBundle,
  type HighlightStat,
  type PortfolioBundle,
  type Publication,
  type ResearchGroupMember,
} from '@portfoliobharat/util';
import { getDb, schema } from '../db';
import { initializeDatabaseOnce } from '../db/ensureTables';

let cachedBundle: PortfolioBundle | null = null;
let cachedAt = 0;
let cacheEpoch = 0;
let inflightLoad: Promise<{ data: PortfolioBundle; source: 'postgres' | 'fallback' }> | null = null;
const CACHE_TTL_MS = 60_000;

export function invalidatePortfolioCache(): void {
  cacheEpoch += 1;
  cachedBundle = null;
  cachedAt = 0;
  inflightLoad = null;
}

function computeResearchGroupHighlights(
  members: ResearchGroupMember[]
): HighlightStat[] {
  const doctoral = members.filter((m) => m.category === 'DOCTORAL');
  const awarded = doctoral.filter((m) => m.status === 'Awarded');
  const postdocs = members.filter((m) => m.category === 'POSTDOC');
  const alumni = members.filter((m) => m.category === 'ALUMNI_PG');

  return [
    { value: String(doctoral.length).padStart(2, '0'), label: 'Doctoral Students' },
    { value: String(awarded.length).padStart(2, '0'), label: 'Awarded PhDs' },
    { value: String(postdocs.length).padStart(2, '0'), label: 'Postdoctoral Fellow' },
    { value: String(alumni.length).padStart(2, '0'), label: 'Alumni (Post Graduates)' },
  ];
}

function computePublicationHighlights(items: Publication[]): HighlightStat[] {
  const count = (cat: Publication['category']) =>
    String(items.filter((i) => i.category === cat).length).padStart(2, '0');

  return [
    { value: count('PEER_REVIEWED'), label: 'Peer-Reviewed Papers' },
    { value: count('CONFERENCE'), label: 'Conference Proceedings' },
    { value: count('BOOK'), label: 'Authored Books' },
    { value: count('BOOK_CHAPTER'), label: 'Book Chapters' },
    { value: count('TECHNICAL_REPORT'), label: 'Technical Reports' },
  ];
}

async function loadPortfolioFromDb(requestEpoch: number): Promise<{
  data: PortfolioBundle;
  source: 'postgres' | 'fallback';
}> {
  const db = getDb();
  if (!db) {
    return { data: defaultPortfolioBundle, source: 'fallback' };
  }

  try {
    await initializeDatabaseOnce();

    const [
      profiles,
      contacts,
      areas,
      projectRows,
      memberRows,
      pubRows,
      coverRows,
      activityRows,
      talkRows,
    ] = await Promise.all([
      db.select().from(schema.siteProfile).limit(1),
      db.select().from(schema.contactInfo).limit(1),
      db
        .select()
        .from(schema.researchAreas)
        .orderBy(asc(schema.researchAreas.sortOrder), asc(schema.researchAreas.id)),
      db
        .select()
        .from(schema.projects)
        .orderBy(asc(schema.projects.sortOrder), asc(schema.projects.id)),
      db
        .select()
        .from(schema.researchGroupMembers)
        .orderBy(
          asc(schema.researchGroupMembers.sortOrder),
          asc(schema.researchGroupMembers.id)
        ),
      db
        .select()
        .from(schema.publications)
        .orderBy(asc(schema.publications.sortOrder), asc(schema.publications.id)),
      db
        .select()
        .from(schema.publicationCovers)
        .orderBy(asc(schema.publicationCovers.sortOrder), asc(schema.publicationCovers.id)),
      db
        .select()
        .from(schema.professionalActivities)
        .orderBy(
          asc(schema.professionalActivities.sortOrder),
          asc(schema.professionalActivities.id)
        ),
      db
        .select()
        .from(schema.talkActivities)
        .orderBy(asc(schema.talkActivities.sortOrder), asc(schema.talkActivities.id)),
    ]);

    if (!profiles[0] || !contacts[0]) {
      return { data: defaultPortfolioBundle, source: 'fallback' };
    }

    const mappedMembers = memberRows as ResearchGroupMember[];
    const mappedPubs = pubRows as Publication[];

    const bundle: PortfolioBundle = {
      profile: {
        ...profiles[0],
        updatedAt: profiles[0].updatedAt?.toISOString(),
      },
      contact: {
        ...contacts[0],
        updatedAt: contacts[0].updatedAt?.toISOString(),
      },
      researchAreas: areas,
      projects: projectRows,
      researchGroup: {
        members: mappedMembers,
        highlights: computeResearchGroupHighlights(mappedMembers),
      },
      publications: {
        items: mappedPubs,
        covers: coverRows,
        highlights: computePublicationHighlights(mappedPubs),
      },
      professionalActivities:
        activityRows as PortfolioBundle['professionalActivities'],
      talksAndTraining: talkRows as PortfolioBundle['talksAndTraining'],
    };

    if (requestEpoch === cacheEpoch) {
      cachedBundle = bundle;
      cachedAt = Date.now();
    }
    return { data: bundle, source: 'postgres' };
  } catch (err) {
    console.error('[portfolioService] DB query failed, using fallback:', err);
    return { data: defaultPortfolioBundle, source: 'fallback' };
  }
}

export async function getPortfolioBundle(): Promise<{
  data: PortfolioBundle;
  source: 'postgres' | 'fallback';
}> {
  if (cachedBundle && Date.now() - cachedAt < CACHE_TTL_MS) {
    return { data: cachedBundle, source: 'postgres' };
  }
  if (!inflightLoad) {
    const requestEpoch = cacheEpoch;
    inflightLoad = loadPortfolioFromDb(requestEpoch).finally(() => {
      if (requestEpoch === cacheEpoch) {
        inflightLoad = null;
      }
    });
  }
  return inflightLoad;
}
