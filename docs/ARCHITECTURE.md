# Architecture and implementation contract

## Stack
Next.js App Router + TypeScript, Tailwind/shadcn UI, React Hook Form/Zod, TanStack Query; NestJS + class-validator + Prisma + PostgreSQL, Argon2id, Swagger; Jest/Supertest, Vitest/Testing Library, Playwright; Docker Compose, GitHub Actions. Select compatible maintained stable versions at setup, pin Node LTS and dependency lockfiles. Verify actual installed Prisma major's configuration and migration commands. Neon DB, Render API, Vercel frontend. No OAuth or Supabase Auth. Modular monolith, no microservices.

```mermaid
flowchart LR
 B[Browser] -->|HTTPS same origin /api| W[Next.js frontend proxy]
 W -->|HTTPS| A[NestJS REST API]
 A --> G[Guards and validation]
 G --> M[Auth Tasks Admin modules]
 M --> P[Prisma]
 P --> D[(PostgreSQL)]
```

Browser never accesses database directly. Frontend proxy forwards only known API routes to fixed server-side origin, preserves Set-Cookie, Origin, Cookie and status, disables caching for private responses, strips hop-by-hop headers. Do not build an open proxy. Test Vercel rewrite/proxy behavior; use explicit Next route handler if required. Direct backend remains publicly accessible for Swagger and health; no wildcard credentialed CORS. Cookie host-only (no Domain); production Secure. Local development uses same-origin proxy and explicitly development-only insecure cookie. Trust proxy configuration only for verified hosting hops; do not blindly trust arbitrary X-Forwarded-For. Rate limiting single-instance scope documented, use DB-backed or shared limit if scaled.

## Layout
```
apps/web/                 # Next.js app
  src/app/                # routes
  src/components/         # shared UI
  src/features/           # auth/tasks/dashboard/admin
  src/lib/                # typed API client, query provider
apps/api/                 # NestJS app
  src/auth/               # sessions, guard, DTOs
  src/users/
  src/tasks/
  src/admin/              # optional
  src/prisma/
  src/common/             # filters, CSRF, logging, config
  src/health/
  prisma/                 # schema + migrations + seed
  test/
docs/
.github/workflows/
compose.yaml
.env.example
README.md
```
Use npm workspaces or separate app lockfiles; choose once and ensure Vercel/Render/Docker build contexts match. Keep business logic in services; controllers handle HTTP. Do not add generic repository abstractions without a reason.

## Data model
User(id UUID PK, email unique normalized, name, passwordHash, role USER default, createdAt, updatedAt). Task(id UUID PK, userId FK, title, description, status enum, dueDate DATE, createdAt, updatedAt). Session(id UUID PK, userId FK, tokenHash unique, expiresAt, revokedAt nullable, createdAt). User 1:N Task, User 1:N Session. Index tasks(userId,status), tasks(userId,dueDate), tasks(userId,createdAt), sessions(expiresAt), sessions(userId). Explicit referential actions; no user deletion endpoint in initial scope. Migrations checked in. Use pooled DB URL for runtime and direct URL for migrations as appropriate for selected Prisma version. No production db push/reset. Date-only serialization tested under multiple timezones.

## Session protocol
Generate 32 random bytes using Node crypto, base64url encode; store SHA-256 hash only. Login creates new session, clears/replaces old current session where appropriate; absolute expiry 24h. Cookie `taskflow_session` (or production `__Host-` name), HttpOnly, Secure production, SameSite=Lax, Path=/, no Domain. Guard hashes cookie and loads valid session plus current user role. Logout revokes session, clears cookie with same attributes. Use proven CSRF library/pattern, session-bound token delivered through GET /auth/csrf after login and attached as X-CSRF-Token for protected mutations; exact allowed Origin check on all mutations, including login/register; reject missing/untrusted browser origin, document how API clients supply Origin. No tokens in localStorage. Test stale session, tampered token, fixation, missing CSRF and cross-origin requests. Cleanup expired sessions via documented operator job. Generic invalid login message; no password logging; bounded Argon2 resource usage and auth rate limit. Protect against concurrent duplicate signup via DB unique constraint handling.

## Authorization
Guard protected by default; explicitly public register/login/health. Only server determines owner. Scope read/update/delete in DB to id+userId; atomic mutations via updateMany/deleteMany or equivalent; return 404 for zero affected. Never allow role or owner in task DTO. Admin guard checks current DB role. Swagger docs may be public but no secret examples. Public demo role USER only.

## Error and observability
JSON errors {statusCode, code, message, requestId, fieldErrors?}. Validation errors 400; auth 401; role or CSRF 403; missing/foreign task 404; duplicate 409; throttle 429; unexpected 500 sanitized. Health liveness and readiness; readiness checks DB with timeout. Request ID, method, route template, status, duration; redact cookies, auth headers, URLs containing sensitive query data, body and connection strings. Cache-Control no-store for auth/tasks/admin.

## Design decisions
ADR-01 modular monolith for deadline and maintainability. ADR-02 database sessions for revocation and simpler security than refresh-token rotation; assessment permits sessions. ADR-03 hosted relational DB with local container parity. ADR-04 same-origin frontend proxy avoids third-party cookie dependence. ADR-05 defer visual theme; functionality and accessibility first. ADR-06 optional scope gates; no untested features at release.
