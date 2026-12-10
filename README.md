# ATRIA COMMUNITY 2.0

**Tagline:** *Connect. Learn. Grow. Achieve.*

An intelligent alumni mentorship, career growth, collaboration, and institutional coordination ecosystem built for Atria Institute of Technology.

---

## Six Core Modules

1. **Personalized Overview** (`/student/dashboard`, `/mentor/dashboard`, `/admin/dashboard`) — Role-specific command workspace with live priorities, upcoming sessions, moderation queues, and institutional metrics.
2. **Intelligent Mentorship Hub** (`/mentorship`) — Explainable deterministic mentor matching, search & industry filters, conflict-free session booking, session agendas/notes, mentor-assigned action plans, and reverse skill exchange.
3. **Career Growth Hub & Flagship *Atria Growth Intelligence*** (`/career`) — Connected career journey (`Profile -> Goal -> Skill-Gap Analysis -> Explainable Match -> Session -> Action Plan -> Timeline -> Outcome`), Career GPS roadmap, Jobs & Alumni Referrals CRM, Resume ATS & XYZ bullet clinic, Mock Interview Arena, and Execution Studio.
4. **Professional Community** (`/community`) — Structured technical discussions, career Q&A / Doubt Box, topic rooms, alumni stories, campus directory, and content reporting/moderation.
5. **Collaboration & Events** (`/collaboration`) — Student capstone showcase, study & hackathon squads, startup pitches, workshops/networking events, and placement drives.
6. **Communication Center** (`/messages`) — Real-time direct messaging (Supabase Realtime) and role-aware notification center.

---

## Tech Stack & Architecture

- **Frontend**: React 19, TypeScript, Tailwind CSS v4 (Dual Light + Dark Studio Theme), React Router v7 (lazy code-split routes), Recharts, Framer Motion (`reducedMotion="user"`), Three.js (lazy-loaded hero backdrop).
- **Backend & Auth**: Supabase Auth (PostgreSQL + RLS + Storage) + Unified Node Serverless Core (`server/atriaBackend.mjs` exposed via `api/*.js` on Vercel and `vite.config.ts` locally).

## Quick Local Development

```bash
cp .env.example .env
# Populate VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, and optional server keys
npm install
npm run dev
```

## Verification Commands

```bash
npm run build
npm run lint
npm run test:run
```

## Documentation

- [Audit & Consolidation Report](docs/AUDIT_AND_CONSOLIDATION_REPORT.md)
- [Database Architecture, ER Diagram & RLS Runbook](docs/DATABASE_ARCHITECTURE.md)
- [Serverless API Reference](docs/API_REFERENCE.md)
- [Competition Demo & Deployment Guide](docs/COMPETITION_DEMO_GUIDE.md)
