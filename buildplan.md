# ScamCheck PK — System Architecture & Build Plan
*"Check Before You Pay."*
ScamCheck PK is a crowdsourced fraud-intelligence platform for Pakistan where users can search phone numbers, bank accounts, Easypaisa/JazzCash accounts, websites, emails, and social-media identifiers to discover community-reported scam activity, submit scam reports with evidence, receive risk scores, and help moderators build a trusted fraud database.

> This is the planning document requested before any implementation begins. No code is included. Once you approve/adjust this, we start Phase 1.

---

## A. System Architecture (Overview)

Classic 3-tier MERN with clear service-layer separation, so business logic (esp. risk scoring, abuse detection) never lives in controllers or routes.

```
┌─────────────────────────────────────────────────────────┐
│                       CLIENT (React/Vite)                │
│  Public site | User dashboard | Moderator | Admin panel  │
└───────────────┬────────────────────────────┬─────────────┘
                │ HTTPS / JWT (access token)  │
┌───────────────▼────────────────────────────▼─────────────┐
│                   API GATEWAY (Express)                  │
│  Helmet · CORS · Rate limiter · Validation · RBAC         │
├────────────────────────────────────────────────────────┤
│  Routes → Controllers → Services → Models (Mongoose)      │
│  Services: RiskScoreService, AbuseDetectionService,        │
│  NotificationService, SearchService, AuditService,         │
│  EvidenceService, ReputationService                        │
├────────────────────────────────────────────────────────┤
│  Jobs (cron/worker): trend detection, reputation decay,    │
│  session cleanup, notification digest                      │
└───────────────┬───────────────────────┬───────────────────┘
                │                       │
        ┌───────▼───────┐       ┌───────▼────────┐
        │   MongoDB      │       │  File Storage   │
        │   (Atlas)      │       │ (Cloudinary/S3) │
        └────────────────┘       └────────────────┘
                │
        ┌───────▼────────┐
        │ Redis (future)  │  rate-limit store, session/lockout, caching
        └─────────────────┘
```

Key architectural principles:
- **Routes are thin.** All logic in services; controllers only orchestrate request/response.
- **RiskScoreService is pluggable** — rule-based now, ML-swappable later, behind one interface: `calculateRisk(identifierId)`.
- **Every write to a sensitive collection (reports, users, evidence) triggers an AuditService.log() call.**
- **Public API responses are always through a "sanitizer" layer** that strips PII before serialization (never rely on frontend to hide fields).
- **Abstraction layer for rate limiting** so an in-memory store can be swapped for Redis without touching call sites.

---

## B. Feature / Module Breakdown

| Module | Core Responsibility |
|---|---|
| Auth | Register, login, JWT/refresh, email verify, password reset, optional 2FA, lockout |
| Identifiers | Normalize, hash, dedupe, mask, type-specific validators |
| Search | Public lookup, abuse detection, history, saved identifiers |
| Reports | CRUD, status lifecycle, categories, priority, dispute |
| Evidence | Upload, MIME/size validation, hashing, duplicate flag, access control |
| Risk Engine | Score calculation, explainability, history, config |
| Moderation | Queue, review actions, notes, escalation |
| Admin | User mgmt, blocklist, categories, settings, analytics, audit/security views |
| Notifications | In-app + email (Nodemailer), per-role triggers |
| Reputation | Score adjustments from verified/rejected/abuse signals |
| Security | Rate limiting, abuse detection, audit log, security events |
| Analytics | Aggregates for admin dashboard & trend detection |

---

## C. User Roles & Permission Matrix

| Capability | User | Moderator | Admin |
|---|:---:|:---:|:---:|
| Search identifiers | ✅ | ✅ | ✅ |
| Submit report | ✅ | ✅ | ✅ |
| Edit own pending report | ✅ | – | ✅ |
| Withdraw own report | ✅ | – | ✅ |
| View own reports/history | ✅ | ✅ | ✅ |
| Review moderation queue | ❌ | ✅ | ✅ |
| Verify / reject report | ❌ | ✅ | ✅ |
| Handle disputes | ❌ | ✅ | ✅ |
| Flag suspicious users | ❌ | ✅ | ✅ |
| Manage users (suspend/ban) | ❌ | ❌ | ✅ |
| Manage moderators | ❌ | ❌ | ✅ |
| Manage risk config | ❌ | ❌ | ✅ |
| Manage blocklist | ❌ | ❌ | ✅ |
| View audit logs | ❌ | ❌ | ✅ |
| View security center | ❌ | partial (own alerts) | ✅ |
| Manage system settings | ❌ | ❌ | ✅ |

Enforcement: JWT carries `role` claim only (no PII) → `requireAuth` middleware → `requireRole([...])` middleware per route → double-checked at service layer for any destructive action (defense in depth against IDOR).

---

## D. Database Schema Design (Collections)

**users**
`_id, fullName, username, email, emailVerified, phone, passwordHash, role[user|moderator|admin], reputationScore, status[active|suspended|banned], twoFAEnabled, twoFASecret, failedLoginCount, lockoutUntil, lastLoginAt, createdAt, updatedAt`

**identifiers**
`_id, type[phone|bank|easypaisa|jazzcash|email|website|social|txn], rawValueEncrypted, normalizedValue, identifierHash (indexed, unique per type), maskedValue, currentRiskScore, riskLevel, blocklisted, blockReason, firstSeenAt, lastReportAt, createdAt`

**reports**
`_id, identifierId (ref), reporterId (ref, hidden from public), category, amountLost, currency, incidentDate, platform, description, city (coarse), referenceId, status[pending|under_review|verified|rejected|disputed|resolved], priority[low|medium|high|critical], moderatorId, moderationNotes[], statusHistory[{status, changedBy, changedAt}], createdAt, updatedAt`

**evidence**
`_id, reportId (ref), uploaderId, originalFilename, secureFilename, mimeType, size, sha256Hash, storageUrl, duplicateOf (ref, nullable), createdAt`

**disputes**
`_id, reportId (ref), raisedBy, reason, description, evidenceIds[], contactInfoEncrypted, status[pending|under_review|resolved], resolution, resolvedBy, createdAt`

**notifications**
`_id, userId, type, title, message, relatedEntity{type,id}, isRead, createdAt`

**savedIdentifiers**
`_id, userId, identifierId, label, notifyOnNewReport, createdAt`

**searchHistory**
`_id, userId (nullable for anon aggregate only), identifierHash, identifierType, createdAt` — TTL index to auto-expire after N days

**auditLogs** (append-only, no update/delete route ever exposed)
`_id, actor{id, role}, action, target{type,id}, ip, userAgent, metadata, timestamp`

**riskScores** (history, one row per recalculation)
`_id, identifierId, score, level, factors[{label, weight}], calculatedAt, engineVersion`

**securityEvents**
`_id, type[failed_login|lockout|rate_limit|abuse_flag|...], userId (nullable), ip, userAgent, severity, details, createdAt`

**abuseEvents**
`_id, userId, ip, type[mass_report|scrape_pattern|sequential_search|duplicate_evidence], details, autoFlagged, reviewedBy, createdAt`

**categories**
`_id, name, description, severityWeight, active`

**systemSettings**
`_id, key, value, updatedBy, updatedAt` (risk weights, rate limit thresholds, etc. — admin editable)

**Key indexes:** `identifiers.identifierHash` (unique compound with type), `reports.status`, `reports.createdAt`, `reports.category`, `users.email` (unique), `users.username` (unique), `riskScores.identifierId + calculatedAt`, `notifications.userId + isRead`, `auditLogs.timestamp`.

---

## E. API Endpoint Architecture

Base path: `/api/v1`. Full endpoint list as specified in your doc (auth, users, search, reports, evidence, saved, history, notifications, moderator, admin) — adopted as-is, with these additions:

- `GET /categories` (public, for report form dropdown)
- `GET /admin/settings` / `PATCH /admin/settings` (risk weight config)
- `POST /moderator/reports/:id/flag-suspicious`
- `GET /admin/abuse-events`, `GET /admin/security-events`

Consistent envelope: `{ success, message, data }` on success, `{ success:false, message, errors[] }` on failure. Pagination via `?page&limit`, standard `{items, total, page, pages}` in `data`.

---

## F. Frontend Route Architecture

Adopted from your spec (Public / User / Moderator / Admin route trees). Route guards:
- `<PublicRoute>` — anyone
- `<PrivateRoute roles={['user','moderator','admin']}>` — authenticated
- `<PrivateRoute roles={['moderator','admin']}>` — moderation
- `<PrivateRoute roles={['admin']}>` — admin only

Guards are UX-only; every guarded API call is re-checked server-side.

---

## G. Backend Folder Architecture

```
server/src/
  config/        db.js, env.js, cloudinary.js
  controllers/   auth, users, search, reports, evidence, moderator, admin, notifications
  middleware/    auth.js, rbac.js, rateLimit.js, validate.js, errorHandler.js, sanitize.js
  models/        (14 schemas listed in D)
  routes/        v1/*.routes.js
  services/      riskScore.service.js, abuseDetection.service.js, search.service.js,
                 notification.service.js, audit.service.js, evidence.service.js,
                 reputation.service.js, identifier.service.js
  validators/    Zod/Joi schemas per resource
  utils/         normalize.js, hash.js, mask.js, apiResponse.js, logger.js
  jobs/          trendDetection.job.js, reputationDecay.job.js, cleanup.job.js
  security/      jwt.js, passwordPolicy.js, twoFA.js
  constants/     roles.js, statuses.js, riskLevels.js
  types/         (JSDoc/TS types if TS added later)
  app.js
  server.js
uploads/ (dev only — prod uses Cloudinary/S3)
tests/
```

Frontend folder structure — adopted as specified (`components, pages, layouts, hooks, context, services, api, utils, validators, constants, assets, routes, styles`).

---

## H. Security Architecture

- **AuthN:** bcrypt/argon2 password hashing, JWT access token (short-lived, 15 min) + refresh token (httpOnly secure cookie, 7–30 days, rotated on use), account lockout after N failed attempts, optional TOTP 2FA.
- **AuthZ:** RBAC middleware on every protected route; service-layer ownership checks (e.g., "is this report mine?") to prevent IDOR.
- **Transport/headers:** Helmet, strict CORS allow-list, HSTS, no `X-Powered-By`.
- **Input safety:** Zod/Joi on body/query/params; `express-mongo-sanitize` against NoSQL injection; output-encoding on any rendered content to prevent XSS.
- **Rate limiting:** per-route limits (search, login, register, report, upload) via abstracted limiter (in-memory now, Redis-backed later).
- **File upload safety:** whitelist MIME+extension, size cap, re-encode/validate images, random filenames, private storage bucket, signed/short-lived URLs for authorized viewers only.
- **PII minimization:** identifiers stored as normalized+hashed for matching; raw sensitive value encrypted at rest; only masked values ever leave the API to public/user roles.
- **Audit trail:** append-only `auditLogs`, no delete endpoint, admin-only read.
- **Error handling:** centralized error middleware, generic messages in prod, full detail only to server logs (Winston/Pino).

---

## I. Risk Scoring Architecture

`RiskScoreService.calculateRisk(identifierId)`:
1. Pull verified/pending/disputed/rejected report counts + unique reporter count.
2. Pull total reported loss, recency-weighted.
3. Pull category severity weights (from `categories.severityWeight`, admin-configurable).
4. Pull abuse/duplicate-evidence penalties.
5. Compute weighted sum → clamp 0–100 → map to level (LOW/MODERATE/SUSPICIOUS/HIGH/CRITICAL).
6. Persist a `riskScores` history row with itemized `factors[]` for the explainability UI.
7. Return `{score, level, factors}`.

Recalculation triggers: new verified report, dispute resolution, admin manual recalculation, scheduled nightly job for decay of old reports. Interface is stable so a future ML scorer can replace step 1–5 without touching callers.

---

## J. Evidence Architecture

Upload flow: client → Multer (memory buffer) → MIME/extension/size checks → SHA-256 hash → duplicate-hash lookup (flag, don't block) → upload to Cloudinary/S3 with randomized key → store metadata doc → private access only via signed URL generated per authorized request (reporter, moderator, admin), never a public path.

---

## K. Admin / Moderator Workflow

Moderator: queue (sorted by priority) → open report → view masked identifier history + evidence (via signed URL) → verify / reject / request-info / flag-suspicious → notes stored → status transition logged → notifications fired to reporter.

Admin: everything moderator has, plus user lifecycle (suspend/ban/restore), blocklist management, category/settings config, full analytics, audit + security center review.

---

## L. Development Roadmap (Phases)

Adopting your 13-phase structure exactly, with a Phase 0 added for scaffolding clarity:

| Phase | Focus |
|---|---|
| 0 | Repo scaffolding, tooling, lint/format, env setup |
| 1 | Project setup (MERN skeleton, DB connect, error handling, base UI) |
| 2 | Authentication (register/login/JWT/refresh/verify/reset/RBAC) |
| 3 | Identifier system (normalize/hash/mask/search) |
| 4 | Reports (create/view/status/categories) |
| 5 | Evidence (upload/hash/duplicate detection/access control) |
| 6 | Risk engine (score/levels/explainability/history) |
| 7 | User dashboard (reports/history/saved/notifications/reputation) |
| 8 | Moderator dashboard (queue/verify/reject/disputes/evidence review) |
| 9 | Admin dashboard (analytics/users/categories/blocklist/audit/security) |
| 10 | Security hardening (rate limiting/abuse detection/security events) |
| 11 | AI-ready abstractions (similarity/classification service stubs) |
| 12 | Testing (unit/integration/E2E/security checklist) |
| 13 | Deployment (Vercel/Render/Atlas/Cloudinary, docs) |

Each phase, per your rules: explain scope → list files touched → explain decisions → then code, phase by phase, only after your go-ahead.

---

## M. Recommended Dependencies

**Backend:** express, mongoose, jsonwebtoken, bcrypt (or argon2), joi or zod, helmet, cors, express-rate-limit, express-mongo-sanitize, multer, cloudinary (or aws-sdk/s3), nodemailer, winston, dotenv, crypto (built-in, for SHA-256), speakeasy or otplib (2FA), node-cron (jobs).

**Frontend:** react, vite, react-router-dom, @tanstack/react-query, axios, react-hook-form, zod, tailwindcss, recharts, zustand (light client state), sonner/react-hot-toast (notifications UI).

**Testing:** jest or vitest, supertest, @testing-library/react, playwright or cypress for E2E.

---

## N. Potential Technical Risks

- **Identifier normalization edge cases** (phone formats, bank account formats vary by institution) — needs a per-type normalizer with good test coverage.
- **False-positive risk scoring / reputational harm** — mitigate with explainability, dispute flow, and conservative language everywhere (never "this is a scammer").
- **Evidence storage cost & legal retention policy** — need a retention/deletion policy, especially for rejected reports.
- **Abuse detection false positives** blocking legitimate reporters — must always route to human review, never silent auto-ban.
- **PII/privacy exposure** if any endpoint accidentally serializes a raw identifier or reporter identity — mitigate with a mandatory serializer/sanitizer layer, not ad hoc field-stripping per controller.
- **Rate limiter state** being in-memory initially means it resets on redeploy/restart and won't work across multiple instances — fine for MVP single-instance, but flagged for Phase 10/13 before horizontal scaling.
- **Legal/regulatory** — Pakistan-specific data protection considerations (PECA, upcoming data protection law) should be reviewed before storing phone/bank data at scale; not something I can give legal advice on, but worth a real legal review before production launch given this handles financial-fraud-adjacent personal data.

---

## O. MVP vs Phase 2 Features

**MVP (Phases 1–9):**
Auth, identifier search/masking, report submission + moderation lifecycle, evidence upload, rule-based risk engine w/ explainability, user/moderator/admin dashboards, notifications (in-app), search history, saved identifiers, reputation (basic), core security (rate limiting, validation, RBAC, audit log).

**Phase 2 / Later:**
Redis-backed rate limiting & caching, email notifications via Nodemailer, 2FA, dispute system UI polish, fraud trend/spike detection job, AI scam-text analyzer (advisory only), IBAN/crypto wallet identifiers, Swagger/OpenAPI docs, full E2E + security test suite, multi-instance deployment.

---

## Next Step

This is the full plan — no code yet, per your instructions. Let me know if you want to adjust anything (e.g., swap Joi↔Zod, add TypeScript, change file storage provider), and once approved I'll start **Phase 0/1**: repo scaffolding and the MERN skeleton.