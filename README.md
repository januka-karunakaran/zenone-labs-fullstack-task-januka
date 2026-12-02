# TaskFlow

Personal task management web application built for the ZenOne Labs full-stack internship assessment.

## Stack

- **Frontend (`apps/web`)**: Next.js (App Router, TypeScript), Tailwind CSS, React Hook Form, Zod, TanStack Query
- **Backend (`apps/api`)**: NestJS (TypeScript), Prisma ORM, PostgreSQL, Argon2id, class-validator, Swagger/OpenAPI
- **Local Infrastructure**: Docker Compose (PostgreSQL 16)
- **Testing**: Jest + Supertest (backend unit/integration), Vitest + Testing Library (frontend unit)

## Repository Layout

```text
apps/
  web/                # Next.js frontend + same-origin /api proxy
  api/                # NestJS REST API + Prisma schema/migrations
docker/               # Local PostgreSQL initialization scripts
docs/                 # SRS, architecture, API contract, test plan, roadmap
DESIGN.md             # Provisional functional UI design guidelines
compose.yaml          # Local PostgreSQL service
.env.example          # Safe environment variable template
```

## Local & Neon Database Setup

### Prerequisites

- Node.js 24 LTS (or >= 20 LTS) and npm
- Docker Desktop (for local PostgreSQL via Docker Compose) or a Neon PostgreSQL project (`neon` CLI)

### 1. Configure environment

```bash
cp .env.example .env
```

Generate a local `CSRF_SECRET` (at least 32 characters):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

For Neon PostgreSQL, `neon init` / `neon deploy` writes `.env.local` with:
- `DATABASE_URL` (pooled `-pooler` connection string with `sslmode=require` for application runtime)
- `DATABASE_URL_UNPOOLED` (direct unpooled connection string with `sslmode=require` for Prisma migrations)

### 2. Start Local PostgreSQL (Optional Local Parity)

```bash
docker compose up -d
```

### 3. Install dependencies and run migrations

```bash
npm ci
npm run prisma:generate
# On an isolated development branch / local database only:
# npm run prisma:migrate:dev --workspace=@taskflow/api
# On Neon production (never run migrate dev or reset on production):
npm run prisma:migrate:deploy --workspace=@taskflow/api
```

### 4. Run development servers

```bash
npm run dev
```

- Frontend (via same-origin `/api` proxy): `http://localhost:3000`
- Backend API (direct): `http://localhost:4000`
- Health endpoints: `GET /health` and `GET /health/ready`
- OpenAPI / Swagger UI: `GET /docs`

## Workspace Scripts

- `npm run lint` — lint frontend and backend
- `npm run typecheck` — TypeScript check across workspaces
- `npm run build` — production build for frontend and backend
- `npm run test` — run workspace test suites

## Documentation

- [Software Requirements Specification](docs/SRS.md)
- [Architecture & Security Contract](docs/ARCHITECTURE.md)
- [REST API Contract](docs/API.md)
- [Test & Release Plan](docs/TEST_PLAN.md)
- [Roadmap & Git Workflow](docs/ROADMAP.md)
- [Provisional Design Guidelines](DESIGN.md)


## Windows-Compatible Prisma Commands
Because `DATABASE_URL` and `DATABASE_URL_UNPOOLED` are stored in `.env.local`, always run Prisma commands through the workspace scripts (which invoke `apps/api/scripts/with-env.mjs`) rather than raw `npx prisma`:

```powershell
npm run prisma:validate --workspace=@taskflow/api
npm run prisma:generate --workspace=@taskflow/api
npm run prisma:migrate:status --workspace=@taskflow/api
```


## Docker Compose Commands
- **Start PostgreSQL only**: `docker compose up -d postgres`
- **Start full application stack**: `docker compose up -d --build`
- **Apply migrations**: `docker compose exec api npx prisma migrate deploy --schema=apps/api/prisma/schema.prisma`
- **Check container health**: `docker compose ps`
- **View logs**: `docker compose logs -f api web postgres`
- **Stop containers (preserving database volume)**: `docker compose stop`
