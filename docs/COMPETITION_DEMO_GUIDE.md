# ATRIA COMMUNITY 2.0 — Competition Presentation & Deployment Guide

> **Tagline**: *Connect. Learn. Grow. Achieve.*

## 1. Flagship Innovation Demo Script (**Atria Growth Intelligence**)

Use **Local Sandbox Mode** for clean judge walkthroughs so real production user records remain untouched:

1. **Register & Set Career Goal**: Sign up or sign in as a student, open **Career Growth -> Growth Intelligence**, and select a Target Role (e.g., *Software Engineer*).
2. **Add Verified Skills & Inspect Skill Gaps**: Add skills (`React`, `TypeScript`, `SQL`, `Git`) and show real-time gap detection highlighting missing skills (`System Design`, `Docker`, `Testing`).
3. **Explainable Mentor Match**: Open **Mentorship** (`/mentorship`) and click **"Why this match?"** to show the 6-pillar deterministic compatibility score breakdown (`SkillsFit`, `GoalIndustryFit`, `TopicFit`, `DepartmentFit`, `AvailabilityFit`, `TrackRecordFit`).
4. **Conflict-Free Session Booking**: Request mentorship and schedule a slot (demonstrating overlap conflict protection).
5. **Mentor Action Plan**: Log in as a verified Mentor, navigate to **Mentorship -> Sessions & Action Plans**, and assign a concrete post-session milestone to the student.
6. **Student Execution & Outcome Tracking**: Switch to Student -> complete the action item, ship a project in **Collaboration**, and track an application offer in **Career Growth -> Jobs & Referrals CRM**.
7. **Interactive Career Growth Timeline**: View the unified Readiness Index (`/100`), 7-step connected stage bar, and chronological achievement timeline inside **Atria Growth Intelligence**.
8. **Institutional Impact Analytics**: Open **Overview** as Administrator to show anonymized department participation, match conversion %, completed sessions, and verified outcomes (with zero student PII leaked).

---

## 2. Production Deployment & Migration Checklist (Approval Required Before Executing)

1. Review code on branch `feature/atria-community-v2` and verify Vercel Preview deployment.
2. Back up production Supabase database via Supabase Dashboard -> Backups (or `pg_dump`).
3. In **Supabase SQL Editor**, execute in order:
   - `supabase/migrations/20261210000000_atria_v2_schema.sql`
   - `supabase/migrations/20261210000001_atria_v2_rls.sql`
   - `supabase/migrations/20261210000002_atria_v2_rpc_and_views.sql`
4. Verify all Vercel Environment Variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `MENTOR_PASSKEY`, `ADMIN_PASSKEY`, `GMAIL_USER`, `GMAIL_APP_PASS`, `GEMINI_API_KEY`, `OPENAI_API_KEY`).
5. Ensure Supabase Auth Email provider / custom SMTP (Gmail or verified domain) is enabled so real users receive confirmation emails/OTPs directly.
6. Merge `feature/atria-community-v2` into `main` only after preview checks succeed.
