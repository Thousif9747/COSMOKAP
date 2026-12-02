# Deploy to Vercel + Neon (live, works on mobile)

## 1. Vercel project settings

Import the repo, then set **Root Directory** to the folder that contains
`frontend/`, `backend/`, `vercel.json` and `api/` (the inner `doctor app` folder).

`vercel.json` already provides the build/install commands, output directory,
SPA fallback and the `/api/*` rewrite. No extra config is needed.

## 2. Environment variables (Vercel → Project → Settings → Environment Variables)

Add these for **Production** (and Preview if you want it there too):

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Your Neon **pooled** connection string, e.g. `postgresql://user:pass@ep-xxx-pooler.region.aws.neon.tech/db?sslmode=require&connection_limit=1` |
| `JWT_SECRET` | Random string of **at least 32 characters** |
| `SEED_DOCTOR_EMAIL` | Doctor login email, e.g. `doctor@clinic.com` |
| `SEED_DOCTOR_PASSWORD` | Doctor password (8+ chars, 12+ recommended) |
| `SEED_ADMIN_EMAIL` | Admin login email, e.g. `admin@clinic.com` — must differ from doctor email |
| `SEED_ADMIN_PASSWORD` | Admin password (8+ chars, 12+ recommended) |
| `SEED_EXTRA_EMAIL` | `Dermat@119` — extra super-admin login |
| `SEED_EXTRA_PASSWORD` | `manju@116` — change this after the first deploy if you want |
| `BOOTSTRAP_SECRET` | Another random string (used once to seed the live DB) |
| `REQUIRE_IDENTITY` | `false` (or `true` to require name on consent) |

`VITE_API_URL` is intentionally **not** needed: the frontend and API share one
Vercel domain and the rewrite in `vercel.json` routes `/api/*` to the function.

> If you still have a `SUPABASE_DATABASE_URL` variable set on Vercel, remove it.
> Otherwise the app will keep using the old Supabase database.

## 3. Create the tables on Neon

Do this **once**, from your local machine (needs Node + npm installed):

```bash
cd backend
# put the Neon pooled URL in backend/.env as DATABASE_URL first
npm install
npm run postgres:setup     # db push + seed doctor/admin/consent/questions
```

If you cannot run that locally, skip to step 4 — the bootstrap endpoint seeds
the accounts, assuming the tables already exist in your Neon database.

## 4. Seed logins on the live site (once)

After the first deploy, call the bootstrap endpoint with the secret you set:

```bash
curl -X POST https://YOUR-APP.vercel.app/api/bootstrap \
  -H "x-bootstrap-secret: YOUR_BOOTSTRAP_SECRET"
```

It creates/updates the doctor and admin accounts from the `SEED_*` variables and
adds the consent text + questions if they are missing. It returns
`{"ok":true,...}`. The endpoint is disabled unless `BOOTSTRAP_SECRET` is set,
and is rate limited. You can safely call it again after changing passwords.

## 5. Log in

Open `https://YOUR-APP.vercel.app/admin/login`.

- Use the full `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`, or just the part
  before `@` as the username (e.g. `admin`).
- `admin` and `Dermat@119` are super admins (full panel + question editor);
  `doctor` gets the doctor dashboard.
- You can log in with the full email or just the username before `@`
  (e.g. `Dermat`).

## 6. Verify

- `GET /api/health` → `{"ok":true}`
- `GET /api/ready` → `{"ok":true}` (Neon reachable)
- `GET /api/questions/active` → question list
- Deep links like `/admin/login` and `/survey` reload correctly on mobile.

## Local development with Neon

In `backend/.env`:

```
DATABASE_URL="postgresql://...pooler...?sslmode=require&connection_limit=1"
JWT_SECRET="a-long-random-secret-with-at-least-32-characters"
```

Remove/comment `SUPABASE_DATABASE_URL`. Then run `npm run postgres:setup`
once and `npm run dev`. Frontend: `cd frontend && npm run dev` (port 5173,
proxies `/api` to 4000).

## Notes

- The SQLite `backend/prisma/dev.db` is only for offline local demos.
- Prisma clients are generated during the Vercel build for Linux; don't commit
  `backend/generated/` (it is gitignored).
- All login data is read from your own Neon DB; no credentials are hard-coded.
