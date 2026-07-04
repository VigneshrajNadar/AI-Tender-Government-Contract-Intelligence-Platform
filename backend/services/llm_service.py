"""
OpenRouter LLM Service — wraps API calls for all modules.
"""
import httpx
import json
from core.config import get_settings

settings = get_settings()

HEADERS = {
    "Authorization": f"Bearer {settings.openrouter_api_key}",
    "Content-Type": "application/json",
    "HTTP-Referer": "https://tender-intelligence-platform.com",
    "X-Title": "AI Tender Intelligence Platform",
}


async def chat_completion(messages: list, model: str = None, temperature: float = 0.3, max_tokens: int = 2048) -> str:
    """Generic LLM call via OpenRouter."""
    payload = {
        "model": model or settings.llm_model,
        "messages": messages,
        "temperature": temperature,
        "max_tokens": max_tokens,
    }
    async with httpx.AsyncClient(timeout=60.0) as client:
        response = await client.post(
            f"{settings.openrouter_base_url}/chat/completions",
            headers=HEADERS,
            json=payload,
        )
        response.raise_for_status()
        data = response.json()
        return data["choices"][0]["message"]["content"]


async def summarize_tender(tender_text: str) -> dict:
    """Extract structured summary from tender document text."""
    system = """You are an expert Indian government tender analyst. 
Extract structured information from tender documents.
Always respond with valid JSON only — no markdown, no explanations."""

    user = f"""Extract the following fields from this tender document and return as JSON:
{{
  "project": "Project name/title",
  "department": "Issuing department",
  "budget": "Budget amount in ₹ Crore",
  "deadline": "Submission deadline date",
  "experience_required": "Minimum years of experience",
  "emd": "EMD/Earnest Money Deposit amount",
  "location": "Project location",
  "category": "Category (IT/Construction/Healthcare/Manufacturing/Education/Electronics)",
  "key_requirements": ["list", "of", "key", "requirements"],
  "eligibility_summary": "2-3 line eligibility summary",
  "risk_level": "Low/Medium/High",
  "tech_complexity": "Low/Medium/High",
  "estimated_competitors": "Integer or range (e.g. 5-10)",
  "recommended_action": "Bid / Partner / Avoid / Monitor",
  "compliance_overhead": "Low/Medium/High",
  "summary": "3-4 line project summary",
  "swot_analysis": {{
    "strengths": ["Strength 1"],
    "weaknesses": ["Weakness 1"],
    "opportunities": ["Opportunity 1"],
    "threats": ["Threat 1"]
  }},
  "execution_roadmap": [
    {{"phase": "Phase 1: Mobilization", "duration": "1 Month", "key_deliverables": "Resource allocation"}}
  ],
  "budget_breakdown": [
    {{"component": "Hardware", "estimated_pct": 40}}
  ]
}}

TENDER DOCUMENT:
{tender_text[:4000]}"""

    content = await chat_completion([
        {"role": "system", "content": system},
        {"role": "user", "content": user},
    ], temperature=0.2, max_tokens=1500)

    try:
        import re
        match = re.search(r'\{.*\}', content, re.DOTALL)
        if match:
            clean = match.group(0)
            return json.loads(clean)
        else:
            return {"summary": content, "error": "Could not parse structured output"}
    except Exception:
        return {"summary": content, "error": "Could not parse structured output"}


async def check_eligibility(tender_requirements: str, company_profile: dict) -> dict:
    """Check company eligibility against tender requirements."""
    system = """You are an expert in Indian government procurement rules and Eligibility Audits.
Analyze eligibility strictly and return a deep Gap Analysis Matrix in valid JSON only."""

    user = f"""Analyze if this company meets the tender eligibility requirements.

TENDER REQUIREMENTS:
{tender_requirements}

COMPANY PROFILE:
{json.dumps(company_profile, indent=2)}

Return exactly valid JSON in this format:
{{
  "eligibility_score": 85,
  "verdict": "Eligible / Partially Eligible / Not Eligible",
  "executive_summary": "Detailed 3-sentence summary of their eligibility status.",
  "gap_analysis_matrix": [
    {{"category": "Financial", "requirement": "₹100 Cr Turnover", "status": "Met", "gap": "None", "resolution": ""}},
    {{"category": "Technical", "requirement": "CMMI Level 3", "status": "Not Met", "gap": "Missing certification", "resolution": "Partner with CMMI Level 3 firm"}}
  ],
  "compliance_risks": ["Risk 1", "Risk 2"],
  "next_steps": ["Action 1", "Action 2"]
}}"""

    content = await chat_completion([
        {"role": "system", "content": system},
        {"role": "user", "content": user},
    ], temperature=0.2, max_tokens=1500)
    try:
        import re
        match = re.search(r'\{.*\}', content, re.DOTALL)
        if match:
            return json.loads(match.group(0))
        else:
            raise ValueError("No JSON found")
    except Exception:
        return {"eligibility_score": 50, "verdict": "Analysis pending", "analysis": content}


async def generate_proposal(tender: dict, company: dict, section: str = "full") -> str:
    """Generate professional tender proposal using LLM."""
    system = """You are an expert technical proposal writer and bid manager specializing in Indian government tenders.
Write an exhaustive, enterprise-grade, winning technical proposal that demonstrates deep technical competency.
Your output must be formatted in extremely rich GitHub Flavored Markdown (GFM). Use bolding, tables, bullet points, numbered lists, blockquotes, and headers to structure the document beautifully."""

    user = f"""Generate a COMPLETE, EXHAUSTIVE, multi-page technical proposal for this government tender.

TENDER DETAILS:
{json.dumps(tender, indent=2)}

COMPANY PROFILE:
{json.dumps(company, indent=2)}

Generate a highly professional, comprehensive proposal with these EXACT sections, formatted beautifully in Markdown:

# 📄 COVER LETTER
(Formal cover letter addressing the tendering authority, referencing the Tender ID, and stating commitment to delivery)

---

# 1️⃣ EXECUTIVE SUMMARY
(3-4 detailed paragraphs outlining our core value proposition, why we are the best fit, and a summary of our approach)

---

# 2️⃣ UNDERSTANDING OF REQUIREMENTS
(Break down the scope of work into a detailed bulleted list. Demonstrate that we understand the core challenges and deliverables)

---

# 3️⃣ TECHNICAL APPROACH & METHODOLOGY
(Deep dive into exactly how we will execute the project. Include architecture, tools, frameworks, and a phased execution strategy)

---

# 4️⃣ PROJECT PLAN & TIMELINE
(Create a detailed Markdown table with columns: Phase, Milestone, Deliverables, Duration (Weeks), Dependencies)

---

# 5️⃣ RESOURCE ALLOCATION & TEAM COMPOSITION
(Create a detailed Markdown table with columns: Role, Key Responsibilities, Required Experience, Allocation %)

---

# 6️⃣ PAST EXPERIENCE & CASE STUDIES
(List relevant past projects. For each, include: Client, Scope, Budget, and Key Achievements)

---

# 7️⃣ RISK MANAGEMENT & QUALITY ASSURANCE
(Create a Risk Matrix table: Risk Category, Potential Impact, Mitigation Strategy. Also detail the QA plan)

---

# 8️⃣ COMMERCIAL SUMMARY
(A high-level summary of the pricing structure and payment milestones, without exposing exact proprietary numbers)

---

Use highly professional language appropriate for government tenders in India. Ensure the markdown uses varied syntax (like blockquotes for important notes, bolding for emphasis, tables for structured data)."""

    return await chat_completion([
        {"role": "system", "content": system},
        {"role": "user", "content": user},
    ], temperature=0.5, max_tokens=4096)


async def analyze_risk(tender: dict) -> dict:
    """Perform AI risk analysis on a tender."""
    system = """You are an expert in government tender risk assessment in India.
Provide detailed risk analysis. Return JSON only."""

    user = f"""Analyze risks for this tender:
{json.dumps(tender, indent=2)}

Return JSON:
{{
  "overall_risk_score": 65,
  "risk_level": "Medium",
  "financial_impact_estimate": "High/Medium/Low",
  "probability_of_delay": "Percentage (e.g. 40%)",
  "compliance_check_status": "Pass/Warning/Fail",
  "competitor_risk_multiplier": "1.0x to 2.5x",
  "risks": [
    {{"category": "Timeline Risk", "score": 80, "description": "30-day deadline is very tight", "severity": "High"}},
    {{"category": "Operational Risk", "score": 75, "description": "High likelihood of labor shortage in this region", "severity": "High"}},
    {{"category": "Financial Risk", "score": 40, "description": "EMD amount is reasonable", "severity": "Low"}},
    {{"category": "Technical Risk", "score": 55, "description": "Complex integration requirements", "severity": "Medium"}},
    {{"category": "Geopolitical Risk", "score": 30, "description": "Local state elections might delay approvals", "severity": "Low"}}
  ],
  "recommendations": ["list of mitigation strategies"],
  "go_no_go": "Go / Consider / No-Go"
}}"""

    content = await chat_completion([
        {"role": "system", "content": system},
        {"role": "user", "content": user},
    ], temperature=0.2, max_tokens=1500)
    try:
        import re
        match = re.search(r'\{.*\}', content, re.DOTALL)
        if match:
            return json.loads(match.group(0))
        else:
            raise ValueError("No JSON found")
    except Exception:
        return {"overall_risk_score": 50, "risk_level": "Medium", "risks": [], "go_no_go": "Consider"}
