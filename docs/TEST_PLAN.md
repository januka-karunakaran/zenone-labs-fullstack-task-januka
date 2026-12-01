# Test and release plan
Use isolated PostgreSQL test database, never production credentials. Real integration tests for database constraints and authorization, not mocks alone. CI runs lint, typecheck, unit, integration, production builds and browser smoke tests with local database. Report actual test counts and failures.

| ID | Test | Expected |
|---|---|---|
| T01 | Valid signup/login | USER created; cookie issued; profile safe |
| T02 | Invalid and duplicate registration incl concurrent duplicate | 400/409, one record |
| T03 | Wrong password, rate limiting | generic 401, 429 at configured threshold |
| T04 | Missing, expired, revoked and forged session | 401 |
| T05 | Logout then reuse captured token | 401 |
| T06 | Missing/wrong CSRF and disallowed Origin | 403, no mutation |
| T07 | Full task CRUD and all status transitions | correct persisted data |
| T08 | Two users; foreign ID read/update/delete/status | 404 and unchanged original |
| T09 | Inject role/userId, unknown DTO fields | 400, no privilege change |
| T10 | Invalid dates, UUID, status, oversized values | 400 |
| T11 | Search/filter/sort/page combinations | only own records, stable order, correct total |
| T12 | Dashboard totals, zero tasks, overdue/completed | correct unpaginated aggregates |
| T13 | USER admin access; admin safe output | 403 / safe response if implemented |
| T14 | SQL-like and HTML input | no SQL execution or script rendering |
| T15 | Mobile/desktop keyboard flow, loading/error/empty | accessible usable UI |
| T16 | Browser signup/login/CRUD/reload/logout | full end-to-end pass |
| T17 | Docker fresh build/start/migrate | reproducible local stack |
| T18 | Production smoke, cookie proxy, data after restart | live and persistent |
| T19 | Warm list benchmark, 10 concurrent clients | record p50/p95/error rate; target p95 <500ms, report actual |
| T20 | Cold-start behavior and retry UX | honest loading/retry, record actual duration |

Benchmark synthetic dataset locally (e.g. 1000 tasks for one test user); use limited approved production smoke only, no load test shared free infrastructure without permission. Record hardware, dataset, concurrency, duration, warm/cold, command, commit SHA and results. Coverage focus on security-critical branches; do not invent percentages. Test date-only behavior in UTC and Asia/Colombo. Scan dependency audit, secrets, git diff; triage issues rather than blanket audit fix --force. Verify public demo has only synthetic data; do not publish admin credentials. Check clean clone instructions, public URLs, Swagger, README and all required endpoints. Any failing mandatory test blocks release.
