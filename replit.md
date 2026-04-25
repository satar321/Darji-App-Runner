# دارجي (Darji)

Arabic mechanics directory web app for Maysan, Iraq. Connects drivers with trusted local mechanics.

## Architecture

Monorepo (pnpm workspaces) with two main artifacts:

- **artifacts/darji** — React 19 + Vite frontend (RTL Arabic, mobile-first). Pages:
  Home, Mechanics list, Mechanic detail, Public breakdown report, Login,
  Admin dashboard/mechanics/reports/staff (role-gated).
- **artifacts/api-server** — Express 5 + Drizzle ORM API. Routes mounted under `/api`:
  health, auth (Replit OIDC), storage (presigned uploads + serving),
  mechanics (CRUD + status), reports (public POST, staff GET/PATCH/DELETE),
  staff (owner-only role mgmt), stats (overview).

Shared libs:
- `lib/db` — Drizzle schema (sessions, users with role, mechanics, reports)
- `lib/api-spec` — OpenAPI source of truth + orval codegen
- `lib/api-zod` — Generated Zod validators + TS types
- `lib/api-client-react` — Generated TanStack Query hooks
- `lib/replit-auth-web` — `useAuth` hook for the frontend
- `lib/object-storage-web` — `ObjectUploader` (Uppy) + upload hook

## Roles
- First user to log in becomes `owner` (set in `routes/auth.ts#upsertUser`).
- `owner` can promote/demote between `supervisor` and `user` via `/admin/staff`.
- `supervisor` and `owner` can manage mechanics and reports.
- Role is read fresh from the DB on every authenticated request (in
  `middlewares/authMiddleware.ts`) so promotions take effect immediately.

## Object Storage
Photos (mechanic, breakdown report) are uploaded directly from browser to GCS via presigned PUT URLs. Public read served from `/api/storage/...`.

## Maps & Calls
- Embedded preview via OpenStreetMap iframe.
- "افتح بالخريطة" / "إرشادات" deep-link to Google Maps.
- Phone tap-to-call (`tel:`) and WhatsApp internet call (`wa.me`). `normalizePhone` strips leading 0 and prepends `964`.

## Workflow / Run
- `artifacts/api-server: API Server` — Express on port 8080
- `artifacts/darji: web` — Vite on port 21075
- After editing OpenAPI: `pnpm --filter @workspace/api-spec codegen` then `pnpm typecheck`.
- After schema changes: `pnpm db:push` (or `--force`).
