import os
from typing import List, Tuple
import psycopg
from psycopg.rows import dict_row

import socket
from urllib.parse import urlsplit, urlencode, parse_qs, urlunsplit
import json

try:
    import requests  # for DNS over HTTPS fallback
except Exception:
    requests = None

RAW_DB_URL = os.getenv("DATABASE_URL")

# Build a libpq DSN that forces IPv4 when possible and ensures sslmode=require
# Accept both URL and keyword formats. If RAW_DB_URL is a URL we normalize it.
DB_URL = None
if RAW_DB_URL:
    url = RAW_DB_URL.strip()
    # Convert SQLAlchemy scheme to libpq
    if url.startswith("postgresql+psycopg://"):
        url = "postgresql://" + url.split("postgresql+psycopg://", 1)[1]

    # If URL-like, parse and construct a DSN with hostaddr (IPv4) + host (for SNI)
    if "://" in url:
        try:
            us = urlsplit(url)
            user = us.username or ""
            password = (us.password or "").replace("'", "\'")
            host = us.hostname or ""
            port = str(us.port or 5432)
            dbname = (us.path or "/").lstrip("/") or "postgres"
            # ensure sslmode=require
            q = parse_qs(us.query)
            if 'sslmode' not in {k.lower() for k in q.keys()}:
                q['sslmode'] = ['require']
            # Resolve IPv4; if not resolvable, omit hostaddr
            ipv4 = None
            try:
                for fam, _, _, _, sa in socket.getaddrinfo(host, int(port), family=socket.AF_INET):
                    if fam == socket.AF_INET:
                        ipv4 = sa[0]
                        break
            except Exception:
                ipv4 = None

            # Fallback: try DNS-over-HTTPS A record if IPv4 not found via getaddrinfo
            if not ipv4 and requests is not None:
                try:
                    r = requests.get(
                        "https://dns.google/resolve",
                        params={"name": host, "type": "A"},
                        timeout=3,
                    )
                    js = r.json()
                    for ans in js.get("Answer", []) or []:
                        data = ans.get("data")
                        if data and "." in data:
                            ipv4 = data
                            break
                except Exception:
                    pass
                if not ipv4:
                    try:
                        r = requests.get(
                            "https://cloudflare-dns.com/dns-query",
                            params={"name": host, "type": "A"},
                            headers={"accept": "application/dns-json"},
                            timeout=3,
                        )
                        js = r.json()
                        for ans in js.get("Answer", []) or []:
                            data = ans.get("data")
                            if data and "." in data:
                                ipv4 = data
                                break
                    except Exception:
                        pass

            # Build keyword DSN; keep host for SNI/cert, add hostaddr to force IPv4
            parts = [
                f"host={host}",
                f"port={port}",
                f"dbname={dbname}",
                f"user={user}",
                f"password='{password}'",
                "sslmode=require",
            ]
            if ipv4:
                parts.insert(1, f"hostaddr={ipv4}")
            DB_URL = " ".join(parts)
        except Exception:
            # Fallback: ensure # is encoded and sslmode=require is present in URL
            if "#" in url:
                url = url.replace("#", "%23")
            if ('?' in url and 'sslmode=' not in url) or '?' not in url:
                sep = '&' if '?' in url else '?'
                url = f"{url}{sep}sslmode=require"
            DB_URL = url
    else:
        # Already a DSN string; use as-is
        DB_URL = url

class DB:
    def __init__(self):
        self._conn = None

    def connect(self):
        if self._conn is None:
            if not DB_URL:
                raise RuntimeError("DATABASE_URL is not set")
            self._conn = psycopg.connect(DB_URL)
        return self._conn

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
