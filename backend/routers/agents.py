from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from core.database import get_db
from models.models import Tender, Notification
from agents.orchestrator import AgentOrchestrator
from pydantic import BaseModel
from typing import Optional
import json

router = APIRouter(prefix="/api/agents", tags=["agents"])


class AgentRequest(BaseModel):
    tender_id: str
    company_profile: Optional[dict] = None
    selected_agents: Optional[list[str]] = None


@router.post("/analyze")
async def run_multi_agent_analysis(req: AgentRequest, db: Session = Depends(get_db)):
    tender = db.query(Tender).filter(Tender.tender_id == req.tender_id).first()
    if not tender:
        raise HTTPException(status_code=404, detail="Tender not found")

    tender_dict = {
        "title": tender.title,
        "department": tender.department,
        "category": tender.category,
        "budget_max": tender.budget_max,
        "deadline": tender.deadline.isoformat() if tender.deadline else None,
        "location": tender.location,
        "state": tender.state,
        "emd_amount": tender.emd_amount,
        "experience_required": tender.experience_required,
        "description": tender.description,
        "eligibility_criteria": tender.eligibility_criteria,
        "technical_requirements": tender.technical_requirements,
        "required_certifications": tender.required_certifications,
        "competition_level": tender.competition_level,
        "source_portal": tender.source_portal,
    }

    orchestrator = AgentOrchestrator()
    results = await orchestrator.run_all(tender_dict, req.company_profile, req.selected_agents)
    unified_report = await orchestrator.generate_unified_report(results, tender_dict)

    return {
        "tender_title": tender.title,
        "agent_results": results,
        "unified_report": unified_report,
        "agents_count": len(results),
    }


@router.get("/notifications")
async def get_notifications(db: Session = Depends(get_db)):
    notifs = db.query(Notification).order_by(Notification.created_at.desc()).limit(20).all()
    return [{
        "id": n.id,
        "title": n.title,
        "message": n.message,
        "tender_id": n.tender_id,
        "type": n.type,
        "read": n.read,
        "created_at": n.created_at.isoformat(),
    } for n in notifs]


@router.put("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: int, db: Session = Depends(get_db)):
    notif = db.query(Notification).filter(Notification.id == notification_id).first()
    if notif:
        notif.read = True
        db.commit()
    return {"success": True}
