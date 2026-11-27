export interface FocusTag {
  label: string;
  color: string;
}

export interface SiteProfile {
  id: number;
  name: string;
  shortName: string;
  designation: string;
  department: string;
  institution: string;
  groupName: string;
  badges: string[];
  focusTags: FocusTag[];
  bio: string;
  profileImage: string;
  nptelCourseUrl: string;
  nptelCourseLabel: string;
  iitkgpLogoUrl: string;
  eurgLogoUrl: string;
  updatedAt?: string;
}

export interface ProfileLink {
  label: string;
  href: string;
}

export interface AcademicId {
  label: string;
  value: string;
}

export interface ContactInfo {
  id: number;
  heroName: string;
  heroSubtitle: string;
  position: string;
  school: string;
  address: string;
  phone: string;
  email: string;
  institution: string;
  officeFloor: string;
  region: string;
  mapEmbedUrl: string;
  profileLinks: ProfileLink[];
  academicIds: AcademicId[];
  updatedAt?: string;
}

export interface ResearchArea {
  id: number;
  title: string;
  description: string;
  tags: string[];
  imageUrl?: string | null;
  marqueeRow: number;
  sortOrder: number;
}

export interface Project {
  id: number;
  title: string;
  agency: string;
  years: string;
  description?: string | null;
  imageUrl?: string | null;
  status?: string | null;
  sortOrder: number;
}

export type ResearchGroupCategory =
  | 'DOCTORAL'
  | 'POSTDOC'
  | 'PREDOC'
  | 'ALUMNI_PG'
  | 'INTERN';

export interface ResearchGroupMember {
  id: number;
  category: ResearchGroupCategory;
  name: string;
  status?: string | null;
  tenure?: string | null;
  startYear?: string | null;
  endYear?: string | null;
  researchArea?: string | null;
  qualification?: string | null;
  thesisTitle?: string | null;
  graduatingYear?: string | null;
  currentJob?: string | null;
  email?: string | null;
  imageUrl?: string | null;
  sortOrder: number;
}

export type PublicationCategory =
  | 'PEER_REVIEWED'
  | 'CONFERENCE'
  | 'BOOK'
  | 'EDITED_BOOK'
  | 'BOOK_CHAPTER'
  | 'TECHNICAL_REPORT';

export interface Publication {
  id: number;
  category: PublicationCategory;
  authors?: string | null;
  title?: string | null;
  venue?: string | null;
  publisher?: string | null;
  institution?: string | null;
  year?: number | null;
  date?: string | null;
  location?: string | null;
  pages?: string | null;
  isbn?: string | null;
  doi?: string | null;
  impactFactor?: string | null;
  note?: string | null;
  fullText?: string | null;
  imageUrl?: string | null;
  sortOrder: number;
}

export interface PublicationCover {
  id: number;
  title?: string | null;
  imageUrl: string;
  publicationId?: number | null;
  sortOrder: number;
}

export interface HighlightStat {
  value: string;
  label: string;
}

export type ActivityCategory = 'AWARD' | 'MEMBERSHIP' | 'COURSE' | 'EDITORIAL';

export interface ProfessionalActivity {
  id: number;
  category: ActivityCategory;
  title: string;
  subtitle?: string | null;
  date?: string | null;
  sortOrder: number;
}

export type TalkCategory =
  | 'CONFERENCE_ROLE'
  | 'INVITED_LECTURE'
  | 'COURSE_CONDUCTED'
  | 'HANDS_ON_WORKSHOP'
  | 'POPULAR_TALK'
  | 'POPULAR_ARTICLE'
  | 'ORGANIZED_CONFERENCE';

export interface TalkActivity {
  id: number;
  category: TalkCategory;
  title: string;
  context?: string | null;
  date?: string | null;
  role?: string | null;
  sortOrder: number;
}

export interface PortfolioBundle {
  profile: SiteProfile;
  contact: ContactInfo;
  researchAreas: ResearchArea[];
  projects: Project[];
  researchGroup: {
    members: ResearchGroupMember[];
    highlights: HighlightStat[];
  };
  publications: {
    items: Publication[];
    covers: PublicationCover[];
    highlights: HighlightStat[];
  };
  professionalActivities: ProfessionalActivity[];
  talksAndTraining: TalkActivity[];
}
