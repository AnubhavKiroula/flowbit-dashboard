from pydantic import BaseModel, Field
from typing import Any, List, Dict, Optional

class AskRequest(BaseModel):
    question: str = Field(..., description="Natural language question")
    limit: int = Field(500, ge=1, le=2000)

class AskResponse(BaseModel):
    sql_query: str
    result_table: List[Dict[str, Any]]
    chart_type: Optional[str] = None
    error: Optional[str] = None
