# CI/CD & Stacked PR Workflow

- **CI (`.github/workflows/ci.yml`)**: Runs `quality` (Prisma validate/generate, ESLint, TypeScript), `backend_unit`, `frontend_unit`, `integration` (isolated PostgreSQL 16 service container + `prisma migrate deploy` + `test:api:int`), and `build` (`nest build` + `next build`).
- **Security (`.github/workflows/security.yml`)**: Runs `npm audit --audit-level=high`, Gitleaks secret scan, and CodeQL (`javascript-typescript`).
- **Docker (`.github/workflows/docker.yml`)**: Validates `compose.yaml` and builds `apps/api/Dockerfile` and `apps/web/Dockerfile`.
- **CD (`.github/workflows/cd.yml`)**: Runs on `main` only; applies `prisma migrate deploy` to Neon production, triggers Render and Vercel deploy hooks, and verifies `/health/ready` and web availability.
