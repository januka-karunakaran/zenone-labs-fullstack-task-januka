

## Dependency Security Audit (2026-12-02)
- **`npm audit`**: 28 vulnerabilities (2 critical, 5 high, 21 moderate).
- **`npm audit --omit=dev`**: 6 vulnerabilities (0 critical, 5 high, 1 moderate).
- **Critical (`vitest` / `tinypool`)**: Dev-only test runner (`vitest@3.2.7`); remediation requires `vitest@5.1.2` (major breaking change). Not shipped in production.
- **High (`prisma`, `@prisma/config`, `deepmerge-ts`, `effect`)**: Prisma CLI/config tooling (`prisma@6.19.3`); remediation requires `prisma@7.10.1` (major breaking change).
- **High (`postcss` via `next@15.5.29`)**: Build-time CSS processing only; remediation requires `next@16.4.6` (major breaking change). No untrusted user CSS is processed at runtime.

### Advisory Breakdown (Verified 2026-12-02)
- **Critical (2, dev-only)**: `tinypool` (`<=2.1.1`, `GHSA-5gmw-xhrv-c9v3`, `GHSA-85c8-ppgw-ccpr`) via `vitest@3.2.7`. Fix requires `vitest@5.1.2` (breaking major upgrade).
- **High (5)**:
  - `deepmerge-ts` (`<8.0.0`, `GHSA-ggr8-5vv4-36mx`) and `effect` (`<=3.22.0`, `GHSA-7589-6fvf-x4pw`) via `@prisma/config` / `prisma@6.19.3`. Fix requires `prisma@7.10.1` (breaking major upgrade).
  - `postcss` (`<=8.5.22`, `GHSA-qx2v-qp2m-jg93`, `GHSA-6g55-p6wh-862q`, `GHSA-fxqj-rqcc-2cmp`, `GHSA-r28c-9q8g-f849`) via `next@15.5.29`. Fix requires `next@16.4.6` (breaking major upgrade).
- **Moderate (21, dev/build tooling)**: `@vitest/mocker` (`GHSA-82fw-gwwq-j7x9`, `GHSA-qxg6-89mg-rqv8`), `glob` (`GHSA-3g3m-2fjr-6pw4`, `GHSA-qxr8-q827-836c`), and `minimatch` (`GHSA-g3hv-75wg-m249`, `GHSA-c859-jr93-m5j4`) via `jest` / `@nestjs/cli`.
