# Security Architecture

- **Password Hashing**: Argon2id (`memoryCost: 19456`, `timeCost: 2`, `parallelism: 1`) via `argon2`, without trimming passwords; dummy verification on unknown-email logins.
- **Sessions**: 32-byte `crypto.randomBytes` opaque tokens stored as SHA-256 hex hashes in PostgreSQL `sessions` with 24h expiry and `revokedAt` revocation.
- **Cookies**: `httpOnly: true`, `sameSite: 'lax'`, `path: '/'`, host-only (no `Domain`), `secure: true` in `production`.
- **Origin & CSRF**: All mutating requests validate `Origin` against `APP_ORIGIN`. Authenticated mutations require `X-CSRF-Token` (HMAC-SHA256 bound to `sessionId`, verified via `timingSafeEqual`).
- **Ownership & RBAC**: All task queries and mutations scope to `req.user.id` (`updateMany`/`deleteMany` returning `404` on 0 rows). Admin routes require `Role.ADMIN` via `RolesGuard`.
- **Headers & Validation**: `helmet`, strict CORS, `@nestjs/throttler`, `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })`, and `GlobalHttpExceptionFilter` error redaction.
