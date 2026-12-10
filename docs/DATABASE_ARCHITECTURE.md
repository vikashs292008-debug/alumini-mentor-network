# ATRIA COMMUNITY 2.0 — Database Architecture, ER Diagram & Security Runbook

## 1. Entity-Relationship Diagram (Mermaid)

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "1:1 identity"
    PROFILES ||--o| STUDENT_PROFILES : "student details"
    PROFILES ||--o| MENTOR_PROFILES : "mentor details"
    PROFILES ||--o| USER_PREFERENCES : "settings & theme"
    PROFILES ||--o{ USER_ROLES : "assigned roles"
    ROLES ||--o{ USER_ROLES : "role catalog"
    PROFILES ||--o{ USER_SKILLS : "verified skills"
    SKILLS ||--o{ USER_SKILLS : "taxonomy"

    PROFILES ||--o{ MENTORSHIP_REQUESTS : "student/mentor"
    MENTORSHIP_REQUESTS ||--o{ MENTORSHIP_SESSIONS : "scheduled slots"
    MENTORSHIP_SESSIONS ||--o{ SESSION_NOTES : "private/shared notes"
    MENTORSHIP_SESSIONS ||--o{ MENTORSHIP_ACTION_ITEMS : "follow-up tasks"
    PROFILES ||--o{ MENTOR_RECOMMENDATIONS : "explainable scores"
    PROFILES ||--o{ MENTOR_AVAILABILITY : "weekly windows"
    PROFILES ||--o{ MENTORSHIP_RELATIONSHIPS : "long-term tracking"

    PROFILES ||--o| CAREER_ROADMAPS : "AI/curriculum roadmap"
    PROFILES ||--o{ OPPORTUNITY_APPLICATIONS : "CRM pipeline"
    OPPORTUNITIES ||--o{ OPPORTUNITY_APPLICATIONS : "linked role"
    PROFILES ||--o{ GROWTH_INTELLIGENCE_SNAPSHOTS : "readiness history"

    PROFILES ||--o{ COMMUNITY_POSTS : "authors"
    COMMUNITY_POSTS ||--o{ POST_COMMENTS : "threads"
    COMMUNITY_POSTS ||--o{ POST_LIKES : "reactions"
    COMMUNITY_POSTS ||--o{ POST_BOOKMARKS : "saved"

    CONVERSATIONS ||--o{ CONVERSATION_PARTICIPANTS : "authorization"
    CONVERSATIONS ||--o{ MESSAGES : "realtime chat"
    MESSAGES ||--o{ MESSAGE_READ_RECEIPTS : "delivery tracking"
    PROFILES ||--o{ NOTIFICATIONS : "alerts"
```

---

## 2. Migration Order & Non-Destructive Safety Guarantees

All V2 migrations are additive and idempotent (`CREATE TABLE IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`) with zero `DROP TABLE`, `TRUNCATE`, or `DELETE` commands against user data.

1. `supabase/migrations/20261210000000_atria_v2_schema.sql` — Normalized V2 identity, mentorship action items, session notes, growth intelligence snapshots, opportunity applications, community bookmarks/topics, storage buckets (`avatars`, `resumes`, `project-attachments`, `event-media`, `community-media`), and composite indexes.
2. `supabase/migrations/20261210000001_atria_v2_rls.sql` — Drops insecure `alumniconnect_live_sync_*` (`USING (true)`) and `OR auth.role() = 'anon'` leaks; enforces strict least-privilege RLS on every user-facing table & Storage bucket; locks `SECURITY DEFINER` search paths.
3. `supabase/migrations/20261210000002_atria_v2_rpc_and_views.sql` — Atomic conflict-safe session booking RPC (`book_mentorship_session_atomic`), admin-only role promotion RPC (`promote_user_role`), bookmark toggle RPC, and `institutional_growth_impact_view`.

## 3. Row Level Security (RLS) Matrix Summary

| Domain | `SELECT` | `INSERT` | `UPDATE` / `DELETE` |
|---|---|---|---|
| `profiles` | Self, Admin, or Active non-private | Owner (`id = auth.uid()`) | Owner (role & status locked) or Admin |
| `mentor_profiles` | Approved mentors or Self or Admin | Owner (`profile_id = auth.uid()`) | Owner (verification/rating locked) or Admin |
| `session_notes` | Author, Admin, or Session peer if `visibility = 'shared'` | Session participant (`author_id = auth.uid()`) | Author or Admin |
| `conversations` / `messages` | Conversation participants only | Sender participant | Owner/Admin |
| `tasks` / `career_goals` / `notes` / `opportunity_applications` | Owner (`user_id = auth.uid()`) or Admin | Owner | Owner |
| Storage `resumes` bucket | Owner (`folder = auth.uid()`) or Admin | Owner | Owner |

## 4. Rollback Runbook

- **Application Rollback (Vercel)**: Promote the previous production deployment inside Vercel Dashboard -> Deployments -> Instant Rollback (zero downtime).
- **Database Rollback (Supabase SQL Editor)**: Execute `supabase/rollback_atria_v2.sql` to safely drop only V2 additive views, RPCs, and V2 tables without altering or deleting existing user profiles, mentors, sessions, or messages. Note that Vercel rollbacks never automatically revert Postgres migrations.
