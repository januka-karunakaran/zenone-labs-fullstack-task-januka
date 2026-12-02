

## Dependency Security Audit (2026-12-02)
- **`npm audit`**: 28 vulnerabilities (2 critical, 5 high, 21 moderate).
- **`npm audit --omit=dev`**: 6 vulnerabilities (0 critical, 5 high, 1 moderate).
- **Critical (`vitest` / `tinypool`)**: Dev-only test runner (`vitest@3.2.7`); remediation requires `vitest@5.1.2` (major breaking change). Not shipped in production.
- **High (`prisma`, `@prisma/config`, `deepmerge-ts`, `effect`)**: Prisma CLI/config tooling (`prisma@6.19.3`); remediation requires `prisma@7.10.1` (major breaking change).
- **High (`postcss` via `next@15.5.29`)**: Build-time CSS processing only; remediation requires `next@16.4.6` (major breaking change). No untrusted user CSS is processed at runtime.
