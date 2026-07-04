from fastapi import APIRouter, Depends, HTTPException, Query, BackgroundTasks
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from core.database import get_db
from models.models import Tender
from typing import Optional, List
from datetime import datetime

router = APIRouter(prefix="/api/tenders", tags=["tenders"])


def tender_to_dict(t: Tender) -> dict:
    return {
        "id": t.id,
        "tender_id": t.tender_id,
        "title": t.title,
        "department": t.department,
        "category": t.category,
        "budget_min": t.budget_min,
        "budget_max": t.budget_max,
        "deadline": t.deadline.isoformat() if t.deadline else None,
        "published_date": t.published_date.isoformat() if t.published_date else None,
        "location": t.location,
        "state": t.state,
        "emd_amount": t.emd_amount,
        "experience_required": t.experience_required,
        "description": t.description,
        "eligibility_criteria": t.eligibility_criteria,
        "technical_requirements": t.technical_requirements,
        "source_portal": t.source_portal,
        "source_url": t.source_url,
        "status": t.status,
        "risk_score": t.risk_score,
        "competition_level": t.competition_level,
        "tags": t.tags,
        "required_certifications": t.required_certifications,
        "ai_summary": t.ai_summary,
        "days_left": (t.deadline - datetime.utcnow()).days if t.deadline else None,
    }


@router.get("")
async def list_tenders(
    category: Optional[str] = None,
    state: Optional[str] = None,
    status: Optional[str] = "active",
    portal: Optional[str] = None,
    budget_min: Optional[float] = None,
    budget_max: Optional[float] = None,
    search: Optional[str] = None,
    sort_by: Optional[str] = "deadline",
    page: int = 1,
    limit: int = 20,
    db: Session = Depends(get_db),
):
    query = db.query(Tender)

    if status:
        query = query.filter(Tender.status == status)
    if category and category != "All":
        query = query.filter(Tender.category == category)
    if state and state != "All":
        query = query.filter(or_(Tender.state == state, Tender.state == "Pan India"))
    if portal and portal != "All":
        query = query.filter(Tender.source_portal == portal)
    if budget_min:
        query = query.filter(Tender.budget_max >= budget_min)
    if budget_max:
        query = query.filter(Tender.budget_min <= budget_max)
    if search:
        query = query.filter(
            or_(
                Tender.title.ilike(f"%{search}%"),
                Tender.description.ilike(f"%{search}%"),
                Tender.department.ilike(f"%{search}%"),
            )
        )

    total = query.count()
    if sort_by == "deadline":
        query = query.order_by(Tender.deadline.asc())
    elif sort_by == "budget":
        query = query.order_by(Tender.budget_max.desc())
    elif sort_by == "published":
        query = query.order_by(Tender.published_date.desc())

    tenders = query.offset((page - 1) * limit).limit(limit).all()

    return {
        "total": total,
        "page": page,
        "limit": limit,
        "pages": (total + limit - 1) // limit,
        "tenders": [tender_to_dict(t) for t in tenders],
    }


@router.get("/stats")
async def get_stats(db: Session = Depends(get_db)):
    total = db.query(Tender).count()
    active = db.query(Tender).filter(Tender.status == "active").count()
    categories = {}
    for cat in ["IT", "Construction", "Healthcare", "Manufacturing", "Education", "Electronics"]:
        categories[cat] = db.query(Tender).filter(Tender.category == cat).count()

    return {
        "total_tenders": total,
        "active_tenders": active,
        "categories": categories,
        "portals": {
            "GEM": db.query(Tender).filter(Tender.source_portal == "GEM").count(),
            "CPPP": db.query(Tender).filter(Tender.source_portal == "CPPP").count(),
            "State Portal": db.query(Tender).filter(Tender.source_portal == "State Portal").count(),
        }
    }


@router.get("/stats/by-state")
async def get_stats_by_state(db: Session = Depends(get_db)):
    """Returns tender count per Indian state."""
    tenders = db.query(Tender).filter(Tender.status == "active").all()
    state_counts = {}
    for t in tenders:
        state = t.state or "Pan India"
        state_counts[state] = state_counts.get(state, 0) + 1
    return {
        "by_state": [
            {"state": s, "count": c}
            for s, c in sorted(state_counts.items(), key=lambda x: -x[1])
        ]
    }


def _run_scrape_background(db_session):
    """Background task: scrape real tenders and save to DB."""
    from services.scraper_service import scrape_all_tenders, save_tenders_to_db
    import logging
    logger = logging.getLogger(__name__)
    try:
        tenders = scrape_all_tenders()
        inserted = save_tenders_to_db(tenders, db_session)
        logger.info(f"Background scrape complete: {inserted} new tenders saved")
    except Exception as e:
        logger.error(f"Background scrape failed: {e}")
    finally:
        db_session.close()


@router.post("/scrape")
async def trigger_scrape(background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """
    Manually trigger a real-time scrape from government portals.
    Runs in background — returns immediately.
    """
    from core.database import SessionLocal
    # Create a fresh DB session for the background task
    bg_db = SessionLocal()
    background_tasks.add_task(_run_scrape_background, bg_db)
    return {
        "status": "scraping_started",
        "message": "Real-time scrape triggered from GeM, CPPP, NIC, and State Portals. New tenders will appear shortly.",
    }


@router.get("/{tender_id}")
async def get_tender(tender_id: str, db: Session = Depends(get_db)):
    tender = db.query(Tender).filter(Tender.tender_id == tender_id).first()
    if not tender:
        tender = db.query(Tender).filter(Tender.id == int(tender_id) if tender_id.isdigit() else -1).first()
    if not tender:
        raise HTTPException(status_code=404, detail="Tender not found")
    return tender_to_dict(tender)
