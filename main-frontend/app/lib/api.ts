import { cache } from 'react';
import {
  defaultPortfolioBundle,
  type ContactInfo,
  type HighlightStat,
  type PortfolioBundle,
  type ProfessionalActivity,
  type Project,
  type Publication,
  type PublicationCover,
  type ResearchArea,
  type ResearchGroupMember,
  type SiteProfile,
  type TalkActivity,
} from '@portfoliobharat/util';

function getBackendBaseUrl(): string {
  return (
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_BACKEND_URL ||
    'http://localhost:4000'
  ).replace(/\/$/, '');
}

async function fetchFromBackend<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}${path}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      console.warn(`[main-frontend] Backend returned ${res.status} for ${path}`);
      return fallback;
    }
    const data = await res.json();
    if (!data || typeof data !== 'object') {
      return fallback;
    }
    return data as T;
  } catch (err) {
    console.warn(
      `[main-frontend] Failed fetching ${path}, using fallback:`,
      err instanceof Error ? err.message : err
    );
    return fallback;
  }
}

export const getPortfolioBundle = cache(async (): Promise<PortfolioBundle> => {
  return fetchFromBackend('/api/portfolio', defaultPortfolioBundle);
});

export const getProfile = cache(async (): Promise<SiteProfile> => {
  return fetchFromBackend('/api/profile', defaultPortfolioBundle.profile);
});

export const getContactInfo = cache(async (): Promise<ContactInfo> => {
  return fetchFromBackend('/api/contact', defaultPortfolioBundle.contact);
});

export const getResearchAreas = cache(async (): Promise<ResearchArea[]> => {
  return fetchFromBackend('/api/research-areas', defaultPortfolioBundle.researchAreas);
});

export const getProjects = cache(async (): Promise<Project[]> => {
  return fetchFromBackend('/api/projects', defaultPortfolioBundle.projects);
});

export const getResearchGroup = cache(
  async (): Promise<{
    members: ResearchGroupMember[];
    highlights: HighlightStat[];
  }> => {
    return fetchFromBackend('/api/research-group', defaultPortfolioBundle.researchGroup);
  }
);

export const getPublicationsData = cache(
  async (): Promise<{
    items: Publication[];
    covers: PublicationCover[];
    highlights: HighlightStat[];
  }> => {
    return fetchFromBackend('/api/publications', defaultPortfolioBundle.publications);
  }
);

export const getProfessionalActivities = cache(
  async (): Promise<ProfessionalActivity[]> => {
    return fetchFromBackend('/api/activities', defaultPortfolioBundle.professionalActivities);
  }
);

export const getTalksAndTraining = cache(async (): Promise<TalkActivity[]> => {
  return fetchFromBackend('/api/talks', defaultPortfolioBundle.talksAndTraining);
});
