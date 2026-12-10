# ATRIA COMMUNITY 2.0 — Serverless API Reference

All backend API routes are unified through `server/atriaBackend.mjs` and deployed as 4 Vercel Serverless Functions under `api/` (with matching local Vite middleware in `vite.config.ts`). Zero private keys are prefixed with `VITE_`.

## Endpoints

### 1. `GET /api/health` (Alias: `/api/backend-status`)
- **Purpose**: Live server telemetry showing actual environment readiness.
- **Response**: `{ status, uptimeSeconds, version: "2.0.0-atria", environment, services: { supabaseDb, emailDispatcher, openaiEngine, geminiEngine, portalPasskeys }, timestamp }`.

### 2. `POST /api/auth-portal` (Aliases: `/api/verify-portal-passkey`, `/api/update-portal-credentials`)
- **Rate Limit**: 15 requests / minute / IP.
- **Security**:
  - Uses constant-time comparison (`crypto.timingSafeEqual`) against `MENTOR_PASSKEY` / `ADMIN_PASSKEY` env vars or verifies caller's Supabase `Authorization: Bearer <jwt>` admin role.
  - Zero hardcoded backdoors. Fails closed (`503`) if passkey environment variables are unconfigured.

### 3. `POST /api/send-email`
- **Rate Limit**: 10 requests / minute / IP.
- **Body**: `{ to, subject, html }` (validated email syntax, stripped subject, max 64KB HTML).
- **Delivery**: Prefers Gmail SMTP (`GMAIL_USER` + `GMAIL_APP_PASS` via `nodemailer`) so arbitrary student/alumni recipients work, then Resend API (`RESEND_API_KEY`). Returns explicit `403`/`503` diagnostic error instead of forwarding OTPs to developer inboxes.

### 4. `POST /api/ai` (Aliases via `vercel.json`: `/api/ai-:task`, `/api/gemini-copilot`)
- **Rate Limit**: 30 requests / minute / IP; 15s upstream request timeout.
- **Supported `task` values**:
  - `match`: Deterministic candidate/target skill overlap & gap calculation.
  - `resume-score`: ATS score & rubric (`Gemini` / `OpenAI` JSON, transparent `deterministic-ats-fallback` when keys unavailable).
  - `rewrite-bullet`: Google XYZ impact transformer (`Gemini` / `OpenAI` or honest `structured-xyz-fallback`).
  - `interview-feedback`: Technical / Behavioral interview grading rubric.
  - `roadmap`: 4-milestone career roadmap generator.
  - `meeting-summary`: Requires explicit `mentorConsent === true && studentConsent === true` (`403` otherwise).
  - `copilot`: Workspace-aware career/engineering assistant (no third-party free proxy leak; returns explicit `503` if keys unconfigured).
