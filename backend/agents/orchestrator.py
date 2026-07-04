"""
Multi-Agent Tender Analysis System
6 specialized AI agents working in parallel, each analyzing a different dimension.
"""
import asyncio
import json
from typing import AsyncGenerator
from services.llm_service import chat_completion


class BaseAgent:
    def __init__(self, name: str, role: str, emoji: str):
        self.name = name
        self.role = role
        self.emoji = emoji

    async def analyze(self, tender: dict, company: dict = None) -> dict:
        raise NotImplementedError


class TenderReaderAgent(BaseAgent):
    def __init__(self):
        super().__init__("Tender Reader", "Document Parser & Extractor", "📄")

    async def analyze(self, tender: dict, company: dict = None) -> dict:
        prompt = f"""Analyze this government tender document as an expert procurement analyst.

TENDER:
{json.dumps(tender, indent=2)}

Provide a comprehensive structured analysis:
1. Document Quality Score (1-10)
2. Key Deliverables (bullet list)
3. Hidden Requirements (often missed by bidders)
4. Important Clauses to note
5. Technical Complexity Level
6. Estimated effort/team size needed
7. Success criteria defined in tender

Be specific and actionable. Format as clear sections."""

        response = await chat_completion([
            {"role": "system", "content": "You are an expert government tender document analyst with 15 years experience in Indian procurement."},
            {"role": "user", "content": prompt}
        ], temperature=0.3, max_tokens=1500)

        return {
            "agent": self.name,
            "emoji": self.emoji,
            "role": self.role,
            "analysis": response,
            "status": "completed"
        }


class EligibilityAgent(BaseAgent):
    def __init__(self):
        super().__init__("Eligibility Analyzer", "Qualification & Compliance Expert", "✅")

    async def analyze(self, tender: dict, company: dict = None) -> dict:
        company_info = json.dumps(company or {}, indent=2) if company else "Generic mid-size IT company, 5 years experience, GST registered, ISO 9001 certified"

        prompt = f"""Perform a detailed eligibility analysis for this tender.

TENDER REQUIREMENTS:
{json.dumps(tender, indent=2)}

COMPANY PROFILE:
{company_info}

Analyze:
1. Mandatory Qualification Requirements (Met/Not Met/Partial)
2. Technical Qualification Requirements
3. Financial Requirements (Turnover, EMD, Bank Guarantee)
4. Document Checklist (complete list of required documents)
5. Eligibility Score: XX/100
6. Critical Gaps (if any)
7. Steps to become eligible (if gaps exist)

Be precise with percentages and specific criteria."""

        response = await chat_completion([
            {"role": "system", "content": "You are an expert in Indian government procurement eligibility assessment and GFR 2017 rules."},
            {"role": "user", "content": prompt}
        ], temperature=0.2, max_tokens=1500)

        return {
            "agent": self.name,
            "emoji": self.emoji,
            "role": self.role,
            "analysis": response,
            "status": "completed"
        }


class RiskAgent(BaseAgent):
    def __init__(self):
        super().__init__("Risk Analyzer", "Risk & Red Flag Detector", "⚠️")

    async def analyze(self, tender: dict, company: dict = None) -> dict:
        prompt = f"""Perform a comprehensive risk assessment for this government tender bid.

TENDER:
{json.dumps(tender, indent=2)}

Identify and score ALL risks:

1. **Timeline Risk** — Is the deadline realistic?
2. **Financial Risk** — EMD, payment terms, retention money risks
3. **Technical Risk** — Can requirements actually be delivered?
4. **Competition Risk** — How many competitors likely? Big players?
5. **Regulatory Risk** — Any compliance landmines?
6. **Scope Creep Risk** — Ambiguous requirements that can expand
7. **Political/Administrative Risk** — Likelihood of cancellation/delay
8. **Force Majeure Risk** — External factors

For each risk: severity (High/Medium/Low), probability (%), and mitigation strategy.
Overall Risk Score: XX/100
Final Recommendation: Go / Proceed with Caution / Avoid"""

        response = await chat_completion([
            {"role": "system", "content": "You are a senior risk consultant specializing in Indian government contract risk assessment."},
            {"role": "user", "content": prompt}
        ], temperature=0.3, max_tokens=1500)

        return {
            "agent": self.name,
            "emoji": self.emoji,
            "role": self.role,
            "analysis": response,
            "status": "completed"
        }


class CompetitorAgent(BaseAgent):
    def __init__(self):
        super().__init__("Competitor Analyzer", "Market Intelligence Expert", "🕵️")

    async def analyze(self, tender: dict, company: dict = None) -> dict:
        prompt = f"""Analyze the competitive landscape for this government tender.

TENDER:
{json.dumps(tender, indent=2)}

Provide intelligence on:
1. **Expected Number of Bidders** (estimate based on category, budget, complexity)
2. **Likely Key Competitors** — Name typical companies that bid in this space
3. **Market Leaders** in this category for government tenders
4. **Typical Winning Bid Range** (% of budget)
5. **Competitor Strengths** — What do top competitors usually offer?
6. **Your Differentiation Strategy** — How to stand out
7. **Barriers to Entry** — What makes this tender selective?
8. **Strategic Insights** — Timing, pricing strategy, partnership recommendations

Use realistic examples of Indian IT/construction/sector companies as appropriate."""

        response = await chat_completion([
            {"role": "system", "content": "You are a market intelligence expert specializing in Indian government tender competitive analysis."},
            {"role": "user", "content": prompt}
        ], temperature=0.4, max_tokens=1500)

        return {
            "agent": self.name,
            "emoji": self.emoji,
            "role": self.role,
            "analysis": response,
            "status": "completed"
        }


class ProposalAgent(BaseAgent):
    def __init__(self):
        super().__init__("Proposal Writer", "Technical Proposal Expert", "✍️")

    async def analyze(self, tender: dict, company: dict = None) -> dict:
        company_info = json.dumps(company or {}, indent=2) if company else "Generic IT services company"

        prompt = f"""Create a compelling executive summary and key proposal talking points for this tender.

TENDER:
{json.dumps(tender, indent=2)}

COMPANY:
{company_info}

Generate:
1. **Executive Summary** (3 powerful paragraphs that open the proposal)
2. **Key Value Propositions** (5 bullet points that differentiate from competitors)
3. **Methodology Overview** (structured approach to deliver this project)
4. **Risk Mitigation Statements** (how you'll handle key risks)
5. **Proof Points** (what past experience/certifications to highlight)
6. **Pricing Strategy Notes** (how to present the commercial bid)
7. **Winning Angle** — The single most compelling reason to choose your company

Make it professional, concise, and persuasive for Indian government evaluators."""

        response = await chat_completion([
            {"role": "system", "content": "You are a senior technical proposal writer who has won 100+ government tenders in India."},
            {"role": "user", "content": prompt}
        ], temperature=0.5, max_tokens=1500)

        return {
            "agent": self.name,
            "emoji": self.emoji,
            "role": self.role,
            "analysis": response,
            "status": "completed"
        }


class FinancialAgent(BaseAgent):
    def __init__(self):
        super().__init__("Financial Analyzer", "Budget & Profitability Expert", "💰")

    async def analyze(self, tender: dict, company: dict = None) -> dict:
        prompt = f"""Perform a detailed financial analysis for bidding on this government tender.

TENDER:
{json.dumps(tender, indent=2)}

Analyze:
1. **Budget Analysis**
   - Is the budget realistic for the scope?
   - Estimated cost to deliver (materials + labor + overhead)
   - Gross Margin estimate (%)

2. **EMD & Security Deposit**
   - EMD amount and its impact on cash flow
   - Bank guarantee requirements and cost
   - Retention money (typically 5-10%)

3. **Payment Terms Analysis**
   - Likely milestone-based payment structure
   - Working capital requirements
   - Cash flow timeline (months to first payment)

4. **Hidden Costs**
   - Mobilization costs
   - Compliance and documentation costs
   - Insurance requirements

5. **Profitability Assessment**
   - Minimum viable bid for profitability
   - Recommended bid with X% margin
   - Break-even analysis

6. **Financial Risk Score**: XX/100

Provide specific ₹ amounts where possible."""

        response = await chat_completion([
            {"role": "system", "content": "You are a CFO-level financial analyst specializing in Indian government contract economics and working capital management."},
            {"role": "user", "content": prompt}
        ], temperature=0.2, max_tokens=1500)

        return {
            "agent": self.name,
            "emoji": self.emoji,
            "role": self.role,
            "analysis": response,
            "status": "completed"
        }


class AgentOrchestrator:
    """Orchestrates all 6 agents and produces unified intelligence report."""

    def __init__(self):
        self.agents = [
            TenderReaderAgent(),
            EligibilityAgent(),
            RiskAgent(),
            CompetitorAgent(),
            ProposalAgent(),
            FinancialAgent(),
        ]

    async def run_all(self, tender: dict, company: dict = None, selected_agents: list = None) -> list:
        """Run all agents in parallel and return results."""
        agents_to_run = self.agents
        if selected_agents:
            agents_to_run = [a for a in self.agents if a.name in selected_agents]

        tasks = [agent.analyze(tender, company) for agent in agents_to_run]
        results = await asyncio.gather(*tasks, return_exceptions=True)

        output = []
        for i, result in enumerate(results):
            if isinstance(result, Exception):
                output.append({
                    "agent": agents_to_run[i].name,
                    "emoji": agents_to_run[i].emoji,
                    "role": agents_to_run[i].role,
                    "analysis": f"Agent encountered an error: {str(result)}",
                    "status": "error"
                })
            else:
                output.append(result)
        return output

    async def generate_unified_report(self, agent_results: list, tender: dict) -> dict:
        """Generate a unified strategic intelligence report from all agent outputs in JSON format."""
        agents_summary = "\n\n".join([
            f"=== {r['agent']} ===\n{r['analysis'][:600]}..."
            for r in agent_results if r['status'] == 'completed'
        ])

        prompt = f"""You are the Chief Strategy Officer synthesizing multi-agent intelligence into a JSON briefing.
        
TENDER: {tender.get('title')}
BUDGET: ₹{tender.get('budget_max')} Crore
DEADLINE: {tender.get('deadline')}

AGENT REPORTS SUMMARY:
{agents_summary}

Create a STRATEGIC INTELLIGENCE BRIEFING strictly formatted as JSON. Return ONLY JSON matching this structure:
{{
  "recommendation": {{
    "decision": "GO" | "NO-GO" | "CONDITIONAL",
    "reasoning": "...",
    "opportunity_score": 85,
    "confidence_level": "High" | "Medium" | "Low"
  }},
  "strategies": [
    {{"title": "...", "description": "..."}}
  ],
  "action_items": [
    {{"urgency": "High" | "Medium" | "Low", "task": "..."}}
  ],
  "risk_overview": {{
    "severity": "Critical" | "High" | "Medium" | "Low",
    "key_risk": "..."
  }}
}}"""

        try:
            response = await chat_completion([
                {"role": "system", "content": "You are a Chief Strategy Officer. Output ONLY valid JSON."},
                {"role": "user", "content": prompt}
            ], temperature=0.2, max_tokens=1500)
            
            clean = response.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
            return json.loads(clean)
        except Exception as e:
            return {
                "recommendation": {"decision": "ERROR", "reasoning": str(e), "opportunity_score": 0, "confidence_level": "Low"},
                "strategies": [],
                "action_items": [],
                "risk_overview": {"severity": "Low", "key_risk": "Failed to generate report"}
            }
