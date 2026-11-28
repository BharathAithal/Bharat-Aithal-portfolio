import {
  pgTable,
  serial,
  text,
  integer,
  jsonb,
  timestamp,
} from 'drizzle-orm/pg-core';
import type { AcademicId, FocusTag, ProfileLink } from '@portfoliobharat/util';

export const adminOtps = pgTable('admin_otps', {
  id: serial('id').primaryKey(),
  email: text('email').notNull(),
  otpHash: text('otp_hash').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  attempts: integer('attempts').notNull().default(0),
  usedAt: timestamp('used_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const siteProfile = pgTable('site_profile', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  shortName: text('short_name').notNull(),
  designation: text('designation').notNull(),
  department: text('department').notNull(),
  institution: text('institution').notNull(),
  groupName: text('group_name').notNull(),
  badges: jsonb('badges').$type<string[]>().notNull(),
  focusTags: jsonb('focus_tags').$type<FocusTag[]>().notNull(),
  bio: text('bio').notNull(),
  profileImage: text('profile_image').notNull(),
  nptelCourseUrl: text('nptel_course_url').notNull(),
  nptelCourseLabel: text('nptel_course_label').notNull(),
  iitkgpLogoUrl: text('iitkgp_logo_url').notNull(),
  eurgLogoUrl: text('eurg_logo_url').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const contactInfo = pgTable('contact_info', {
  id: serial('id').primaryKey(),
  heroName: text('hero_name').notNull(),
  heroSubtitle: text('hero_subtitle').notNull(),
  position: text('position').notNull(),
  school: text('school').notNull(),
  address: text('address').notNull(),
  phone: text('phone').notNull(),
  email: text('email').notNull(),
  institution: text('institution').notNull(),
  officeFloor: text('office_floor').notNull(),
  region: text('region').notNull(),
  mapEmbedUrl: text('map_embed_url').notNull(),
  profileLinks: jsonb('profile_links').$type<ProfileLink[]>().notNull(),
  academicIds: jsonb('academic_ids').$type<AcademicId[]>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const researchAreas = pgTable('research_areas', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  tags: jsonb('tags').$type<string[]>().notNull(),
  imageUrl: text('image_url'),
  marqueeRow: integer('marquee_row').notNull().default(1),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  agency: text('agency').notNull(),
  years: text('years').notNull().default(''),
  description: text('description'),
  imageUrl: text('image_url'),
  status: text('status'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const researchGroupMembers = pgTable('research_group_members', {
  id: serial('id').primaryKey(),
  category: text('category').notNull(), // DOCTORAL | POSTDOC | PREDOC | ALUMNI_PG | INTERN
  name: text('name').notNull(),
  status: text('status'),
  tenure: text('tenure'),
  startYear: text('start_year'),
  endYear: text('end_year'),
  researchArea: text('research_area'),
  qualification: text('qualification'),
  thesisTitle: text('thesis_title'),
  graduatingYear: text('graduating_year'),
  currentJob: text('current_job'),
  email: text('email'),
  imageUrl: text('image_url'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const publications = pgTable('publications', {
  id: serial('id').primaryKey(),
  category: text('category').notNull(), // PEER_REVIEWED | CONFERENCE | BOOK | EDITED_BOOK | BOOK_CHAPTER | TECHNICAL_REPORT
  authors: text('authors'),
  title: text('title'),
  venue: text('venue'),
  publisher: text('publisher'),
  institution: text('institution'),
  year: integer('year'),
  date: text('date'),
  location: text('location'),
  pages: text('pages'),
  isbn: text('isbn'),
  doi: text('doi'),
  impactFactor: text('impact_factor'),
  note: text('note'),
  fullText: text('full_text'),
  imageUrl: text('image_url'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const publicationCovers = pgTable('publication_covers', {
  id: serial('id').primaryKey(),
  title: text('title'),
  imageUrl: text('image_url').notNull(),
  publicationId: integer('publication_id'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const professionalActivities = pgTable('professional_activities', {
  id: serial('id').primaryKey(),
  category: text('category').notNull(), // AWARD | MEMBERSHIP | COURSE | EDITORIAL
  title: text('title').notNull(),
  subtitle: text('subtitle'),
  date: text('date'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const talkActivities = pgTable('talk_activities', {
  id: serial('id').primaryKey(),
  category: text('category').notNull(), // CONFERENCE_ROLE | INVITED_LECTURE | COURSE_CONDUCTED | HANDS_ON_WORKSHOP | POPULAR_TALK | POPULAR_ARTICLE | ORGANIZED_CONFERENCE
  title: text('title').notNull(),
  context: text('context'),
  date: text('date'),
  role: text('role'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const mediaAssets = pgTable('media_assets', {
  id: serial('id').primaryKey(),
  filename: text('filename').notNull(),
  mimeType: text('mime_type').notNull(),
  folder: text('folder').notNull().default('general'),
  sizeBytes: integer('size_bytes').notNull(),
  dataBase64: text('data_base64').notNull().default(''),
  externalUrl: text('external_url'),
  publicId: text('public_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
