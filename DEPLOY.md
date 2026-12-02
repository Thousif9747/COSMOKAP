# Deploy to Vercel Services + Neon (live, works on mobile)

## Architecture

This repo deploys as **one Vercel project with two services**:

| Service | Root | Public path | Notes |
| --- | --- | --- | --- |
| `frontend` | `frontend/` | `/` (catch-all) | Vite SPA. Deep links (`/admin/login`, `/survey`) fall back to `index.html`. |
| `backend` | `backend/` | `/api/*` | Express API. Receives the original `/api/...` path, so its routes are unchanged. |

`vercel.json` contains the top-level rewrites that expose both services. The
frontend declares a `service` binding to `backend` as `BACKEND_URL`, used by
`vercel dev` for the local `/api` proxy. In production the browser uses the
public `/api/*` route; no hardcoded hostname is involved.

## 1. Vercel import

- Import `Thousif9747/COSMOKAP` into a Vercel project.
- Keep **Root Directory** as the repository root (`./`). Vercel will detect the
  `services` config in `vercel.json`.
- Do **not** import `frontend/` or `backend/` as separate projects.

## 2. Environment variables (shared by both services)

Vercel → Project → Settings → Environment Variables → add for Production:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Neon **pooled** URL, e.g. `postgresql://user:pass@ep-xxx-pooler.region.aws.neon.tech/db?sslmode=require&connection_limit=1` |
| `JWT_SECRET` | Random string of **at least 32 characters** |
| `BOOTSTRAP_SECRET` | Another random string (used once to seed the live DB) |
| `SEED_DOCTOR_EMAIL` | Doctor login email |
| `SEED_DOCTOR_PASSWORD` | Doctor password (8+ chars) |
| `SEED_ADMIN_EMAIL` | Admin login email (must differ from doctor email) |
| `SEED_ADMIN_PASSWORD` | Admin password (8+ chars) |
| `SEED_EXTRA_EMAIL` | `Dermat@119` — extra super-admin login |
| `SEED_EXTRA_PASSWORD` | `manju@116` — change after first deploy if desired |
| `REQUIRE_IDENTITY` | `false` (or `true` to require a name on consent) |

`VITE_API_URL` is **not** needed: the frontend calls `/api/*` on its own domain
and Vercel routes that to the backend service. Do not set `BACKEND_URL` yourself
— Vercel injects it from the binding.

If an old `SUPABASE_DATABASE_URL` variable exists, remove it.

## 3. Build behaviour

- **backend**: `npm install`, then `npm run vercel:build` (generates the Linux
  Prisma client from `prisma/schema.postgresql.prisma` and runs `prisma db push`
  against `DATABASE_URL`, creating the tables in Neon on the first deploy).
- **frontend**: `npm install`, then `npm run build` → `frontend/dist`.

## 4. Tables

The backend build runs `prisma db push`, so the tables are created automatically
during deployment. If you prefer doing it manually, set `DATABASE_URL` in
`backend/.env` and run `npm.cmd run postgres:setup` locally.

## 5. Deploy and seed

Deploy/Redeploy in Vercel. After it is ready, seed logins once:

```bash
curl -X POST https://YOUR-APP.vercel.app/api/bootstrap \
  -H "x-bootstrap-secret: YOUR_BOOTSTRAP_SECRET"
```

Returns `{"ok":true,...}`. The endpoint is disabled unless `BOOTSTRAP_SECRET`
is set and is rate limited. Re-run it after changing any `SEED_*` password.

## 6. Log in / verify

- `GET /api/health` → `{"ok":true}`
- `GET /api/ready` → `{"ok":true}` (Neon reachable)
- `GET /api/questions/active` → question list
- `https://YOUR-APP.vercel.app/admin/login` → `Dermat@119` / `manju@116`

The username can be the full email or just the part before `@` (e.g. `Dermat`).
`Dermat@119` and `admin` are super admins; `doctor` gets the doctor dashboard.

## Local development

- **Simple local dev:** `cd backend && npm run dev` (port 4000) and
  `cd frontend && npm run dev` (port 5173, proxies `/api` to `http://localhost:4000`).
- **Services mode locally:** run `vercel dev` (or `vercel dev --local`) at the
  repo root. It starts both services and injects `BACKEND_URL` automatically;
  the Vite proxy uses it instead of localhost.

## Notes

- SQLite `backend/prisma/dev.db` is only for offline local demos.
- `backend/generated/` and `frontend/dist` are gitignored and rebuilt by Vercel.
- The root `Dockerfile` and `docker-compose.yml` remain for container hosting;
  they are not used by the Vercel services deployment.
