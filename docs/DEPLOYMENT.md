# Deployment Guide

- **Database**: Neon PostgreSQL (`production` branch) with pooled `DATABASE_URL` (`-pooler`, `sslmode=require`) for runtime and `DATABASE_URL_UNPOOLED` for `prisma migrate deploy`.
- **Backend (Render)**: `render.yaml` builds `@taskflow/api` and runs `node apps/api/dist/main.js` with `NODE_ENV=production`, `TRUST_PROXY=true`, `APP_ORIGIN`, `CSRF_SECRET`, `DATABASE_URL`, `DATABASE_URL_UNPOOLED`.
- **Frontend (Vercel)**: `apps/web` (`vercel.json`) with server-only `API_ORIGIN` pointing to the Render API URL. Same-origin `/api/[...path]` proxy forwards cookies and CSRF headers.
