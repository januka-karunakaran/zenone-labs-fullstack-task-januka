# TaskFlow — Software Requirements Specification
Version 1.0 | ZenOne Labs internship assessment | Proposed implementation

## 1. Purpose and scope
A personal task management web application with a separate Next.js frontend, NestJS REST backend and PostgreSQL database. Mandatory assessment scope takes precedence over optional enhancements. Single developer. Target completion December 3, 2026; email deadline December 6, 2026, 5 PM (assumed Sri Lanka time; confirm if needed).

## 2. Actors
Visitor: register and log in. USER: manage only own tasks, view own statistics and log out. ADMIN (optional): same personal task capabilities plus aggregate system statistics and paginated user metadata; no password hashes, session tokens or other users' task content. Public registration always assigns USER. Admin provisioned using a protected operator CLI, never public registration.

## 3. Functional requirements and acceptance criteria
| ID | Requirement | Acceptance criteria | Priority |
|---|---|---|---|
| FR-01 | Registration | Valid unique normalized email, name and password create a USER; duplicate returns 409; invalid request 400; password never returned | Required |
| FR-02 | Login | Correct credentials establish revocable session; incorrect credentials return generic 401; rate limit returns 429 | Required |
| FR-03 | Authentication | Protected endpoints reject missing, expired and revoked sessions; logout revokes session and clears cookie; GET /auth/me returns safe profile | Required |
| FR-04 | Create task | Authenticated owner creates title, description, valid status and due date; server assigns owner; returns 201 | Required |
| FR-05 | View tasks | User can traverse all own tasks via paginated GET /tasks; other users' tasks never returned | Required |
| FR-06 | Update task | PUT replaces editable fields after validation; owner only; missing or foreign ID returns 404 | Required |
| FR-07 | Delete task | Owner can delete; 204 without body; foreign or missing ID returns 404 | Required |
| FR-08 | Status change | User can switch among TO_DO, IN_PROGRESS, COMPLETED; UI labels match assessment | Required |
| FR-09 | UI | Responsive list, registration/login and create/edit forms; validation, loading, empty and failure states; accessible labels and focus | Required |
| FR-10 | Search/filter | Case-insensitive title/description search, status filtering, stable pagination, allowed sort fields | Bonus |
| FR-11 | Dashboard | Counts scoped to current user; overdue excludes completed; counts independent of page | Enhancement |
| FR-12 | RBAC | USER denied admin API (403); ADMIN sees safe user metadata and aggregate counts | Bonus, gated |
| FR-13 | Kanban | Accessible status change alternative; same APIs, no inconsistent data | Optional, gated |
| FR-14 | Deployment | Public frontend and backend URLs, persistent hosted DB, verified real flows | Required |
| FR-15 | Documentation | Public repository, exact numbered commit style, README overview, stack, setup, live URLs, API docs, demo credentials | Required |
| FR-16 | Docker | Reproducible local stack using Docker Compose and PostgreSQL; production API image | Evaluation |

## 4. Validation and semantics
Name 1–100 trimmed characters; email normalized lowercase and valid, max 254; password 12–128 characters, do not trim. Title 1–150 trimmed; description 0–2000 characters (empty allowed); status enum; dueDate required and strictly valid YYYY-MM-DD calendar date. Past dates allowed. Store DATE, return date-only string. Overdue based on documented Asia/Colombo calendar day (configurable server timezone); completed tasks never overdue. UUID IDs. No client-controlled userId, role, timestamps. PUT expects all editable task fields; PATCH status only. Stable sort uses ID tie breaker; page >=1, limit 1–100, default 20, search max 100 chars.

## 5. Nonfunctional requirements
Security: Argon2id; cryptographic random session tokens, hash at rest, 24-hour absolute expiration, revoke on logout; HttpOnly, Secure in production, SameSite=Lax, host-only cookie; same-origin proxy; strict allowed Origin and CSRF token on state-changing requests (including login/register origin check); deny unknown DTO fields, owner-scoped atomic mutations; no secrets or task contents in logs; rate limit auth, bounded input, secure headers, TLS, safe errors.
Reliability: database migrations, health/readiness, consistent errors, graceful shutdown, no mock data in production. Accessibility: keyboard navigation, visible focus, semantic labels, contrast, mobile layout. Performance: measure warm API read p95 with representative seeded data and report environment; target <500ms for task list at 10 concurrent clients, not a guaranteed SLA; document cold start separately. Maintainability: typed code, feature modules, dependency lockfiles, tests, ADRs. Deployment: verify HTTPS, cookie behavior, DB persistence, incognito and mobile flows. Privacy: demo account contains only synthetic tasks, no personal secrets. Shared demo is explicitly public and must not be used for private information.

## 6. Exclusions
No team collaboration, real-time sockets, notifications, attachments, Google OAuth, email delivery, password reset, microservices, Redis or AI features for initial release. Optional RBAC and Kanban only after core passes. Final visual theme deferred to DESIGN.md.

## 7. Traceability
Assessment pages 2–3: FR-01–10. Page 4: FR-14–15. Page 5: FR-12, FR-16, testing and UI quality. Source assessment is not to be committed publicly without authorization. Release gate: all required items pass, actual results recorded, no fabricated claims.
