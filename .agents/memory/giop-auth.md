---
name: GIOP full-stack auth
description: JWT + bcrypt auth setup for GIOP Healthcare platform — roles, schema, token flow.
---

## Auth setup

- JWT signed with `process.env.SESSION_SECRET` (falls back to hardcoded string), 7-day expiry.
- bcrypt SALT_ROUNDS = 12, using `bcrypt` package (approved build script via `pnpm approve-builds`).
- `usersTable` in `lib/db/src/schema/users.ts` with `roleEnum` pgEnum (patient/doctor/hospital/lab/pharmacy/ambulance/admin).
- Routes: POST /api/auth/register, POST /api/auth/login, GET /api/auth/me (protected).
- `requireAuth` middleware in `artifacts/api-server/src/middlewares/requireAuth.ts` — reads Bearer token.
- Frontend stores JWT in localStorage key `giop_token`, wires it via `setAuthTokenGetter` from `@workspace/api-client-react`.

## Key pitfall

After adding new exports to `lib/db/src/schema/`, run `pnpm run typecheck:libs` before typechecking leaf packages — stale declarations cause false "no exported member" errors.

**Why:** tsc --build caches lib output; leaf packages see the old .d.ts until libs are rebuilt.

**How to apply:** Any time lib/db/src/schema/ or lib/api-zod/ changes, run typecheck:libs first.
