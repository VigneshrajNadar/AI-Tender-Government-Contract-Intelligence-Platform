from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from core.database import get_db
from models.models import Tender
from services.vector_service import recommend_tenders
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

router = APIRouter(prefix="/api/recommendations", tags=["recommendations"])


class CompanyProfileRequest(BaseModel):
    sector: str
    state: str
    city: Optional[str] = ""
    years_experience: int
    annual_turnover: float
    employee_count: int
    certifications: Optional[List[str]] = []
    past_wins: Optional[int] = 0
    past_bids: Optional[int] = 0


@router.post("")
async def get_recommendations(profile: CompanyProfileRequest, db: Session = Depends(get_db)):
    tenders = db.query(Tender).filter(Tender.status == "active").all()

    tender_dicts = [{
        "id": t.id,
        "tender_id": t.tender_id,
        "title": t.title,
        "category": t.category,
        "budget_max": t.budget_max,
        "budget_min": t.budget_min,
        "state": t.state,
        "deadline": t.deadline.isoformat() if t.deadline else None,
        "experience_required": t.experience_required,
        "description": t.description,
        "department": t.department,
        "source_portal": t.source_portal,
        "emd_amount": t.emd_amount,
        "competition_level": t.competition_level,
        "tags": t.tags,
        "embedding_vector": t.embedding_vector,
        "days_left": (t.deadline - datetime.utcnow()).days if t.deadline else None,
    } for t in tenders]

    recommendations = recommend_tenders(profile.dict(), tender_dicts, top_k=12)
    return {"recommendations": recommendations, "total": len(recommendations)}
