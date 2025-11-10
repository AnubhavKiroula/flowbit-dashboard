# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Quick start (local development)

Monorepo layout (npm workspaces):
- apps/web: Next.js frontend
- apps/api: Express + Prisma API (PostgreSQL)
- apps/services/vanna: FastAPI service that generates SQL via Groq and executes it against Postgres
- apps/data/Analytics_Test_Data.json: seed data consumed by the API seed script

Prereqs: Node 18+, Python 3.10+, PostgreSQL 14+.

### Environment
- Copy `apps/api/.env.example` → `apps/api/.env` and set:
  - DATABASE_URL=postgresql://user:pass@host:5432/dbname
  - PORT=4000
  - VANNA_API_BASE_URL=http://localhost:8000
  - VANNA_API_KEY=
- Create `apps/services/vanna/.env` with:
  - DATABASE_URL=postgresql+psycopg://user:pass@host:5432/dbname
  - GROQ_API_KEY={{GROQ_API_KEY}}
  - PORT=8000
  - ALLOW_ORIGINS=*
- Create `apps/web/.env.local` with:
  - NEXT_PUBLIC_API_BASE=http://localhost:4000
  - NEXT_PUBLIC_APP_URL=http://localhost:3000

Important: Do not set `NEXT_PUBLIC_API_BASE` to `/api` unless you have an external reverse-proxy rule to forward it to the backend. In this repo the web app’s API routes proxy to `NEXT_PUBLIC_API_BASE`; using `/api` will recurse on itself.

### Install deps
You can use npm workspaces (as committed) or pnpm (lockfiles exist under apps/*).

- Using npm workspaces (from repo root):
  - npm i --workspace apps/api
  - npm i --workspace apps/web
- Using pnpm (inside each app):
  - cd apps/api && pnpm i
  - cd apps/web && pnpm i

### Database (Prisma)
From `apps/api`:
- Generate client: `npm run prisma:generate`
- Create/apply migrations (dev): `npm run prisma:migrate`
- Apply in prod/CI: `npm run prisma:deploy`
- Seed database: `npm run db:seed`

### Run services
- API (dev):
  - From `apps/api`: `npm run dev` (ts-node-dev on port 4000)
- Web (dev):
  - From `apps/web`: `npm run dev` (Next.js on port 3000)
- Vanna AI service (dev):
  - cd `apps/services/vanna`
  - python -m venv .venv && .venv\Scripts\activate (Windows) or `source .venv/bin/activate` (Unix)
  - `pip install -r requirements.txt`
  - `uvicorn main:app --host 0.0.0.0 --port 8000`

Health checks:
- API: GET http://localhost:4000/health → { ok: true }
- Vanna: GET http://localhost:8000/health → { ok: True }

### One-shot local setup (Windows)
`tools/setup_env_and_start.ps1` writes `.env` files for API and Vanna, runs Prisma generate/migrate/seed, and starts both services in the background (logs saved under each app). It expects two process env vars:
- `FLOWBIT_DB_RAW` (postgresql://…)
- `FLOWBIT_GROQ_KEY` (Groq API key)

Usage (PowerShell):
- `$env:FLOWBIT_DB_RAW='postgresql://user:pass@host:5432/dbname'`
- `$env:FLOWBIT_GROQ_KEY='{{GROQ_API_KEY}}'`
- `./tools/setup_env_and_start.ps1`

## Commands you’ll use often

- API
  - Dev: `npm --workspace apps/api run dev`
  - Build: `npm --workspace apps/api run build` → `npm --workspace apps/api run start`
  - Prisma client: `npm --workspace apps/api run prisma:generate`
  - Migrate (dev): `npm --workspace apps/api run prisma:migrate`
  - Migrate (deploy): `npm --workspace apps/api run prisma:deploy`
  - Seed: `npm --workspace apps/api run db:seed`
  - Lint: none configured (script prints placeholder)

- Web
  - Dev: `npm --workspace apps/web run dev`
  - Build: `npm --workspace apps/web run build`
  - Start: `npm --workspace apps/web run start`
  - Lint: `npm --workspace apps/web run lint`

- Vanna
  - Dev: `uvicorn main:app --host 0.0.0.0 --port 8000` (from `apps/services/vanna` with venv active)

Note: There is no automated test suite configured in this repository.

## High-level architecture

- Frontend (apps/web)
  - Next.js (App Router) with shadcn/ui + Tailwind components under `components/`.
  - Server routes under `app/api/*` act as thin proxies to the backend API using `NEXT_PUBLIC_API_BASE`.
  - Pages for dashboard and “Chat with Data”. Charts use Recharts.

- Backend API (apps/api)
  - Express app (see `src/app.ts`) mounts routers:
    - `/stats` → overall metrics
    - `/invoice-trends` → monthly count + spend
    - `/category-spend` → spend grouped by category
    - `/vendors` (top 10 by spend exposed via router)
    - `/cash-outflow` → projected vs paid by month
    - `/invoices` → paginated + filterable list
    - `/chat-with-data` → proxy to Vanna `/ask`
  - Prisma models (PostgreSQL): vendors, customers, invoices, line_items, payments (3NF). Decimal amounts are serialized to numbers in responses.
  - Seed script (`apps/api/scripts/seed.ts`) idempotently upserts vendors/customers and inserts invoices, line items, and payments from `apps/data/Analytics_Test_Data.json`.

- AI service (apps/services/vanna)
  - FastAPI app exposing:
    - `GET /health`
    - `POST /ask` → body: `{ question, limit }`, returns `{ sql_query, result_table, chart_type }`.
  - Uses Groq to generate read-only SELECT SQL from the live database schema, enforces a LIMIT, executes against Postgres, and infers a chart type from the result shape.

- Data flow ("Chat with Data")
  1) Web → API (`/chat-with-data`)
  2) API → Vanna (`/ask`)
  3) Vanna: generate SQL → run on Postgres → return JSON
  4) API → Web: forward structured response for rendering

## Deployment notes

- Frontend (Vercel): set `NEXT_PUBLIC_API_BASE` to your deployed API base URL.
- Backend API (Railway/Render/etc.): set `DATABASE_URL`, `VANNA_API_BASE_URL`, `PORT`.
- Vanna (Render/Railway/etc.): set `DATABASE_URL` (psycopg format), `GROQ_API_KEY`, `ALLOW_ORIGINS`, `PORT`.

## Gotchas and tips

- Ensure `NEXT_PUBLIC_API_BASE` points to the API host. Using `/api` without rewrites will make the web route handlers call themselves and hang.
- If Prisma migrate deploy fails due to shadow DB restrictions, the Windows script falls back to `prisma migrate diff` + `prisma db execute` to apply schema.
- There are two `services/vanna` folders in the repo; the active implementation used by the app is under `apps/services/vanna/`. Prefer that path for any changes.
