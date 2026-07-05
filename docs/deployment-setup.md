# Deploying CivicConnect (Frontend + Backend + Database)

The project now has three real tiers instead of one localStorage-only frontend:

| Tier | Technology | Where it lives |
|---|---|---|
| Frontend | Static HTML/CSS/JS (unchanged pages) | Deployed on **Vercel** |
| Backend | Node.js serverless functions in `/api` | Deployed on **Vercel** (same project) |
| Database | Postgres table `complaints` | Hosted on **Supabase** |

The frontend never talks to Supabase directly — it calls `/api/complaints`, and those serverless functions are the only thing holding the Supabase key. This keeps the database credentials off the browser.

## 1. Create the Supabase project

1. Go to supabase.com and create a new project (free tier is enough).
2. Open **SQL Editor** → paste the contents of [`supabase/schema.sql`](../supabase/schema.sql) → Run. This creates the `complaints` table and inserts 5 sample complaints.
3. Go to **Project Settings → API** and copy two values:
   - **Project URL** → this is `SUPABASE_URL`
   - **`service_role` secret key** (not the `anon` key) → this is `SUPABASE_SERVICE_ROLE_KEY`

The service role key bypasses row-level security and must never be shipped to the browser — it's only used inside the `/api` functions, which run on the server.

## 2. Push the project to GitHub

Vercel deploys from a Git repo:

```bash
git init
git add .
git commit -m "Add backend + database"
git branch -M main
git remote add origin <your-empty-github-repo-url>
git push -u origin main
```

## 3. Deploy on Vercel

1. Go to vercel.com → **Add New Project** → import the GitHub repo.
2. Vercel auto-detects the static files + the `/api` folder — no build settings needed.
3. Before deploying, add two **Environment Variables** (Project Settings → Environment Variables):
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Click **Deploy**. Vercel gives you a live URL like `https://civicconnect-xyz.vercel.app` — that's the link to hand to your professor.

## 4. Running it locally (optional, for development)

```bash
npm install -g vercel   # one-time
cp .env.example .env    # then fill in your real Supabase values
vercel dev              # serves the static pages AND /api functions together
```

Opening the site with a plain "Live Server" extension will **not** work anymore, because `/api/complaints` needs the serverless runtime — always use `vercel dev` locally.

## What changed in the code

- `script.js` no longer reads/writes `localStorage` for complaints. Every complaint action (`load`, `create`, `update status`, `delete`) now calls one of `apiGetComplaints()`, `apiCreateComplaint()`, `apiUpdateComplaintStatus()`, `apiDeleteComplaint()` in `script.js`, which `fetch()` the `/api/complaints` endpoints.
- Login is unchanged — still a demo role-selection stored in `localStorage`, per the project brief ("No authentication is required").
- `api/complaints.js` handles `GET` (list) and `POST` (create).
- `api/complaints/[id].js` handles `PATCH` (update status) and `DELETE`.
- Both files use the Supabase service-role client in `api/_lib/supabase.js` to read/write the `complaints` table.

## What to say in viva

> "We moved from a single-tier app that faked persistence with localStorage to a proper 3-tier architecture. The frontend calls our own REST API (`/api/complaints`), built as Vercel serverless functions in Node.js. Those functions are the only part of the system that holds database credentials, and they talk to a Postgres database hosted on Supabase. This is the same request flow a production web app uses — browser → API → database — just running on free-tier infrastructure."
