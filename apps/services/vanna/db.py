import os
from typing import List, Tuple
import psycopg
from psycopg.rows import dict_row
from dotenv import load_dotenv
from pathlib import Path

import socket
from urllib.parse import urlsplit, urlencode, parse_qs, urlunsplit, unquote
import json

try:
    import requests  # for DNS over HTTPS fallback
except Exception:
    requests = None

# Load .env from the same directory as this file
env_path = Path(__file__).parent / '.env'
load_dotenv(dotenv_path=env_path)

RAW_DB_URL = os.getenv("DATABASE_URL")

# Simple URL handling with sslmode
DB_URL = None
if RAW_DB_URL:
    url = RAW_DB_URL.strip()
    # Ensure sslmode parameter exists
    if 'sslmode=' not in url:
        sep = '&' if '?' in url else '?'
        url = f"{url}{sep}sslmode=require"
    DB_URL = url

def dsn_info():
    info = {"has_hostaddr": False, "has_sslmode": False, "host": None, "hostaddr": None}
    try:
        if not DB_URL:
            return info
        s = DB_URL
        info["has_sslmode"] = "sslmode=require" in s
        if "://" in s:
            # URL-like
            us = urlsplit(s)
            info["host"] = us.hostname
        else:
            # keyword DSN
            parts = s.split()
            for p in parts:
                if p.startswith("hostaddr="):
                    info["hostaddr"] = p.split("=", 1)[1]
                    info["has_hostaddr"] = True
                elif p.startswith("host="):
                    info["host"] = p.split("=", 1)[1]
        if info["hostaddr"]:
            info["has_hostaddr"] = True
    except Exception:
        pass
    return info


class DB:
    def __init__(self):
        self._conn = None

    def connect(self):
        if self._conn is None:
            if not DB_URL:
                raise RuntimeError("DATABASE_URL is not set")
            self._conn = psycopg.connect(DB_URL)
        return self._conn

    def fetchall(self, sql: str, params: Tuple = ()) -> List[dict]:
        conn = self.connect()
        with conn.cursor(row_factory=dict_row) as cur:
            cur.execute(sql, params)
            rows = cur.fetchall()
            return [dict(r) for r in rows]

    def fetch_schema(self) -> str:
        sql = """
        SELECT table_name, column_name, data_type
        FROM information_schema.columns
        WHERE table_schema = 'public'
        ORDER BY table_name, ordinal_position
        """
        rows = self.fetchall(sql)
        lines = []
        current = None
        for r in rows:
            if r["table_name"] != current:
                current = r["table_name"]
                lines.append(f"\nTable {current}:")
            lines.append(f"  - {r['column_name']} ({r['data_type']})")
        return "\n".join(lines)


db = DB()
