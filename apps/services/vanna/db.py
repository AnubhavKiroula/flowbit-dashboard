import os
from typing import List, Tuple
import psycopg
from psycopg.rows import dict_row

DB_URL = os.getenv("DATABASE_URL")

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
