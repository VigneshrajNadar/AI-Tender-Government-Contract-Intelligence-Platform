from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from core.database import get_db
from models.models import Tender, Company
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
import json
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/phase1", tags=["phase1"])

class BaseRequest(BaseModel):
    tender_id: Optional[str] = None
    company_profile: Optional[Dict[str, Any]] = None

# 1. Tender Difficulty Score (Module 9)
@router.post("/difficulty")
async def tender_difficulty(req: BaseRequest, db: Session = Depends(get_db)):
    """Predicts overall complexity of a tender."""
    if not req.tender_id:
        raise HTTPException(status_code=400, detail="tender_id required")
        
    tender = db.query(Tender).filter(Tender.tender_id == req.tender_id).first()
    if not tender:
        raise HTTPException(status_code=404, detail="Tender not found")
        
    from services.llm_service import chat_completion
    prompt = f"""Act as a Government Tender Risk Analyst. Analyze the difficulty of this tender on a scale of 0-100 based on Competition, Budget, Documentation, Timeline, and Technical Risk.
Tender: {tender.title}
Budget: {tender.budget_max}
Experience Required: {tender.experience_required}
Competition: {tender.competition_level}

Provide a deep analysis. Return ONLY valid JSON matching this schema:
{{
  "difficulty_score": 75,
  "difficulty_level": "High/Medium/Low",
  "executive_summary": "Detailed 3 sentence summary of why this tender is difficult.",
  "factors": [
    {{"name": "Competition", "impact": "High/Medium/Low", "score": 80, "description": "Detailed explanation of competition risk", "mitigation": "How to mitigate this risk"}}
  ],
  "financial_risk": "Description of financial risks (EMD, budget margins)",
  "technical_risk": "Description of technical implementation risks",
  "recommendation": "Step-by-step recommendation on whether to bid and how to win."
}}"""

    res = await chat_completion([{"role": "user", "content": prompt}], temperature=0.2, max_tokens=1000)
    try:
        import re
        match = re.search(r'\{.*\}', res, re.DOTALL)
        return json.loads(match.group(0)) if match else {"difficulty_score": 50, "difficulty_level": "Medium"}
    except:
        return {"difficulty_score": 50, "difficulty_level": "Medium", "executive_summary": "Error parsing AI response.", "factors": [], "recommendation": "Unable to calculate"}

# 2. Vendor Partnership (Module 15)
@router.post("/vendor-partners")
async def vendor_partners(req: BaseRequest, db: Session = Depends(get_db)):
    """Recommends strategic partners for a tender based on missing skills."""
    if not req.tender_id or not req.company_profile:
        raise HTTPException(status_code=400, detail="tender_id and company_profile required")
        
    tender = db.query(Tender).filter(Tender.tender_id == req.tender_id).first()
    if not tender:
        raise HTTPException(status_code=404, detail="Tender not found")
        
    from services.llm_service import chat_completion
    prompt = f"""Act as a Strategic Joint Venture & Consortium Advisor. Based on this company profile and tender, recommend a detailed vendor partnership and consortium strategy needed to win.
Tender: {tender.title}, Required Certs: {tender.required_certifications}, Budget: {tender.budget_max} Cr
Company: {req.company_profile.get("company_name")}, Certs: {req.company_profile.get("certifications")}, Turnover: {req.company_profile.get("annual_turnover")} Cr

Provide a deep analysis. Return ONLY valid JSON matching this schema:
{{
  "gap_analysis": "Detailed 3-sentence analysis of capability and financial gaps.",
  "consortium_strategy": "Detailed strategy on how to structure the joint venture (e.g., Lead Bidder vs Subcontractor).",
  "recommended_partners": [
    {{
      "partner_type": "Local Subcontractor / OEM / Financial Partner",
      "reason": "Detailed reason why this partner is strictly necessary to win",
      "required_skills": ["Skill 1", "Skill 2"],
      "profit_share_estimate": "Estimated % of contract value",
      "risk_mitigated": "Specific risk this partner absorbs"
    }}
  ]
}}"""

    res = await chat_completion([{"role": "user", "content": prompt}], temperature=0.3, max_tokens=1500)
    try:
        import re
        match = re.search(r'\{.*\}', res, re.DOTALL)
        return json.loads(match.group(0)) if match else {"gap_analysis": "", "recommended_partners": []}
    except:
        return {"gap_analysis": "", "recommended_partners": []}

# 3. Department Intelligence (Module 17)
@router.get("/department-intel")
async def department_intel(department_name: Optional[str] = None, db: Session = Depends(get_db)):
    """Detailed analytics for government departments."""
    query = db.query(Tender)
    if department_name:
        query = query.filter(Tender.department == department_name)
    
    tenders = query.limit(50).all()
    
    from collections import defaultdict
    dept_stats = defaultdict(lambda: {"count": 0, "total_budget": 0, "avg_competition": []})
    
    for t in tenders:
        dept = t.department or "Unknown"
        dept_stats[dept]["count"] += 1
        dept_stats[dept]["total_budget"] += (t.budget_max or 0)
        comp_map = {"Low": 1, "Medium": 2, "High": 3}
        dept_stats[dept]["avg_competition"].append(comp_map.get(t.competition_level, 2))
        
    results = []
    for d, stats in dept_stats.items():
        avg_comp = sum(stats["avg_competition"]) / len(stats["avg_competition"]) if stats["avg_competition"] else 2
        comp_str = "High" if avg_comp > 2.5 else "Medium" if avg_comp > 1.5 else "Low"
        results.append({
            "department": d,
            "active_tenders": stats["count"],
            "total_budget": round(stats["total_budget"], 2),
            "competition_level": comp_str
        })
        
        
    # RAG Implementation: Deep Structural Insight
    insight = {}
    try:
        from services.vector_service import build_faiss_index, retrieve_context
        tender_texts = [f"Dept {t.department} issued tender '{t.title}' for {t.budget_max}Cr, requires {t.experience_required} years exp, EMD: {t.emd_amount}. Competition level: {t.competition_level}. Location: {t.location} {t.state}." for t in tenders]
        index = build_faiss_index(tender_texts)
        if index:
            context = retrieve_context(index, tender_texts, department_name or "All", k=15)
            from services.llm_service import chat_completion
            prompt = f"""Analyze this department procurement data:
{context}

Return a deep structural analysis in STRICT JSON format:
{{
  "executive_summary": "...",
  "spending_patterns": ["...", "..."],
  "compliance_red_flags": ["...", "..."],
  "key_procurement_focus": "..."
}}"""
            res = await chat_completion([
                {"role": "system", "content": "You are a Government Procurement Intelligence Analyst. Output ONLY valid JSON."},
                {"role": "user", "content": prompt}
            ], max_tokens=800)
            clean = res.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
            import json
            insight = json.loads(clean)
    except Exception as e:
        insight = {"executive_summary": "Analysis unavailable", "spending_patterns": [], "compliance_red_flags": [], "error": str(e)}

    return {
        "insight": insight,
        "departments": sorted(results, key=lambda x: x["total_budget"], reverse=True)
    }

# 4. Company Growth Planner (Module 18)
@router.post("/growth-plan")
async def growth_planner(req: BaseRequest, db: Session = Depends(get_db)):
    """Recommends actions to improve eligibility."""
    if not req.company_profile:
        raise HTTPException(status_code=400, detail="company_profile required")
        
    # RAG Implementation: Retrieve success stories
    import os
    from services.vector_service import build_faiss_index, retrieve_context, chunk_text
    stories_path = "data/growth_stories"
    stories_text = ""
    if os.path.exists(stories_path):
        for f in os.listdir(stories_path):
            if f.endswith(".txt"):
                with open(os.path.join(stories_path, f), "r") as file:
                    stories_text += file.read() + "\n"
    chunks = chunk_text(stories_text, 400)
    index = build_faiss_index(chunks)
    query = f"{req.company_profile.get('sector')} {req.company_profile.get('annual_turnover')}"
    rag_context = retrieve_context(index, chunks, query, k=2) if index else ""

    from services.llm_service import chat_completion
    prompt = f"""Act as an elite Government Business Development Consultant. Analyze this company profile and generate a comprehensive 3-year strategic growth map. Your goal is to guide the company from their current state to winning exponentially larger government contracts.

Company: {json.dumps(req.company_profile)}

SUCCESS STORIES TO USE AS INSPIRATION:
{rag_context}

Return ONLY valid JSON matching this schema exactly:
{{
  "current_status": "Brief analysis of current standing",
  "three_year_map": {{
    "year_1": {{
      "focus": "Short-term focus",
      "target_budget_bracket": "₹X - ₹Y Cr",
      "certifications_to_acquire": ["Cert 1", "Cert 2"],
      "strategic_actions": [
        {{"action": "...", "impact": "High", "cost_estimate": "Medium"}}
      ],
      "hiring_recommendations": ["Role 1"]
    }},
    "year_2": {{
      "focus": "Mid-term expansion focus",
      "target_budget_bracket": "₹Y - ₹Z Cr",
      "certifications_to_acquire": [],
      "strategic_actions": [],
      "hiring_recommendations": []
    }},
    "year_3": {{
      "focus": "Long-term scaling focus",
      "target_budget_bracket": "₹Z+ Cr",
      "certifications_to_acquire": [],
      "strategic_actions": [],
      "hiring_recommendations": []
    }}
  }}
}}"""

    res = await chat_completion([{"role": "user", "content": prompt}], temperature=0.3, max_tokens=1500)
    try:
        import re
        match = re.search(r'\{.*\}', res, re.DOTALL)
        return json.loads(match.group(0)) if match else {"current_status": "", "strategic_actions": []}
    except:
        return {"current_status": "", "strategic_actions": []}

# 5. AI Bid Review Agent (Module 21)
@router.post("/bid-review")
async def bid_review(req: BaseRequest, db: Session = Depends(get_db)):
    """Pre-submission check for compliance and missing documents."""
    if not req.tender_id or not req.company_profile:
        raise HTTPException(status_code=400, detail="tender_id and company_profile required")
        
    tender = db.query(Tender).filter(Tender.tender_id == req.tender_id).first()
    if not tender:
        raise HTTPException(status_code=404, detail="Tender not found")
        
    # RAG Implementation: Retrieve evaluation rubrics
    import os
    from services.vector_service import build_faiss_index, retrieve_context, chunk_text
    rubrics_path = "data/eval_rubrics"
    rubric_text = ""
    if os.path.exists(rubrics_path):
        for f in os.listdir(rubrics_path):
            if f.endswith(".txt"):
                with open(os.path.join(rubrics_path, f), "r") as file:
                    rubric_text += file.read() + "\n"
    chunks = chunk_text(rubric_text, 400)
    index = build_faiss_index(chunks)
    query = f"{tender.category} technical evaluation criteria scoring"
    rag_context = retrieve_context(index, chunks, query, k=2) if index else ""

    from services.llm_service import chat_completion
    prompt = f"""Act as an expert Government Bid Evaluator and Compliance Auditor.
Review the company profile against the tender requirements as a final strict gateway before submission.

Tender: {tender.title}, Reqs: {tender.technical_requirements}, EMD: {tender.emd_amount}, Exp Reqd: {tender.experience_required}
Company: {json.dumps(req.company_profile)}

EVALUATION RUBRIC TO USE:
{rag_context}

Return ONLY valid JSON matching this schema exactly:
{{
  "readiness_score": <int 0-100>,
  "verdict": "<Ready to Submit | Needs Revision | Do Not Bid>",
  "compliance_checklist": [
    {{"criterion": "EMD Payment", "status": "Pass/Fail/Warning", "feedback": "Detailed reason"}}
  ],
  "missing_documents": [
    {{"document": "Name of missing doc", "severity": "Critical/High/Medium"}}
  ],
  "financial_consistency": {{"status": "Passed/Failed", "notes": "Analysis notes"}},
  "technical_alignment": {{"status": "Passed/Failed", "notes": "Analysis notes"}},
  "critical_red_flags": ["List of absolute showstoppers"]
}}"""

    res = await chat_completion([{"role": "user", "content": prompt}], temperature=0.2, max_tokens=1500)
    try:
        import re
        match = re.search(r'\{.*\}', res, re.DOTALL)
        return json.loads(match.group(0)) if match else {"readiness_score": 50, "verdict": "Needs Revision"}
    except:
        return {"readiness_score": 50, "verdict": "Error", "missing_documents": [], "compliance_warnings": []}
