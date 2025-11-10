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

## Environment Variables
Create `.env` files in the respective directories.

### API (apps/api/.env)
- `DATABASE_URL=postgresql://user:pass@host:5432/dbname` - PostgreSQL connection string
- `PORT=4000` - Port for the API server
- `VANNA_API_BASE_URL=http://localhost:8000` - Base URL for the Vanna AI service
- `VANNA_API_KEY=` - Optional API key for Vanna service authentication

### Vanna AI Service (apps/services/vanna/.env)
- `DATABASE_URL=postgresql+psycopg://user:pass@host:5432/dbname` - PostgreSQL connection string (psycopg format)
- `GROQ_API_KEY={{GROQ_API_KEY}}` - API key for Groq LLM
- `PORT=8000` - Port for the Vanna service
- `ALLOW_ORIGINS=*` - CORS allowed origins

### Frontend (apps/web/.env.local)
- `NEXT_PUBLIC_API_BASE=http://localhost:4000` - Local API base URL (do not use `/api` unless you configure rewrites)
- `NEXT_PUBLIC_APP_URL=http://localhost:3000` - Local app URL

## Database Schema Overview (3NF)
The database follows Third Normal Form (3NF) with the following tables and relationships:

### Tables
- **vendors**: Stores vendor information (id, name, category, contact details).
- **customers**: Stores customer information (id, name, industry, contact details).
- **invoices**: Core table for invoices (id, invoice_number, vendor_id, customer_id, amount, status, dates, category).
- **line_items**: Invoice line items (id, invoice_id, description, quantity, unit_price, total_price).
- **payments**: Payment records (id, invoice_id, payment_date, payment_method, amount_paid).

### Relationships
- vendors 1—* invoices (one vendor can have many invoices)
- customers 1—* invoices (one customer can have many invoices)
- invoices 1—* line_items (one invoice can have many line items)
- invoices 1—* payments (one invoice can have many payments)

For a visual ER diagram, see `docs/ER_Diagram.png` or refer to `apps/api/prisma/schema.prisma`.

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

## API Documentation

### Base URL
The API runs on `http://localhost:4000` (or configured PORT).

### Endpoints

#### GET /health
Health check endpoint.
- **Response**: `{ "ok": true }`

#### GET /stats
Retrieves overall statistics.
- **Response Example**:
  ```json
  {
    "spend": 150000.50,
    "invoices": 250,
    "uploads": 250,
    "avgValue": 600.00
  }
  ```

#### GET /invoice-trends
Retrieves invoice trends over time.
- **Query Parameters**:
  - `months` (optional, default: 12): Number of months to look back.
- **Response Example**:
  ```json
  [
    {
      "ym": "2023-10",
      "invoice_count": 20,
      "total_spend": 12000.00
    }
  ]
  ```

#### GET /vendors/top10
Retrieves top 10 vendors by total spend.
- **Response Example**:
  ```json
  [
    {
      "vendor_id": 1,
      "name": "Vendor A",
      "total_spend": 50000.00
    }
  ]
  ```

#### GET /category-spend
Retrieves spend by category.
- **Response Example**:
  ```json
  [
    {
      "category": "Office Supplies",
      "total_spend": 30000.00
    }
  ]
  ```

#### GET /cash-outflow
Retrieves projected cash outflow vs. paid amounts.
- **Query Parameters**:
  - `months` (optional, default: 6): Number of months ahead.
- **Response Example**:
  ```json
  [
    {
      "ym": "2023-11",
      "projected_outflow": 25000.00,
      "paid": 20000.00
    }
  ]
  ```

#### GET /invoices
Lists invoices with pagination and filters.
- **Query Parameters**:
  - `page` (optional, default: 1): Page number.
  - `perPage` (optional, default: 20): Items per page.
  - `search` (optional): Search term for invoice number, vendor, or customer.
  - `status` (optional): Filter by invoice status (DRAFT, PENDING, OVERDUE, PAID, CANCELLED).
  - `category` (optional): Filter by category.
- **Response Example**:
  ```json
  {
    "page": 1,
    "perPage": 20,
    "total": 250,
    "items": [
      {
        "id": 1,
        "invoice_number": "INV-001",
        "vendor": "Vendor A",
        "customer": "Customer X",
        "amount": 1000.00,
        "status": "PAID",
        "issue_date": "2023-10-01T00:00:00.000Z",
        "due_date": "2023-10-15T00:00:00.000Z",
        "category": "Office Supplies",
        "line_item_count": 3,
        "payment_count": 1
      }
    ]
  }
  ```

#### POST /chat-with-data
Proxies natural language queries to the AI service for SQL generation and execution.
- **Request Body**:
  ```json
  {
    "query": "What is the total spend by category?"
  }
  ```
- **Response Example**:
  ```json
  {
    "sql_query": "SELECT category, SUM(amount) as total_spend FROM invoices GROUP BY category;",
    "result_table": [
      {
        "category": "Office Supplies",
        "total_spend": 30000.00
      }
    ],
    "chart_type": "bar"
  }
  ```

## Setup: Vanna AI service
```bash
cd apps/services/vanna
python -m venv .venv && source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```
Health: GET /health
Ask: POST /ask { question, limit } → { sql_query, result_table, chart_type }

## Explanation of “Chat with Data” Workflow

The "Chat with Data" feature allows users to query the database using natural language, which is converted to SQL, executed, and visualized. The workflow is as follows:

1. **Frontend → API**: The user enters a query (e.g., "What is the total spend by category?") in the frontend chat interface. The frontend sends a POST request to `/chat-with-data` on the API with the query in the request body.

2. **API → Vanna Service**: The API receives the query and proxies it to the Vanna AI service by making a POST request to `/ask` on the Vanna service (configured via `VANNA_API_BASE_URL`). The request includes the natural language question and a limit (default 500 rows).

3. **Vanna Service → SQL Generation**: The Vanna service fetches the current database schema (table structures, columns, relationships) and uses the Groq LLM to generate a safe SELECT SQL query based on the user's question. It ensures the query is read-only (blocks INSERT, UPDATE, DELETE, etc.) and enforces a LIMIT to prevent excessive data retrieval.

4. **SQL Execution → Database**: The generated SQL is executed against the live PostgreSQL database. The results are fetched as a list of dictionaries (rows).

5. **Result Processing**: The Vanna service infers a chart type (e.g., "bar", "line", "table") based on the data structure and returns the SQL query, result table, and chart type as JSON.

6. **Vanna Service → API**: The API receives the response from Vanna and forwards it back to the frontend.

7. **API → Frontend**: The frontend receives the JSON response and renders the results. If a chart type is specified, it displays a chart (e.g., bar chart for category spend); otherwise, it shows a table.

This workflow enables non-technical users to interact with data through conversational queries, leveraging AI for SQL generation while maintaining security and performance safeguards.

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

## Architecture

This is a full-stack monorepo application with three main services:

1. **Frontend (Next.js)** - Modern React-based dashboard UI
2. **API (Node.js + Express + Prisma)** - RESTful API for data operations
3. **AI Service (Python + FastAPI + Groq)** - Natural language to SQL conversion

## Features

- 📊 **Interactive Dashboard** - Real-time financial analytics and visualizations
- 💬 **Chat with Data** - Ask questions in natural language, get SQL results
- 🤖 **AI-Powered Insights** - Groq LLM generates SQL from user queries
- 📈 **Data Visualization** - Charts and graphs for spending trends
- 🔍 **Invoice Management** - Search, filter, and paginate invoices
- 🔒 **Security** - SQL injection prevention, read-only queries enforced

## Tech Stack

**Frontend:**
- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui components

**Backend API:**
- Node.js + Express
- TypeScript
- Prisma ORM
- PostgreSQL (Supabase)

**AI Service:**
- Python 3.14+
- FastAPI
- Groq API (LLaMA 3.1)
- psycopg (PostgreSQL driver)

## Local Development

### Prerequisites
- Node.js 18+
- Python 3.10+
- PostgreSQL database (or use Supabase)
- Groq API key ([Get one free](https://console.groq.com))

### 1. Clone and Install
```bash
git clone <your-repo-url>
cd flowbit-assignment
npm install
```

### 2. Setup Environment Variables

Create `.env` files in each service directory:

**apps/api/.env:**
```env
DATABASE_URL=postgresql://user:pass@host:5432/dbname?pgbouncer=true&connection_limit=1
PORT=4000
VANNA_API_BASE_URL=http://localhost:8000
VANNA_API_KEY=
```

**apps/services/vanna/.env:**
```env
DATABASE_URL=postgresql://user:pass@host:5432/dbname?sslmode=require
GROQ_API_KEY=your_groq_api_key_here
PORT=8000
ALLOW_ORIGINS=*
```

**apps/web/.env.local:**
```env
NEXT_PUBLIC_API_BASE=http://localhost:4000
```

### 3. Setup Database
```bash
cd apps/api
npm run prisma:generate
npm run prisma:migrate
npm run db:seed
```

### 4. Start All Services

**Terminal 1 - API:**
```bash
cd apps/api
npm run dev
```

**Terminal 2 - Python AI Service:**
```bash
cd apps/services/vanna
pip install fastapi uvicorn psycopg python-dotenv groq
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

**Terminal 3 - Frontend:**
```bash
cd apps/web
npm run dev
```

Access the app at http://localhost:3000

## Deployment

The application is deployed across three platforms:

- **Frontend**: Vercel (auto-deploys from main branch)
- **API**: Railway (auto-deploys from main branch)
- **AI Service**: Render (auto-deploys from main branch)

Environment variables must be configured in each platform's dashboard.

## Project Structure

```
flowbit-assignment/
├── apps/
│   ├── api/                 # Node.js Express API
│   │   ├── src/
│   │   │   ├── controllers/ # Route handlers
│   │   │   ├── routes/      # API routes
│   │   │   └── prisma/      # Database schema
│   │   └── scripts/         # Seed scripts
│   ├── services/
│   │   └── vanna/          # Python AI service
│   │       ├── main.py     # FastAPI app
│   │       ├── db.py       # Database connection
│   │       ├── groq_client.py # LLM integration
│   │       └── schemas.py  # Pydantic models
│   └── web/                # Next.js frontend
│       ├── app/            # App router pages
│       └── components/     # React components
└── apps/data/              # Seed data
```

## Notes
- The API uses Prisma decimal fields; values are serialized as numbers in responses
- The AI service blocks non-SELECT SQL and enforces LIMIT to prevent abuse
- All enum values (e.g., InvoiceStatus) are UPPERCASE in the database
- The Python service auto-reloads on code changes with `--reload` flag
