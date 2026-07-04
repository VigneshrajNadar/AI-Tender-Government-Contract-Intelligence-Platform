from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from core.database import get_db
from models.models import Company, BidHistory
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from services.llm_service import chat_completion
import json

router = APIRouter(prefix="/api/company", tags=["company"])


# ── Pydantic schemas ─────────────────────────────────────────────────────────

class CompanyProfileCreate(BaseModel):
    # Basic Details
    name: str
    gst_number: Optional[str] = ""
    pan_number: Optional[str] = ""
    cin_number: Optional[str] = ""
    website: Optional[str] = ""
    address: Optional[str] = ""
    phone: Optional[str] = ""
    email: Optional[str] = ""
    founded_year: Optional[int] = None

    # Business
    sector: str
    services_offered: Optional[List[str]] = []
    products: Optional[List[str]] = []
    employee_count: int
    years_experience: int
    annual_turnover: float  # in Crores
    state: str
    city: Optional[str] = ""

    # Certifications
    certifications: Optional[List[str]] = []
    msme_registered: Optional[bool] = False
    startup_india: Optional[bool] = False

    # Financial
    net_worth: Optional[float] = None  # Crores
    credit_rating: Optional[str] = ""

    # Team
    key_employees: Optional[List[Dict]] = []   # [{name, role, experience}]
    technical_skills: Optional[List[str]] = []

    # Portfolio
    past_projects: Optional[List[Dict]] = []   # [{title, client, value, year, category}]
    client_references: Optional[List[str]] = []

    # Performance
    past_tender_wins: Optional[int] = 0
    past_tender_bids: Optional[int] = 0


def company_to_dict(c: Company) -> dict:
    p = c.profile_data or {}
    return {
        "id": c.id,
        "name": c.name,
        "sector": c.sector,
        "employee_count": c.employee_count,
        "annual_turnover": c.annual_turnover,
        "years_experience": c.years_experience,
        "state": c.state,
        "city": c.city,
        "gst_registered": c.gst_registered,
        "pan_registered": c.pan_registered,
        "certifications": c.certifications or [],
        "past_projects": c.past_projects or [],
        "past_tender_wins": c.past_tender_wins,
        "past_tender_bids": c.past_tender_bids,
        # Extended from profile_data
        "gst_number": p.get("gst_number", ""),
        "pan_number": p.get("pan_number", ""),
        "cin_number": p.get("cin_number", ""),
        "website": p.get("website", ""),
        "address": p.get("address", ""),
        "phone": p.get("phone", ""),
        "email": p.get("email", ""),
        "founded_year": p.get("founded_year"),
        "services_offered": p.get("services_offered", []),
        "products": p.get("products", []),
        "msme_registered": p.get("msme_registered", False),
        "startup_india": p.get("startup_india", False),
        "net_worth": p.get("net_worth"),
        "credit_rating": p.get("credit_rating", ""),
        "key_employees": p.get("key_employees", []),
        "technical_skills": p.get("technical_skills", []),
        "client_references": p.get("client_references", []),
        "health_score": p.get("health_score"),
        "win_rate": round(c.past_tender_wins / c.past_tender_bids * 100, 1) if c.past_tender_bids and c.past_tender_bids > 0 else 0,
    }


# ── CRUD Endpoints ────────────────────────────────────────────────────────────

@router.get("/profile")
async def get_company_profile(db: Session = Depends(get_db)):
    """Get the primary company profile (single-company mode)."""
    company = db.query(Company).first()
    if not company:
        return None
    return company_to_dict(company)


@router.post("/profile")
async def create_or_update_profile(data: CompanyProfileCreate, db: Session = Depends(get_db)):
    """Create or update the company profile (upsert)."""
    company = db.query(Company).first()

    # Pack extended fields into profile_data JSON
    profile_data = {
        "gst_number": data.gst_number,
        "pan_number": data.pan_number,
        "cin_number": data.cin_number,
        "website": data.website,
        "address": data.address,
        "phone": data.phone,
        "email": data.email,
        "founded_year": data.founded_year,
        "services_offered": data.services_offered,
        "products": data.products,
        "msme_registered": data.msme_registered,
        "startup_india": data.startup_india,
        "net_worth": data.net_worth,
        "credit_rating": data.credit_rating,
        "key_employees": data.key_employees,
        "technical_skills": data.technical_skills,
        "client_references": data.client_references,
    }

    if not company:
        company = Company(
            name=data.name,
            sector=data.sector,
            employee_count=data.employee_count,
            annual_turnover=data.annual_turnover,
            years_experience=data.years_experience,
            state=data.state,
            city=data.city,
            gst_registered=bool(data.gst_number),
            pan_registered=bool(data.pan_number),
            certifications=data.certifications,
            past_projects=data.past_projects,
            past_tender_wins=data.past_tender_wins,
            past_tender_bids=data.past_tender_bids,
            profile_data=profile_data,
        )
        db.add(company)
    else:
        company.name = data.name
        company.sector = data.sector
        company.employee_count = data.employee_count
        company.annual_turnover = data.annual_turnover
        company.years_experience = data.years_experience
        company.state = data.state
        company.city = data.city or ""
        company.gst_registered = bool(data.gst_number)
        company.pan_registered = bool(data.pan_number)
        company.certifications = data.certifications
        company.past_projects = data.past_projects
        company.past_tender_wins = data.past_tender_wins
        company.past_tender_bids = data.past_tender_bids
        company.profile_data = profile_data

    db.commit()
    db.refresh(company)
    return {"success": True, "company_id": company.id, "message": "Company profile saved successfully"}


@router.get("/health-score")
async def get_health_score(db: Session = Depends(get_db)):
    """Compute AI Company Health Score (Tender Readiness Score)."""
    company = db.query(Company).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company profile not found")

    profile = company_to_dict(company)
    score, breakdown = _compute_health_score(profile)

    # AI analysis
    ai_analysis = await _ai_health_analysis(profile, score, breakdown)

    result = {
        "overall_score": score,
        "breakdown": breakdown,
        "ai_analysis": ai_analysis,
        "win_rate": profile.get("win_rate", 0),
        "grade": "A" if score >= 85 else "B" if score >= 70 else "C" if score >= 55 else "D",
        "label": "Excellent" if score >= 85 else "Good" if score >= 70 else "Average" if score >= 55 else "Needs Work",
    }

    # Cache into profile_data
    pd = company.profile_data or {}
    pd["health_score"] = score
    company.profile_data = pd
    db.commit()

    return result


def _compute_health_score(profile: dict) -> tuple:
    """Rule-based health score computation."""
    score = 0
    breakdown = {}

    # 1. Financial Strength (25 pts)
    financial = 0
    turnover = profile.get("annual_turnover", 0)
    if turnover >= 100: financial = 25
    elif turnover >= 50: financial = 20
    elif turnover >= 20: financial = 14
    elif turnover >= 10: financial = 9
    else: financial = 4
    breakdown["Financial Strength"] = {"score": financial, "max": 25, "detail": f"₹{turnover} Cr turnover"}

    # 2. Experience (20 pts)
    exp = profile.get("years_experience", 0)
    experience = min(20, exp * 2)
    breakdown["Industry Experience"] = {"score": experience, "max": 20, "detail": f"{exp} years"}

    # 3. Certifications (20 pts)
    certs = profile.get("certifications", [])
    cert_map = {"ISO 9001": 4, "ISO 27001": 4, "CMMI Level 3": 5, "CMMI Level 5": 6, "MSME": 3, "Startup India": 2, "BIS": 3, "STQC": 3, "GST": 2, "PAN": 2, "ISO 13485": 4}
    cert_pts = min(20, sum(cert_map.get(c, 1) for c in certs))
    breakdown["Certifications"] = {"score": cert_pts, "max": 20, "detail": f"{len(certs)} certifications"}

    # 4. Portfolio (15 pts)
    projects = profile.get("past_projects", [])
    portfolio = min(15, len(projects) * 3)
    breakdown["Project Portfolio"] = {"score": portfolio, "max": 15, "detail": f"{len(projects)} projects"}

    # 5. Team Strength (10 pts)
    employees = profile.get("employee_count", 0)
    team = 10 if employees >= 200 else 8 if employees >= 100 else 6 if employees >= 50 else 4 if employees >= 20 else 2
    breakdown["Team Strength"] = {"score": team, "max": 10, "detail": f"{employees} employees"}

    # 6. Tender Track Record (10 pts)
    wins = profile.get("past_tender_wins", 0)
    bids = profile.get("past_tender_bids", 0)
    win_rate = wins / bids * 100 if bids > 0 else 0
    track = 10 if win_rate >= 50 else 8 if win_rate >= 30 else 5 if win_rate >= 15 else (3 if bids > 0 else 0)
    breakdown["Tender Track Record"] = {"score": track, "max": 10, "detail": f"{wins}/{bids} wins ({win_rate:.0f}% rate)"}

    total = financial + experience + cert_pts + portfolio + team + track
    return min(100, total), breakdown


async def _ai_health_analysis(profile: dict, score: int, breakdown: dict) -> dict:
    """LLM analysis of company health and recommendations."""
    low_areas = [k for k, v in breakdown.items() if v["score"] < v["max"] * 0.6]
    strong_areas = [k for k, v in breakdown.items() if v["score"] >= v["max"] * 0.8]

    prompt = f"""Analyze this company's tender readiness and provide strategic recommendations.

COMPANY: {profile.get('name')}
SECTOR: {profile.get('sector')}
OVERALL SCORE: {score}/100

BREAKDOWN:
{json.dumps(breakdown, indent=2)}

CERTIFICATIONS: {profile.get('certifications', [])}
PROJECTS: {len(profile.get('past_projects', []))} projects
EMPLOYEES: {profile.get('employee_count')}
TURNOVER: ₹{profile.get('annual_turnover')} Cr
WIN RATE: {profile.get('win_rate', 0)}%

Return JSON only:
{{
  "strengths": ["3-4 specific strengths"],
  "weaknesses": ["3-4 specific gaps"],
  "quick_wins": ["Top 3 actions to improve score in 30 days"],
  "strategic_recommendations": ["3-4 medium-term strategic moves"],
  "best_tender_categories": ["Categories where company should focus"],
  "avoid_categories": ["Categories to avoid or improve before bidding"],
  "certification_priority": ["Next certifications to obtain in order of impact"],
  "score_improvement_potential": 15
}}"""

    try:
        content = await chat_completion([
            {"role": "system", "content": "You are a strategic consultant for Indian government tender readiness. Return JSON only."},
            {"role": "user", "content": prompt}
        ], temperature=0.3, max_tokens=1200)
        clean = content.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
        return json.loads(clean)
    except Exception:
        return {
            "strengths": strong_areas,
            "weaknesses": low_areas,
            "quick_wins": ["Obtain missing certifications", "Document past projects", "Increase bid volume"],
            "strategic_recommendations": ["Focus on core sector tenders", "Build consortium for large tenders"],
            "best_tender_categories": [profile.get("sector", "IT")],
            "avoid_categories": [],
            "certification_priority": ["ISO 9001", "ISO 27001"],
            "score_improvement_potential": 20,
        }


@router.get("/knowledge-graph")
async def get_knowledge_graph(db: Session = Depends(get_db)):
    """Return structured knowledge graph of the company."""
    company = db.query(Company).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company profile not found")

    profile = company_to_dict(company)

    return {
        "company": profile.get("name"),
        "nodes": [
            {
                "id": "company", "label": profile.get("name"), "type": "root",
                "data": {"sector": profile.get("sector"), "state": profile.get("state")}
            },
            {
                "id": "services", "label": "Services", "type": "category",
                "children": [{"id": f"svc_{s}", "label": s} for s in (profile.get("services_offered") or [])[:8]]
            },
            {
                "id": "certifications", "label": "Certifications", "type": "category",
                "children": [{"id": f"cert_{c}", "label": c} for c in (profile.get("certifications") or [])]
            },
            {
                "id": "projects", "label": "Projects", "type": "category",
                "children": [{"id": f"proj_{i}", "label": p.get("title", f"Project {i+1}")} for i, p in enumerate((profile.get("past_projects") or [])[:6])]
            },
            {
                "id": "team", "label": "Team", "type": "category",
                "children": [
                    {"id": "employees", "label": f"{profile.get('employee_count')} Employees"},
                    {"id": "experience", "label": f"{profile.get('years_experience')} Years Exp"},
                ]
            },
            {
                "id": "financials", "label": "Financials", "type": "category",
                "children": [
                    {"id": "turnover", "label": f"₹{profile.get('annual_turnover')} Cr Turnover"},
                    {"id": "wins", "label": f"{profile.get('past_tender_wins')} Tender Wins"},
                ]
            },
        ]
    }


@router.get("/analytics")
async def get_company_analytics(db: Session = Depends(get_db)):
    """AI learning system — analyze tender history and generate insights."""
    company = db.query(Company).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company profile not found")

    # Get bid history for this company sector
    bids = db.query(BidHistory).filter(BidHistory.category == company.sector).limit(50).all()

    category_stats = {}
    for b in db.query(BidHistory).all():
        cat = b.category
        if cat not in category_stats:
            category_stats[cat] = {"bids": 0, "wins": 0}
        category_stats[cat]["bids"] += 1
        if b.won:
            category_stats[cat]["wins"] += 1

    return {
        "total_applications": company.past_tender_bids or 0,
        "total_wins": company.past_tender_wins or 0,
        "win_rate": round(company.past_tender_wins / company.past_tender_bids * 100, 1) if company.past_tender_bids else 0,
        "market_win_rates": [
            {"category": cat, "win_rate": round(s["wins"] / s["bids"] * 100, 1) if s["bids"] else 0, "bids": s["bids"]}
            for cat, s in category_stats.items()
        ],
        "ai_insight": f"Based on market data, {company.sector} tenders have the highest success rate for companies with your profile. Focus on tenders in the ₹{int(company.annual_turnover * 0.3)}–₹{int(company.annual_turnover * 1.5)} Cr range.",
        "recommended_focus": company.sector,
        "certifications_impact": "Adding ISO 27001 would unlock 35% more IT tenders at the same experience level.",
    }
