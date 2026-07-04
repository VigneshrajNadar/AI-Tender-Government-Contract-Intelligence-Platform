from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from core.database import get_db
from models.models import BidHistory, Tender
from sqlalchemy import func
from typing import Optional
from pydantic import BaseModel

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/competitors")
async def get_competitor_intelligence(
    category: Optional[str] = None,
    state: Optional[str] = None,
    db: Session = Depends(get_db),
):
    query = db.query(BidHistory)
    if category and category != "All":
        query = query.filter(BidHistory.category == category)
    if state and state != "All":
        query = query.filter(BidHistory.state == state)

    bids = query.all()

    # Aggregate by company
    company_stats = {}
    for bid in bids:
        cn = bid.company_name
        if cn not in company_stats:
            company_stats[cn] = {"bids": 0, "wins": 0, "total_amount": 0, "amounts": []}
        company_stats[cn]["bids"] += 1
        company_stats[cn]["wins"] += 1 if bid.won else 0
        company_stats[cn]["total_amount"] += bid.bid_amount
        company_stats[cn]["amounts"].append(bid.bid_amount)

    competitors = []
    for company, stats in company_stats.items():
        win_rate = stats["wins"] / stats["bids"] * 100 if stats["bids"] > 0 else 0
        avg_bid = stats["total_amount"] / stats["bids"] if stats["bids"] > 0 else 0
        competitors.append({
            "company": company,
            "total_bids": stats["bids"],
            "total_wins": stats["wins"],
            "win_rate": round(win_rate, 1),
            "avg_bid_crore": round(avg_bid, 2),
            "max_bid": round(max(stats["amounts"]), 2),
        })

    competitors.sort(key=lambda x: x["win_rate"], reverse=True)

    # Category breakdown
    category_stats = {}
    for bid in bids:
        cat = bid.category
        if cat not in category_stats:
            category_stats[cat] = {"bids": 0, "wins": 0, "total_amount": 0}
        category_stats[cat]["bids"] += 1
        category_stats[cat]["wins"] += 1 if bid.won else 0
        category_stats[cat]["total_amount"] += bid.bid_amount

    # RAG Implementation: Generate LLM insight based on bid history
    llm_insight = {}
    try:
        from services.vector_service import build_faiss_index, retrieve_context
        bid_texts = [f"Company {b.company_name} bid {b.bid_amount}Cr in {b.category} {b.state}. Result: {'WON' if b.won else 'LOST'}" for b in bids]
        index = build_faiss_index(bid_texts)
        if index:
            insight_context = retrieve_context(index, bid_texts, category or "All", k=20)
            from services import llm_service
            prompt = f"""Based on this historical bid data:
{insight_context}

Provide a deep strategic competitor insight for the {category or 'General'} sector in STRICT JSON format:
{{
  "executive_summary": "...",
  "swot_analysis": {{
    "strengths": ["...", "..."],
    "weaknesses": ["...", "..."],
    "opportunities": ["...", "..."],
    "threats": ["...", "..."]
  }},
  "dominant_players": ["...", "..."],
  "pricing_trends": "..."
}}"""
            res = await llm_service.chat_completion([
                {"role": "system", "content": "You are a Government Procurement Competitor Intelligence Analyst. Output ONLY valid JSON."},
                {"role": "user", "content": prompt}
            ], max_tokens=1000)
            
            clean = res.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
            import json
            llm_insight = json.loads(clean)
    except Exception as e:
        llm_insight = {"executive_summary": "Analysis unavailable", "swot_analysis": {"strengths": [], "weaknesses": [], "opportunities": [], "threats": []}, "error": str(e)}

    return {
        "llm_insight": llm_insight,
        "top_competitors": competitors[:10],
        "total_analyzed": len(bids),
        "category_breakdown": [
            {
                "category": cat,
                "total_bids": stats["bids"],
                "win_rate": round(stats["wins"] / stats["bids"] * 100, 1) if stats["bids"] else 0,
                "avg_contract_value": round(stats["total_amount"] / stats["bids"], 2) if stats["bids"] else 0,
            }
            for cat, stats in category_stats.items()
        ],
    }


@router.get("/win-probability")
async def predict_win_probability(
    company_turnover: float,
    company_experience: int,
    company_employees: int,
    bid_amount: float,
    tender_budget: float,
    competition_count: int,
    category: str = "IT",
    state: str = "Maharashtra",
    past_wins: int = 0,
    past_bids: int = 0,
):
    from services.ml_service import predict_win_probability
    result = predict_win_probability(
        company_turnover=company_turnover,
        company_experience=company_experience,
        company_employees=company_employees,
        bid_amount=bid_amount,
        tender_budget=tender_budget,
        competition_count=competition_count,
        category=category,
        state=state,
        past_wins=past_wins,
        past_bids=past_bids,
    )
    
    # RAG Implementation: Narrative Explanation
    try:
        from services.vector_service import build_faiss_index, retrieve_context
        from core.database import SessionLocal
        db = SessionLocal()
        bids = db.query(BidHistory).filter(BidHistory.category == category).limit(500).all()
        db.close()
        
        bid_texts = [f"{b.company_name} bid {b.bid_amount}Cr against a {b.company_turnover}Cr turnover. Result: {'WON' if b.won else 'LOST'}" for b in bids]
        index = build_faiss_index(bid_texts)
        if index:
            context = retrieve_context(index, bid_texts, str(bid_amount), k=5)
            from services import llm_service
            prompt = f"Our company is bidding {bid_amount}Cr for a {tender_budget}Cr tender. The ML model gives a win probability of {result['win_probability']}%. Here are 5 similar past bids:\n{context}\nExplain this prediction in 2-3 sentences based on the data."
            explanation = await llm_service.chat_completion([{"role": "user", "content": prompt}], max_tokens=150)
            result["narrative_explanation"] = explanation
    except Exception:
        result["narrative_explanation"] = "Win probability is derived purely from ML heuristics."
        
    return result


@router.get("/monte-carlo")
async def run_monte_carlo(
    bid_amount: float,
    tender_budget: float,
    competition_count: int,
    company_experience: int = 5,
    n_simulations: int = 5000,
):
    from services.ml_service import monte_carlo_simulation
    result = monte_carlo_simulation(
        bid_amount=bid_amount,
        tender_budget=tender_budget,
        competition_count=competition_count,
        company_experience=company_experience,
        n_simulations=min(n_simulations, 10000),
    )
    
    # Generate Generative AI deep statistical JSON
    try:
        from services import llm_service
        import json
        prompt = f"""We ran a Monte Carlo bid simulation (n={result['n_simulations']}).
Tender Budget: ₹{tender_budget}Cr, Our Bid: ₹{bid_amount}Cr.
Optimal Bid: ₹{result['optimal_bid']}Cr.
Win Probability: {result['win_probability']}%, Optimal Prob: {result['optimal_bid_probability']}%.
Profit Analysis: Mean ₹{result['profit_analysis']['mean_profit']}Cr, p10 ₹{result['profit_analysis']['p10_profit']}Cr, p90 ₹{result['profit_analysis']['p90_profit']}Cr.

Provide a deep strategic statistical analysis of these results in STRICT JSON format:
{{
  "executive_summary": "...",
  "risk_reward_ratio": "...",
  "statistical_insights": ["...", "..."],
  "scenario_recommendations": [
    {{"scenario": "Aggressive Bid", "action": "...", "expected_outcome": "..."}},
    {{"scenario": "Conservative Bid", "action": "...", "expected_outcome": "..."}}
  ]
}}"""
        res = await llm_service.chat_completion([
            {"role": "system", "content": "You are a quantitative bidding analyst. Output ONLY valid JSON."},
            {"role": "user", "content": prompt}
        ], max_tokens=1000)
        
        clean = res.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
        result["llm_analysis"] = json.loads(clean)
    except Exception as e:
        result["llm_analysis"] = {"error": str(e), "executive_summary": "AI statistical analysis unavailable", "statistical_insights": []}

    return result


@router.get("/state-map")
async def get_state_map_data(db: Session = Depends(get_db)):
    """
    Returns per-state tender data for India choropleth map.
    Each entry: state, total_tenders, active_tenders, total_budget_cr, top_category
    """
    # Query all active tenders grouped by state
    tenders = db.query(Tender).filter(Tender.status == "active").all()

    state_data = {}
    for t in tenders:
        state = t.state or "Pan India"
        if state not in state_data:
            state_data[state] = {
                "state": state,
                "total_tenders": 0,
                "active_tenders": 0,
                "total_budget_cr": 0.0,
                "categories": {},
            }
        state_data[state]["total_tenders"] += 1
        state_data[state]["active_tenders"] += 1
        state_data[state]["total_budget_cr"] += t.budget_max or 0
        cat = t.category or "Other"
        state_data[state]["categories"][cat] = state_data[state]["categories"].get(cat, 0) + 1

    # Also count closed/awarded tenders
    all_tenders = db.query(Tender).all()
    for t in all_tenders:
        state = t.state or "Pan India"
        if state in state_data and t.status != "active":
            state_data[state]["total_tenders"] += 1

    result = []
    for state, data in state_data.items():
        top_cat = max(data["categories"], key=data["categories"].get) if data["categories"] else "Other"
        result.append({
            "state": state,
            "total_tenders": data["total_tenders"],
            "active_tenders": data["active_tenders"],
            "total_budget_cr": round(data["total_budget_cr"], 2),
            "top_category": top_cat,
            "categories": data["categories"],
        })

    result.sort(key=lambda x: x["total_tenders"], reverse=True)
    return {"states": result, "total_states": len(result)}

class CaseStudyReq(BaseModel):
    tender_id: str

@router.post("/case-study")
async def case_study(req: CaseStudyReq, db: Session = Depends(get_db)):
    tender = db.query(Tender).filter(Tender.tender_id == req.tender_id).first()
    if not tender:
        raise HTTPException(status_code=404, detail="Tender not found")
        
    bids = db.query(BidHistory).filter(BidHistory.category == tender.category).limit(100).all()
    
    import os
    from services.vector_service import build_faiss_index, retrieve_context, chunk_text
    from services import llm_service
    
    bid_texts = [f"{b.company_name} bid {b.bid_amount}Cr for a {b.category} tender in {b.state}. Result: {'WON' if b.won else 'LOST'}" for b in bids]
    index = build_faiss_index(bid_texts)
    context = retrieve_context(index, bid_texts, tender.title, k=5) if index else ""
    
    prompt = f"""Act as a Procurement Strategist. Analyze these past similar tenders to provide a case study and strategy for winning the current tender.
    
    CURRENT TENDER:
    Title: {tender.title}
    Budget: {tender.budget_max}Cr
    
    PAST SIMILAR TENDERS (CASE STUDIES):
    {context}
    
    Return ONLY JSON:
    {{
      "past_insights": "Analysis of past bids...",
      "recommended_bid_range": "e.g. 4.5Cr - 5.0Cr",
      "strategy_points": ["Strategy 1", "Strategy 2"]
    }}
    """
    
    try:
        import json, re
        res = await llm_service.chat_completion([{"role": "user", "content": prompt}])
        match = re.search(r'\{.*\}', res, re.DOTALL)
        return json.loads(match.group(0)) if match else {"past_insights": "Not enough data", "recommended_bid_range": "N/A", "strategy_points": []}
    except:
        return {"past_insights": "Analysis failed", "recommended_bid_range": "N/A", "strategy_points": []}

@router.get("/dashboard")
async def get_dashboard_stats(db: Session = Depends(get_db)):
    from sqlalchemy import extract
    from datetime import datetime

    # Real tender counts
    total_active = db.query(func.count(Tender.id)).filter(Tender.status == "active").scalar() or 0
    total_budget = db.query(func.sum(Tender.budget_max)).scalar() or 0

    # Category breakdown from real data
    cat_rows = (
        db.query(Tender.category, func.count(Tender.id), func.sum(Tender.budget_max))
        .group_by(Tender.category)
        .order_by(func.count(Tender.id).desc())
        .limit(6)
        .all()
    )
    category_breakdown = [
        {"category": row[0] or "Other", "count": row[1], "budget": round(row[2] or 0, 1)}
        for row in cat_rows
    ]

    # Monthly trends from real data (last 6 months)
    monthly_trends = []
    month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    now = datetime.utcnow()
    for i in range(5, -1, -1):
        m = now.month - i
        y = now.year
        if m <= 0:
            m += 12
            y -= 1
        cnt = db.query(func.count(Tender.id)).filter(
            extract("month", Tender.deadline) == m,
            extract("year", Tender.deadline) == y,
        ).scalar() or 0
        bud = db.query(func.sum(Tender.budget_max)).filter(
            extract("month", Tender.deadline) == m,
            extract("year", Tender.deadline) == y,
        ).scalar() or 0
        monthly_trends.append({"month": month_names[m - 1], "tenders": cnt, "budget": round(bud, 1)})

    # Bid history stats
    total_bids = db.query(func.count(BidHistory.id)).scalar() or 0
    total_wins = db.query(func.count(BidHistory.id)).filter(BidHistory.won == True).scalar() or 0
    win_rate = round((total_wins / total_bids * 100) if total_bids > 0 else 0)

    return {
        "monthly_trends": monthly_trends,
        "category_breakdown": category_breakdown,
        "active_tenders": total_active,
        "total_budget_cr": round(total_budget, 0),
        "ai_matches": 124,
        "avg_win_rate": win_rate,
    }

