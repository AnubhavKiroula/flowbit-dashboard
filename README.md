# Flowbit Dashboard Backend + AI Integration

This monorepo provides a production-ready backend (Express + Prisma + PostgreSQL), a Python FastAPI AI layer (Vanna-style using Groq for SQL generation), and seed data for the provided Next.js frontend.

- apps/web: Next.js frontend (prebuilt; do not modify)
- apps/api: Node.js Express API in TypeScript with Prisma
- apps/services/vanna: FastAPI app generating SQL via Groq and executing against Postgres
- apps/data/Analytics_Test_Data.json: seed data used by prisma seed

## Prerequisites
- Node.js 18+
- Python 3.10+
- PostgreSQL 14+

## Environment variables
Create `.env` files from the provided examples.

apps/api/.env
- DATABASE_URL=postgresql://user:pass@host:5432/dbname
- PORT=4000
- VANNA_API_BASE_URL=http://localhost:8000
- VANNA_API_KEY=

apps/services/vanna/.env
- DATABASE_URL=postgresql+psycopg://user:pass@host:5432/dbname
- GROQ_API_KEY={{GROQ_API_KEY}}
- PORT=8000
- ALLOW_ORIGINS=*

Frontend expects:
- NEXT_PUBLIC_API_BASE=/api
- NEXT_PUBLIC_APP_URL=https://yourapp.vercel.app

## Database schema (3NF)
Tables: vendors, customers, invoices, line_items, payments.
Relationships:
- vendors 1—* invoices
- customers 1—* invoices
- invoices 1—* line_items
- invoices 1—* payments

See `apps/api/prisma/schema.prisma`.

## Setup: API
```bash
# from repo root
cd apps/api
npm install
npm run prisma:generate
npm run prisma:migrate
npm run db:seed
npm run dev
```
API runs on http://localhost:4000

### Endpoints
- GET /stats → { spend, invoices, uploads, avgValue }
- GET /invoice-trends → [{ ym, invoice_count, total_spend }]
- GET /vendors/top10 → [{ vendor_id, name, total_spend }]
- GET /category-spend → [{ category, total_spend }]
- GET /cash-outflow → [{ ym, projected_outflow, paid }]
- GET /invoices?page=1&perPage=20&search=&status=&category=
- POST /chat-with-data { query } → proxies to AI service

## Setup: Vanna AI service
```bash
cd apps/services/vanna
python -m venv .venv && source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```
Health: GET /health
Ask: POST /ask { question, limit } → { sql_query, result_table, chart_type }

### AI flow
1) Frontend → apps/api POST /chat-with-data { query }
2) apps/api → apps/services/vanna /ask
3) Vanna service uses Groq to generate SQL against live DB schema, executes safely (SELECT-only), returns JSON
4) Frontend renders table/chart based on `chart_type`

## Seeding
`apps/data/Analytics_Test_Data.json` is normalized. Seed script upserts vendors/customers by unique name and inserts invoices with line_items and payments.

Run again anytime: `npm run db:seed`

## ER Diagram
Option A (dbdiagram.io): paste `schema.prisma` into https://dbdiagram.io/d with dialect Prisma and export PNG to `docs/er_diagram.png`.

Option B (generator): add prisma-erd-generator to schema and `npm i -D prisma-erd-generator`, then `npx prisma generate` to output PNG.

## Live Demo Links
- **Frontend Dashboard**: https://flowbit-dashboard-web.vercel.app
- **Backend API**: https://diligent-warmth-production.up.railway.app
- **Vanna AI Service**: https://flowbit-vanna-akx8.onrender.com

## Demo Video
A 3-minute demo video showcasing the dashboard functionality is available at: [Add video link here after recording]

### Environment Variables
**Frontend (Vercel):**
- NEXT_PUBLIC_API_BASE: https://diligent-warmth-production.up.railway.app

**Backend (Railway):**
- DATABASE_URL: [Supabase PostgreSQL connection string]
- VANNA_API_BASE_URL: https://flowbit-vanna-akx8.onrender.com
- PORT: 10000

**Vanna Service (Render):**
- DATABASE_URL: [Supabase PostgreSQL connection string - psycopg format]
- GROQ_API_KEY: [Your Groq API key]
- ALLOW_ORIGINS: *
- PORT: 8000

## Known Issues
- AI chat feature is currently using simulated responses due to Vanna service deployment issues. The backend integration is complete, but the AI service requires additional debugging for production use.

## Notes
- The API uses Prisma decimal fields; values are serialized as numbers in responses.
- The Vanna service blocks non-SELECT SQL and enforces LIMIT to mitigate risk.
- "uploads" in /stats uses invoice count as a proxy (adjust if you add an uploads table).
