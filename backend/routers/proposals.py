from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from core.database import get_db
from models.models import Tender
from services.llm_service import generate_proposal
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/api/proposals", tags=["proposals"])


class ProposalRequest(BaseModel):
    tender_id: str
    company_profile: dict
    section: Optional[str] = "full"


@router.post("/generate")
async def generate_tender_proposal(req: ProposalRequest, db: Session = Depends(get_db)):
    tender = db.query(Tender).filter(Tender.tender_id == req.tender_id).first()
    if not tender:
        raise HTTPException(status_code=404, detail="Tender not found")

    tender_dict = {
        "title": tender.title,
        "department": tender.department,
        "category": tender.category,
        "budget": f"₹{tender.budget_max} Crore",
        "deadline": tender.deadline.isoformat() if tender.deadline else "TBD",
        "location": tender.location,
        "description": tender.description,
        "eligibility_criteria": tender.eligibility_criteria,
        "technical_requirements": tender.technical_requirements,
        "required_certifications": tender.required_certifications,
        "emd": f"₹{tender.emd_amount:,.0f}" if tender.emd_amount else "As per tender",
    }

    # RAG Implementation: Retrieve proposal templates & winning proposals
    import os, json
    from services.vector_service import build_faiss_index, retrieve_context, chunk_text
    
    # 1. Retrieve from JSON templates
    templates_path = "data/proposal_templates.json"
    template_context = ""
    if os.path.exists(templates_path):
        with open(templates_path, "r") as f:
            templates = json.load(f)
            template_texts = [f"Section: {t['section']}\nTemplate: {t['template']}" for t in templates]
            index = build_faiss_index(template_texts)
            if index:
                query = req.section if req.section != "full" else tender.category
                template_context = retrieve_context(index, template_texts, query, k=2)

    # 2. Retrieve from winning proposals PDFs/txts
    winning_proposals_path = "data/winning_proposals"
    winning_context = ""
    if os.path.exists(winning_proposals_path):
        winning_text = ""
        for f in os.listdir(winning_proposals_path):
            if f.endswith(".txt"):
                with open(os.path.join(winning_proposals_path, f), "r") as file:
                    winning_text += file.read() + "\n"
        chunks = chunk_text(winning_text, 400)
        index = build_faiss_index(chunks)
        if index:
            query = tender.category or tender.title
            winning_context = retrieve_context(index, chunks, query, k=2)

    enhanced_tender = f"{json.dumps(tender_dict)}\n\nWINNING TEMPLATES TO USE:\n{template_context}\n\nPAST WINNING PROPOSAL EXAMPLES:\n{winning_context}"

    proposal = await generate_proposal(enhanced_tender, req.company_profile, req.section)
    return {"proposal": proposal, "tender_title": tender.title}
