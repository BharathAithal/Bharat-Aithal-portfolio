# Prof. Bharath Haridas Aithal — Portfolio & Admin Monorepo

Monorepo architecture powering the **Energy and Urban Research Group (EURG) — IIT Kharagpur** portfolio website, backed by **Neon PostgreSQL**, **Nodemailer OTP Admin Authentication**, and a dedicated **Admin CMS Dashboard**.

## Monorepo Structure

```text
portfoliobharat/
├── main-frontend/     # Public Portfolio Website (Next.js 16, port 3000)
├── admin-frontend/    # Admin Dashboard UI (Next.js 16, port 3001)
├── backend/           # Express 5 + Drizzle ORM + Neon PostgreSQL + Nodemailer + Media API (port 4000)
├── util/              # Shared TypeScript types, Zod validation, image/email helpers & baseline seed data
└── scripts/dev.mjs    # Unified multi-workspace dev launcher
```

## Features

- **Authorized Email + Password Authentication**:
  - Restricted to `info@bharathhaithal.com` (also accepts `info.bharathhaithal.com`) with `ADMIN_PASSWORD` (default `123456`) and HttpOnly JWT cookie sessions.
- **Neon PostgreSQL Database & Seeding**:
  - Complete PostgreSQL schema via Drizzle ORM (`backend/src/db/schema.ts`).
  - Seeding migrates all existing portfolio content (Research Areas, 13 Sponsored Projects, Research Group Scholars/Fellows/Alumni/Interns, 330+ Publications & 14 Cover Images, Awards & Professional Activities, Talks & Training Programs, Profile & Contact Info).
- **Full Content & Image Management**:
  - Update Home Profile picture, bio, badges, research focus tags, NPTEL course link, and header logos.
  - Upload or link photos for Research Group members, Projects, Research Areas, and Publication Covers (stored persistently in PostgreSQL `media_assets` table via `/api/media/upload`).
  - Manage Research Areas, Projects, Research Group (PhD, Postdoc, Predoc, Alumni, Interns), Publications & Cover Slider, Awards/Memberships/Courses/Editorial Boards, Talks/Workshops/Conferences, and Contact details.

## Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `backend/.env` (or root `.env`) and fill in your **Neon DB** and **SMTP** credentials:
   ```env
   DATABASE_URL="postgresql://neondb_owner:PASSWORD@ep-your-host.us-east-2.aws.neon.tech/neondb?sslmode=require"
   JWT_SECRET="your-strong-secret"
   ADMIN_EMAIL="info@bharathhaithal.com"
   ADMIN_LOGIN_ALIASES="info@bharathhaithal.com,info.bharathhaithal.com"

   SMTP_HOST="mail.bharathhaithal.com"
   SMTP_PORT=465
   SMTP_SECURE=true
   SMTP_USER="noreply@mail.bharathhaithal.com"
   SMTP_PASS="your-smtp-password"
   SMTP_FROM="Prof. Bharath H Aithal Admin <noreply@mail.bharathhaithal.com>"
   ```

3. **Push Drizzle schema & seed Neon PostgreSQL**:
   ```bash
   npm run build:util
   npm run db:push
   npm run db:seed
   ```
   *(Note: Tables and initial data are also auto-initialized on first backend startup if the database is empty.)*

4. **Start all services**:
   ```bash
   npm run dev
   ```
   - Public Portfolio (`main-frontend`): http://localhost:3000
   - Admin Portal (`admin-frontend`): http://localhost:3001
   - Backend API (`backend`): http://localhost:4000

5. **Build all workspaces for production**:
   ```bash
   npm run build
   ```
