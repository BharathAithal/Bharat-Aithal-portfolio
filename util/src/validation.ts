import { z } from 'zod';
import { isSafeHttpOrRelativeUrl, isSafeHttpUrl } from './helpers';

const PG_INT_MAX = 2_147_483_647;
const PG_INT_MIN = -2_147_483_648;

const nullableText = (maxLen = 4000) =>
  z
    .string()
    .trim()
    .max(maxLen)
    .nullable()
    .optional()
    .transform((v) => (v === '' ? null : (v ?? null)));

const sortOrderField = z
  .number()
  .int()
  .min(PG_INT_MIN)
  .max(PG_INT_MAX)
  .default(0);

const safeImageUrlField = z
  .string()
  .trim()
  .min(1, 'Image URL is required')
  .max(2048)
  .refine(isSafeHttpOrRelativeUrl, 'Invalid image URL');

export const ALLOWED_FOCUS_TAG_COLORS = [
  'sky',
  'blue',
  'cyan',
  'violet',
  'amber',
  'rose',
  'emerald',
] as const;

export const loginSchema = z.object({
  email: z.string().trim().min(3, 'Email is required').max(255),
  password: z.string().min(1, 'Password is required').max(255),
});

export const seedRequestSchema = z.object({
  force: z.boolean().optional().default(false),
});

export const requestOtpSchema = z.object({
  email: z.string().trim().min(3, 'Email is required').max(255),
});

export const verifyOtpSchema = z.object({
  email: z.string().trim().min(3, 'Email is required').max(255),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'OTP must be a 6-digit code'),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(1).max(300),
  shortName: z.string().trim().min(1).max(150),
  designation: z.string().trim().min(1).max(300),
  department: z.string().trim().min(1).max(500),
  institution: z.string().trim().min(1).max(300),
  groupName: z.string().trim().min(1).max(400),
  badges: z
    .array(z.string().trim().max(120))
    .transform((items) => items.filter(Boolean)),
  focusTags: z.array(
    z.object({
      label: z.string().trim().min(1).max(160),
      color: z.enum(ALLOWED_FOCUS_TAG_COLORS),
    })
  ),
  bio: z.string().trim().min(1).max(5000),
  profileImage: safeImageUrlField,
  nptelCourseUrl: z
    .string()
    .trim()
    .min(1)
    .max(2048)
    .refine(
      (v) => v === '#' || isSafeHttpOrRelativeUrl(v),
      'Course URL must be a valid http(s) or relative path'
    ),
  nptelCourseLabel: z.string().trim().min(1).max(200),
  iitkgpLogoUrl: safeImageUrlField,
  eurgLogoUrl: safeImageUrlField,
});

export const contactUpdateSchema = z.object({
  heroName: z.string().trim().min(1).max(300),
  heroSubtitle: z.string().trim().min(1).max(500),
  position: z.string().trim().min(1).max(300),
  school: z.string().trim().min(1).max(400),
  address: z.string().trim().min(1).max(1000),
  phone: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  institution: z.string().trim().min(1).max(400),
  officeFloor: z.string().trim().min(1).max(300),
  region: z.string().trim().min(1).max(300),
  mapEmbedUrl: z
    .string()
    .trim()
    .min(1)
    .max(4096)
    .refine(isSafeHttpUrl, 'Map embed URL must be a valid http(s) URL'),
  profileLinks: z.array(
    z.object({
      label: z.string().trim().min(1).max(150),
      href: z
        .string()
        .trim()
        .min(1)
        .max(2048)
        .refine(isSafeHttpUrl, 'Profile link URL must be a valid http(s) URL'),
    })
  ),
  academicIds: z.array(
    z.object({
      label: z.string().trim().min(1).max(150),
      value: z.string().trim().min(1).max(200),
    })
  ),
});

export const researchAreaSchema = z.object({
  title: z.string().trim().min(1).max(300),
  description: z.string().trim().min(1).max(4000),
  tags: z
    .array(z.string().trim().max(120))
    .default([])
    .transform((items) => items.filter(Boolean)),
  imageUrl: nullableText(2048).refine(
    (v) => v === null || isSafeHttpOrRelativeUrl(v),
    'Invalid image URL'
  ),
  marqueeRow: z.number().int().min(1).max(2).default(1),
  sortOrder: sortOrderField,
});

export const projectSchema = z.object({
  title: z.string().trim().min(1).max(600),
  agency: z.string().trim().min(1).max(400),
  years: z.string().trim().max(100).default(''),
  description: nullableText(4000),
  imageUrl: nullableText(2048).refine(
    (v) => v === null || isSafeHttpOrRelativeUrl(v),
    'Invalid image URL'
  ),
  status: nullableText(120),
  sortOrder: sortOrderField,
});

export const researchGroupMemberSchema = z.object({
  category: z.enum(['DOCTORAL', 'POSTDOC', 'PREDOC', 'ALUMNI_PG', 'INTERN']),
  name: z.string().trim().min(1).max(300),
  status: nullableText(120),
  tenure: nullableText(200),
  startYear: nullableText(50),
  endYear: nullableText(50),
  researchArea: nullableText(500),
  qualification: nullableText(400),
  thesisTitle: nullableText(800),
  graduatingYear: nullableText(50),
  currentJob: nullableText(500),
  email: nullableText(255).refine(
    (v) => v === null || z.string().email().safeParse(v).success,
    'Invalid email address'
  ),
  imageUrl: nullableText(2048).refine(
    (v) => v === null || isSafeHttpOrRelativeUrl(v),
    'Invalid image URL'
  ),
  sortOrder: sortOrderField,
});

export const publicationSchema = z
  .object({
    category: z.enum([
      'PEER_REVIEWED',
      'CONFERENCE',
      'BOOK',
      'EDITED_BOOK',
      'BOOK_CHAPTER',
      'TECHNICAL_REPORT',
    ]),
    authors: nullableText(2000),
    title: nullableText(1000),
    venue: nullableText(1000),
    publisher: nullableText(500),
    institution: nullableText(500),
    year: z.number().int().min(0).max(9999).nullable().optional(),
    date: nullableText(120),
    location: nullableText(300),
    pages: nullableText(100),
    isbn: nullableText(120),
    doi: nullableText(1000),
    impactFactor: nullableText(120),
    note: nullableText(1000),
    fullText: nullableText(10000),
    imageUrl: nullableText(2048).refine(
      (v) => v === null || isSafeHttpOrRelativeUrl(v),
      'Invalid image URL'
    ),
    sortOrder: sortOrderField,
  })
  .refine(
    (val) => Boolean(val.title || val.fullText || val.venue || val.authors || val.doi || val.isbn),
    { message: 'Please provide at least a title or formatted citation.' }
  );

export const publicationCoverSchema = z.object({
  title: nullableText(300),
  imageUrl: safeImageUrlField,
  publicationId: z.number().int().positive().max(PG_INT_MAX).nullable().optional(),
  sortOrder: sortOrderField,
});

export const professionalActivitySchema = z.object({
  category: z.enum(['AWARD', 'MEMBERSHIP', 'COURSE', 'EDITORIAL']),
  title: z.string().trim().min(1).max(800),
  subtitle: nullableText(500),
  date: nullableText(120),
  sortOrder: sortOrderField,
});

export const talkActivitySchema = z.object({
  category: z.enum([
    'CONFERENCE_ROLE',
    'INVITED_LECTURE',
    'COURSE_CONDUCTED',
    'HANDS_ON_WORKSHOP',
    'POPULAR_TALK',
    'POPULAR_ARTICLE',
    'ORGANIZED_CONFERENCE',
  ]),
  title: z.string().trim().min(1).max(1500),
  context: nullableText(1500),
  date: nullableText(120),
  role: nullableText(200),
  sortOrder: sortOrderField,
});
