# AlumniConnect — College ASIP Alumni & Mentorship Web Platform

AlumniConnect is a full-stack, production-minded Alumni and Mentor Network web application built for a college ASIP (Alumni & Student Industry Partnerships) project. It bridges current undergraduate and graduate students with verified alumni mentors for career guidance, mock technical interviews, internship referrals, campus workshops, and knowledge sharing.

---

## 🚀 Live Local Host URL

The application is currently running locally at:
👉 **[http://localhost:5173/](http://localhost:5173/)**

*(Network access: `http://192.168.0.193:5173/`)*

---

## 🌟 Key Features

1. **LinkedIn-Style Professional Feed & Community**:
   - Create updates tagged by category (*Hiring/Referral*, *Career Advice*, *Milestones*, *Questions*).
   - Like, comment, share, and view author profile cards and alumni spotlights.
2. **Verified Alumni Mentor Directory**:
   - Multi-facet search by name, current company (Google, Microsoft, Stripe, Tesla, Anthropic, etc.), skills (e.g. Go, PyTorch, C++, Kubernetes), and industry.
   - Filter by mentoring topics, availability windows, and experience tiers.
   - Book 1-on-1 sessions with custom topics, descriptions, and preferred datetime picker.
3. **Transparent Rule-Based Recommendation Engine**:
   - Matches students based on alma mater department, target industry, technical skills overlap, and mentor review ratings.
   - Shows transparent match score (e.g., *96% Match: Same department alumnus & Cloud Architecture interest*).
4. **End-to-End Mentorship Workflow & Conflict Prevention**:
   - State machine: `pending` ➔ `accepted` | `declined` ➔ `completed` | `cancelled`.
   - Mentors accept or decline requests with custom notes.
   - Session scheduling with automated calendar collision detection.
   - Direct Google Meet / video conferencing links.
   - Post-session 1-to-5 star rating and student feedback review system.
5. **Real-time In-App Messaging**:
   - Private 1-to-1 conversation per accepted mentorship session.
   - Notification center with unread counters and 1-click mark-all-read.
6. **Career Opportunities & Job Board**:
   - Internships, Full-Time, Part-Time, and Research Fellowships.
   - Work mode filters (*Remote*, *Hybrid*, *On-Site*).
   - Bookmark opportunities and direct outbound applications.
   - Alumni mentor posting portal with admin moderation.
7. **Campus & Virtual Events**:
   - Workshops, webinars, panel discussions, and career fairs.
   - Real-time capacity enforcement and duplicate registration prevention.
8. **Administrative Control Center**:
   - Review pending alumni verifications (Approve or Reject with rationale).
   - Moderate submitted job postings and review flagged reports.
   - Suspend or reactivate user accounts.
   - Immutable audit trail of administrative actions.
   - **One-click CSV report export** for ASIP faculty evaluation.
9. **Interactive 3D Visual Experience**:
   - Fully integrated `<KageLandingPage />` powered by Three.js and custom GLSL shaders with verified byte-for-byte asset parity.
10. **Global Command Palette (`Ctrl+K` / `⌘K`)**:
   - Instant search across mentors, job listings, interview questions, and fast navigation destinations.
11. **Network Analytics & Institutional Telemetry (`/analytics`)**:
   - Recharts visual dashboards: Monthly Mentorship Growth (Area chart), In-Demand Technical Skills (Bar chart), and Alumni Industry Sectors (Donut chart).
12. **Alumni Resume & Portfolio Clinic (`/resume-review`)**:
   - Asynchronous resume critique portal with multi-point rubric evaluations (*Impact & Metrics*, *Formatting*, *Technical Depth*, *Role Relevance*).
13. **Technical Interview & System Design Practice Hub (`/interview-prep`)**:
   - Company-specific problem bank (Google, Stripe, Anthropic, Goldman Sachs) with interactive solution scratchpads and 1-click mock interview scheduling.
14. **Interactive Campus Career Polls**:
   - Real-time community voting with live animated percentage bars embedded directly in the LinkedIn-style feed.
15. **1-Click Google Calendar & iCal Synchronization**:
   - Instantly add confirmed mentorship sessions with pre-populated video meeting URLs to Google Calendar.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, React Router v7, Lucide Icons, Date-fns, Recharts.
- **Backend & Database**: Supabase PostgreSQL 15, Supabase Auth, Row Level Security (RLS) policies, triggers, stored procedures.
- **Testing**: Vitest, React Testing Library.

---

## 👥 Evaluation Test Accounts (1-Click Switcher)

A role switcher is built directly into the top navigation bar to let you test all three distinct roles with zero friction:

| Role | Person / Title | Primary Capabilities |
|---|---|---|
| **Student** | **Aarav Mehta** (`aarav.mehta@student.apex.edu`) | Browse mentors, send mentorship requests, view confirmed sessions, launch Google Meet, leave ratings, register for events. |
| **Mentor** | **Priya Sharma** (`priya.sharma@alumni.apex.edu`) — *Staff SWE @ Google* | Request inbox, accept/decline requests, schedule sessions with conflict detection, set availability, view mentee reviews. |
| **Admin** | **Dr. Robert Chen** (`admin.chen@apex.edu`) — *Dean of Alumni Affairs* | Verify alumni applications, moderate job postings, manage accounts, view audit trails, export ASIP CSV reports. |

---

## 🗄️ Database ER Diagram (Mermaid)

```mermaid
erDiagram
    PROFILES ||--o| MENTOR_PROFILES : "extends (if mentor)"
    PROFILES ||--o{ MENTORSHIP_REQUESTS : "student requests"
    PROFILES ||--o{ MENTORSHIP_REQUESTS : "mentor receives"
    MENTORSHIP_REQUESTS ||--o| MENTORSHIP_SESSIONS : "schedules"
    MENTORSHIP_REQUESTS ||--o| CONVERSATIONS : "creates chat"
    CONVERSATIONS ||--o{ MESSAGES : "contains"
    MENTORSHIP_SESSIONS ||--o| FEEDBACK : "rated by student"
    PROFILES ||--o{ OPPORTUNITIES : "posted by"
    PROFILES ||--o{ SAVED_OPPORTUNITIES : "bookmarks"
    PROFILES ||--o{ SAVED_MENTORS : "bookmarks"
    EVENTS ||--o{ EVENT_REGISTRATIONS : "registered by user"
    PROFILES ||--o{ COMMUNITY_POSTS : "authors"
    COMMUNITY_POSTS ||--o{ POST_COMMENTS : "comments"
    COMMUNITY_POSTS ||--o{ POST_LIKES : "likes"
    PROFILES ||--o{ NOTIFICATIONS : "receives"
    PROFILES ||--o{ AUDIT_LOGS : "acts"
```

---

## 🔧 Supabase Setup & Production Deployment

To connect your own live Supabase project:

1. Create a new project on [Supabase.com](https://supabase.com).
2. Execute the migrations located in `supabase/migrations/` in order via Supabase SQL Editor:
   - `20250101000000_initial_schema.sql` (Tables, indexes, foreign keys)
   - `20250101000001_rls_policies.sql` (Row Level Security policies)
   - `20250101000002_triggers_and_functions.sql` (RPC functions and triggers)
   - `20250101000003_advanced_features.sql` (Resume reviews, interview question bank, and polls)
3. Run `supabase/seed.sql` to populate sample data.
4. Copy `.env.example` to `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```
5. Build and deploy frontend on Vercel:
   ```bash
   npm run build
   ```

---

## 🧪 Running Automated Tests

Run the full Vitest automated test suite:

```bash
npm run test:run
```

All 7 core integration and unit tests pass with 0 errors.
