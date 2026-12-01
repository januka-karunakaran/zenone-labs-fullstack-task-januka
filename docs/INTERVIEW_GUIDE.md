# Candidate Interview Guide

1. **Why opaque DB sessions over JWT refresh tokens?** Immediate server-side revocation on logout, no token-rotation race conditions, and `HttpOnly` + `SameSite=Lax` cookies keep tokens out of `localStorage`.
2. **How is CSRF prevented?** Every mutation checks `Origin` against `APP_ORIGIN`; authenticated mutations also require `X-CSRF-Token` (HMAC-SHA256 bound to `sessionId`).
3. **How is IDOR prevented?** `userId` comes only from `req.user.id`, and `updateMany`/`deleteMany` scope by `{ id, userId }`, returning `404` when `count === 0`.
4. **Why `DATABASE_URL` + `DATABASE_URL_UNPOOLED`?** Runtime uses Neon's `-pooler` (PgBouncer); Prisma migrations use the direct endpoint to avoid transaction-pooling prepared-statement conflicts.
