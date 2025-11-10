import os
import traceback
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from pathlib import Path
from schemas import AskRequest, AskResponse
from db import db, dsn_info
from groq_client import generate_sql
import re

# Load .env from the same directory as this file
env_path = Path(__file__).parent / '.env'
load_dotenv(dotenv_path=env_path)

app = FastAPI(title="Vanna AI Service")

allow = os.getenv("ALLOW_ORIGINS", "*")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in allow.split(",")] if allow != "*" else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

FORBIDDEN = re.compile(r"\b(insert|update|delete|drop|alter|create|grant|revoke|truncate)\b", re.I)

@app.get("/health")
def health():
    return {"ok": True}

@app.get("/diag")
def diag():
    # Minimal, non-sensitive diagnostics to confirm IPv4 hostaddr usage
    info = dsn_info()
    return {"ok": True, "db": info}

@app.post("/ask", response_model=AskResponse)
def ask(req: AskRequest):
    try:
        schema_text = db.fetch_schema()
        sql = generate_sql(schema_text, req.question)
        print(f"Generated SQL: {sql}")
        if FORBIDDEN.search(sql) or not sql.strip().lower().startswith("select"):
            raise HTTPException(status_code=400, detail="Generated SQL is not a safe SELECT query")
        # Enforce limit - remove existing LIMIT and add our own
        if " limit " in sql.lower():
            # Remove existing LIMIT clause
            sql = sql[:sql.lower().rfind(" limit")]
        sql = f"{sql} LIMIT {req.limit}"
        print(f"Final SQL: {sql}")
        rows = db.fetchall(sql)
        chart_type = infer_chart_type(rows)
        return AskResponse(sql_query=sql, result_table=rows, chart_type=chart_type)
    except HTTPException:
        raise
    except Exception as e:
        print(f"ERROR: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


def infer_chart_type(rows):
    if not rows:
        return None
    cols = list(rows[0].keys())
    # Heuristics
    if any(c.lower() in ("ym", "month", "issue_date", "due_date") for c in cols) and any(
        c.lower() in ("amount", "total", "count") for c in cols
    ):
        return "line"
    if len(cols) == 2 and any(isinstance(rows[0][cols[1]], (int, float)) for _ in [0]):
        return "bar"
    return "table"
