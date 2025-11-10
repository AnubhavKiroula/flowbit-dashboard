from groq import Groq
import os

_model = os.getenv("GROQ_MODEL", "llama-3.1-8b-instant")
_api_key = os.getenv("GROQ_API_KEY")

if not _api_key:
    # Allow app to start; we'll raise when used
    pass

_client = None

def get_client():
    global _client
    if _client is None:
        if not _api_key:
            raise RuntimeError("GROQ_API_KEY not set")
        _client = Groq(api_key=_api_key)
    return _client

def generate_sql(schema_text: str, question: str) -> str:
    client = get_client()
    system = (
        "You are a senior data analyst. Generate a single PostgreSQL SQL SELECT statement only. "
        "Use the provided database schema. Prefer fields like amount, issue_date, due_date, status, category. "
        "Rules: Return ONLY the SQL without explanation. Use double quotes for identifiers. Do NOT add LIMIT clause. "
        "IMPORTANT: InvoiceStatus enum values are UPPERCASE: DRAFT, PENDING, OVERDUE, PAID, CANCELLED."
    )
    user = f"Schema:\n{schema_text}\n\nQuestion: {question}\nOutput only SQL:"
    resp = client.chat.completions.create(
        model=_model,
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        temperature=0.1,
        max_tokens=512,
    )
    text = resp.choices[0].message.content.strip()
    # Strip markdown fences if present
    if text.startswith("```"):
        text = "\n".join([line for line in text.splitlines() if not line.strip().startswith("```")])
    return text.strip().rstrip(';')
