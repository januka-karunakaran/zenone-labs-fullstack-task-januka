# Release Checklist

- [x] `npm run lint` passes
- [x] `npm run typecheck` passes
- [x] `npm run test` passes (API + Web)
- [x] `npm run test:api:int` passes against isolated Neon `dev` branch
- [x] `npm run build` passes
- [ ] Merge stacked PRs `#6` → `#15` into `main`
- [ ] Configure GitHub `production` environment secrets (`DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `RENDER_DEPLOY_HOOK_URL`, `VERCEL_DEPLOY_HOOK_URL`)
- [ ] Verify live Render + Vercel URLs and run Playwright E2E smoke
