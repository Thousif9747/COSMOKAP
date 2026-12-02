# Acne / Skin-Health Survey App

Full-stack consent + interactive 20-question survey + doctor dashboard (per master prompt).

## Quick start (local, no Docker)

1. Start Postgres (via Docker if available, else local PG):
   ```
   docker compose up postgres -d
   ```
   Or set `DATABASE_URL` in `backend/.env` to your local Postgres.

2. Backend:
   ```
   cd backend
   cp ../.env .env        # or create backend/.env with DATABASE_URL
   npm install
   npx prisma generate
   npx prisma migrate dev --name init
   node prisma/seed.js
   npm run dev            # :4000
   ```

3. Frontend:
   ```
   cd frontend
   npm install
   npm run dev            # :5173 (proxies /api -> :4000)
   ```

## Docker (all 3 services)

```
cp .env.example .env
docker compose up --build
```
- Frontend: http://localhost:5173
- Backend: http://localhost:4000/api/health
- Logins (seeded): `admin@clinic.com / admin123` (super_admin), `doctor@clinic.com / doctor123` (doctor)

## Flows
- Participant: `/` → `/consent` → `/survey` → `/done` (autosaves per question, resumes via localStorage `session_id`)
- Doctor: `/admin/login` → `/admin` (table, filters, CSV/XLSX export, charts) → `/admin/responses/:sessionId`
- Super admin: `/admin/questions` (add/reorder/activate/delete + consent-text versioning)

## Notes
- Question bank: 20 seeded acne questions in `backend/prisma/seed.js` — edit freely via UI.
- `REQUIRE_IDENTITY=false` by default; set true to require name on consent.

## Shared storage with Supabase

Set SUPABASE_DATABASE_URL in backend/.env to the project’s Session pooler URI, with the query parameters schema=cosmokap and sslmode=require. If the URI already has query parameters, join additional ones with ampersands. Keep the cosmokap schema private in Supabase’s Data API settings. Set JWT_SECRET to a random value of at least 32 characters and configure the individual doctor and admin credentials shown in backend/.env.example.

From backend, with dependencies installed, run npm run supabase:generate, npm run supabase:setup, then npm run seed. This initializes a new database with the initial consent and question bank. Existing SQLite records require a separate migration.

Build the frontend with npm run build in frontend. To serve the website and API together, start the backend with FRONTEND_DIST pointing to frontend/dist. Locally, backend/start-website.ps1 serves them on loopback. For phones away from this PC, host that same web service behind HTTPS and use its website origin when building the APK. The database connection string belongs only on the backend.

The root Dockerfile builds the frontend and Express service into one container for a HTTPS host. Define SUPABASE_DATABASE_URL and JWT_SECRET on the host. Initialize the remote schema and seed once before starting the hosted service. Check /api/ready to verify database connectivity.
