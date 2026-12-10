# ATRIA COMMUNITY 2.0 — Feature Audit, Consolidation & Security Report

## 1. Pre-Upgrade Audit Summary (Branch: `main` -> `feature/atria-community-v2`)

### What Worked
- Client-side domain workflow logic in `src/services/demoStore.ts` (mentorship request/session lifecycle, double-booking slot checks, kanban tasks, roadmap progress).
- `AICareerCopilot` floating assistant and `apiClient.ts` structure (Gemini + OpenAI JSON proxies in Vite dev).
- Core dark surface aesthetics in `LandingPage`, `StudentDashboard`, `MentorDashboard`, `AdminDashboard`.

### What Was Broken, Misleading, or Vulnerable
1. **Production `/api/*` 404 Mismatch**: 9 of 10 backend endpoints (`/api/ai-*`, `/api/verify-portal-passkey`, `/api/backend-status`, Gmail SMTP) existed only in `vite.config.ts` dev middleware, not under Vercel `api/` serverless functions.
2. **Database RLS Dismantled (`20261202000000_clean_slate_and_app_sync.sql`)**: Overrode security with `FOR ALL TO anon, authenticated USING (true)` on 19 tables and allowed `supabaseService.clearAllCloudData()` to wipe 16 cloud tables from the browser.
3. **Authentication & Security Exposures**:
   - Hardcoded admin backdoor (`ASIP-ADMIN-2026`) and fallback passkeys in `vite.config.ts`.
   - Public static SQL dump & seed passwords in `public/alumniconnect_complete_schema.sql`.
   - Third-party PII relay to `text.pollinations.ai` in AI Copilot fallback.
   - Open email relay forwarding sandbox emails to hardcoded personal developer inbox.
   - AuthContext ignored `supabase.auth.signUp`/`signInWithPassword` in favor of `localStorage` password hashes; `verifyUserOtp` & `authenticate` had bypass edge cases.
4. **Simulated / Broken UI Mechanics**:
   - `SettingsPage.tsx`: Save button showed toast without persisting preferences.
   - `MessagesPage.tsx`: Forced 1.8s fake bot auto-reply on every message + silent mock voice notes.
   - `ResumeReviewPage.tsx`: Hardcoded Redis XYZ bullet rewrite + missing mentor grading trigger.
   - `AdminDashboard.tsx`: Scripted fake `setTimeout` diagnostics claiming "0 vulnerabilities".
   - `MyNetworkPage.tsx`, `PublicProfilePage.tsx`, `ReferralDeskPage.tsx`: Hardcoded inflated counts (`+38`, `500+`, `140+`, `86 Offers`).
   - `SmartCalendarPage.tsx`: Used `e.date` instead of `e.starts_at` and injected mock sample items.
   - `ThemeContext.tsx`: Light mode broken due to hardcoded dark hex values across `AppShell` and `Footer`.

---

## 2. Consolidation Architecture (44+ Pages -> 6 Integrated Core Modules)

| Core Module | Unified Route | Consolidated Features & Tabs |
|---|---|---|
| **1. Overview** | `/student/dashboard`, `/mentor/dashboard`, `/admin/dashboard` | Role-specific workspace with compact **Atria Growth Intelligence** and real telemetry |
| **2. Mentorship** | `/mentorship` | Explainable Mentor Discovery (`/mentors`), Requests & Action Plans, 1:1 Consultation Room (`/consultation-room`), Skill Exchange |
| **3. Career Growth** | `/career` | **Atria Growth Intelligence** (Flagship), Career GPS Roadmap, Jobs & Referrals CRM, Resume & Interview Clinic, Execution Studio (Tasks, Goals, Focus, Vault, Calendar) |
| **4. Community** | `/community` | Professional Feed & Bookmarks, Technical & Career Q&A, Topic Discussion Rooms, Alumni Stories, Campus Directory |
| **5. Collaboration** | `/collaboration` | Student Projects Showcase, Workshops & Alumni Events, Placement Drives, Study Squads, Startup Pitches |
| **6. Messages** | `/messages` | Real-Time Direct Messaging + Role-Aware Notification Center |

### Deprecated / Removed Clutter
- **Removed Dead Files**: `public/alumniconnect_complete_schema.sql`, `src/components/layout/Navbar.tsx`, `src/components/common/CollegeMailboxDrawer.tsx`, `src/components/common/OtpNotificationBanner.tsx`, `src/shaders/landing-pages/*`, `public/landing-pages/*`.
- **Retired Standalone Redundancies (Preserved Redirects)**: `/jobs` -> `/career?tab=opportunities`; `/habits` & `/planner` -> `/career?tab=execution`; `/universe` & `/galaxy` -> `/community?tab=network`; `/passport` -> `/career?tab=intelligence`.

---

## 3. Performance & Optimization Measures
- Route-based `React.lazy` + `<Suspense>` code splitting across all 6 Hubs, dashboards, profiles, and settings.
- Lazy-loaded WebGL `GlobalAlumniGlobe3D` so `three` is excluded from the critical initial JS bundle.
- Vite 8 manual vendor chunking (`vendor-react`, `vendor-supabase`, `vendor-charts`, `vendor-motion`, `vendor-three`).
- Full `prefers-reduced-motion` CSS + Framer Motion `<MotionConfig reducedMotion="user">` support and mobile bottom navigation bar.
