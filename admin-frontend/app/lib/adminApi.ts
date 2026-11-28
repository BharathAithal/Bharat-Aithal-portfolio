import type {
  ContactInfo,
  PortfolioBundle,
  ProfessionalActivity,
  Project,
  Publication,
  PublicationCover,
  ResearchArea,
  ResearchGroupMember,
  SiteProfile,
  TalkActivity,
} from '@portfoliobharat/util';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    cache: 'no-store',
    ...options,
    credentials: 'include',
    headers: {
      ...(options?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(options?.headers || {}),
    },
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await res.json().catch(() => null)
    : null;

  if (!res.ok) {
    if (
      res.status === 401 &&
      typeof window !== 'undefined' &&
      !url.startsWith('/api/auth/')
    ) {
      window.dispatchEvent(new CustomEvent('admin:unauthorized'));
    }

    const details = Array.isArray(data?.details)
      ? (data.details as Array<{ path?: string; message?: string }>)
          .map((d) => (d.path ? `${d.path}: ${d.message || ''}` : d.message || ''))
          .filter(Boolean)
          .join(' • ')
      : '';

    const message = details
      ? `${data?.error || 'Validation failed'}: ${details}`
      : data?.error || `Request failed (${res.status})`;
    throw new ApiError(res.status, message);
  }

  if (data === null) {
    throw new ApiError(res.status, `Unexpected non-JSON response (${res.status})`);
  }

  return data as T;
}

export const adminApi = {
  getAuthConfig: () =>
    apiFetch<{
      authMode: string;
      dbConfigured: boolean;
      allowedEmailHint: string;
    }>('/api/auth/config'),

  login: (email: string, password: string) =>
    apiFetch<{
      ok: boolean;
      token: string;
      admin: { email: string; role: string };
    }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getMe: () =>
    apiFetch<{ authenticated: boolean; admin: { email: string; role: string } }>(
      '/api/auth/me'
    ),

  logout: () => apiFetch<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  getHealth: () =>
    apiFetch<{
      ok: boolean;
      dbConfigured: boolean;
      smtpConfigured: boolean;
    }>('/api/health'),

  getPortfolio: () => apiFetch<PortfolioBundle>('/api/portfolio'),

  seedDatabase: (force = false) =>
    apiFetch<{ ok: boolean; seeded: boolean; counts: Record<string, number> }>(
      '/api/admin/seed',
      {
        method: 'POST',
        body: JSON.stringify({ force }),
      }
    ),

  uploadImage: async (file: File, folder = 'general') => {
    const form = new FormData();
    form.append('folder', folder);
    form.append('file', file);
    return apiFetch<{
      id: number;
      url: string;
      filename: string;
      mimeType: string;
      sizeBytes: number;
    }>('/api/media/upload', {
      method: 'POST',
      body: form,
    });
  },

  updateProfile: (payload: Omit<SiteProfile, 'id' | 'updatedAt'>) =>
    apiFetch<SiteProfile>('/api/admin/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  updateContact: (payload: Omit<ContactInfo, 'id' | 'updatedAt'>) =>
    apiFetch<ContactInfo>('/api/admin/contact', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  createResearchArea: (payload: Omit<ResearchArea, 'id'>) =>
    apiFetch<ResearchArea>('/api/admin/research-areas', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateResearchArea: (id: number, payload: Omit<ResearchArea, 'id'>) =>
    apiFetch<ResearchArea>(`/api/admin/research-areas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteResearchArea: (id: number) =>
    apiFetch<{ ok: boolean }>(`/api/admin/research-areas/${id}`, {
      method: 'DELETE',
    }),

  createProject: (payload: Omit<Project, 'id'>) =>
    apiFetch<Project>('/api/admin/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateProject: (id: number, payload: Omit<Project, 'id'>) =>
    apiFetch<Project>(`/api/admin/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteProject: (id: number) =>
    apiFetch<{ ok: boolean }>(`/api/admin/projects/${id}`, {
      method: 'DELETE',
    }),

  createMember: (payload: Omit<ResearchGroupMember, 'id'>) =>
    apiFetch<ResearchGroupMember>('/api/admin/research-group', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateMember: (id: number, payload: Omit<ResearchGroupMember, 'id'>) =>
    apiFetch<ResearchGroupMember>(`/api/admin/research-group/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteMember: (id: number) =>
    apiFetch<{ ok: boolean }>(`/api/admin/research-group/${id}`, {
      method: 'DELETE',
    }),

  createPublication: (payload: Omit<Publication, 'id'>) =>
    apiFetch<Publication>('/api/admin/publications', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updatePublication: (id: number, payload: Omit<Publication, 'id'>) =>
    apiFetch<Publication>(`/api/admin/publications/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deletePublication: (id: number) =>
    apiFetch<{ ok: boolean }>(`/api/admin/publications/${id}`, {
      method: 'DELETE',
    }),

  createPublicationCover: (payload: Omit<PublicationCover, 'id'>) =>
    apiFetch<PublicationCover>('/api/admin/publication-covers', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updatePublicationCover: (id: number, payload: Omit<PublicationCover, 'id'>) =>
    apiFetch<PublicationCover>(`/api/admin/publication-covers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deletePublicationCover: (id: number) =>
    apiFetch<{ ok: boolean }>(`/api/admin/publication-covers/${id}`, {
      method: 'DELETE',
    }),

  createActivity: (payload: Omit<ProfessionalActivity, 'id'>) =>
    apiFetch<ProfessionalActivity>('/api/admin/activities', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateActivity: (id: number, payload: Omit<ProfessionalActivity, 'id'>) =>
    apiFetch<ProfessionalActivity>(`/api/admin/activities/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteActivity: (id: number) =>
    apiFetch<{ ok: boolean }>(`/api/admin/activities/${id}`, {
      method: 'DELETE',
    }),

  createTalk: (payload: Omit<TalkActivity, 'id'>) =>
    apiFetch<TalkActivity>('/api/admin/talks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateTalk: (id: number, payload: Omit<TalkActivity, 'id'>) =>
    apiFetch<TalkActivity>(`/api/admin/talks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteTalk: (id: number) =>
    apiFetch<{ ok: boolean }>(`/api/admin/talks/${id}`, {
      method: 'DELETE',
    }),
};
