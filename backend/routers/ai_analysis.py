from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, Body
from sqlalchemy.orm import Session
from core.database import get_db
from models.models import Tender
from services import llm_service
from pydantic import BaseModel
from typing import Optional
import json

router = APIRouter(prefix="/api/ai", tags=["ai"])


class EligibilityRequest(BaseModel):
    tender_id: str
    company_profile: dict


class SummarizeRequest(BaseModel):
    tender_id: str


class RiskRequest(BaseModel):
    tender_id: str


def tender_to_dict(t: Tender) -> dict:
    return {
        "title": t.title, "department": t.department, "category": t.category,
        "budget_max": t.budget_max, "deadline": t.deadline.isoformat() if t.deadline else None,
        "location": t.location, "state": t.state, "emd_amount": t.emd_amount,
        "experience_required": t.experience_required, "description": t.description,
        "eligibility_criteria": t.eligibility_criteria, "technical_requirements": t.technical_requirements,
        "required_certifications": t.required_certifications, "competition_level": t.competition_level,
    }


@router.post("/summarize")
async def summarize_tender(req: SummarizeRequest, db: Session = Depends(get_db)):
    tender = db.query(Tender).filter(Tender.tender_id == req.tender_id).first()
    if not tender:
        raise HTTPException(status_code=404, detail="Tender not found")

    # Use cached summary if available
    if tender.ai_summary:
        try:
            return json.loads(tender.ai_summary)
        except Exception:
            pass

    text = f"""
    Title: {tender.title}
    Department: {tender.department}
    Budget: ₹{tender.budget_max} Crore
    Deadline: {tender.deadline}
    Location: {tender.location}
    EMD: ₹{tender.emd_amount:,.0f}
    Experience Required: {tender.experience_required} years
    Description: {tender.description}
    Eligibility: {tender.eligibility_criteria}
    Technical Requirements: {tender.technical_requirements}
    Required Certifications: {tender.required_certifications}
    """

    # RAG Implementation: Summarize info-dense chunks
    from services.vector_service import chunk_text, build_faiss_index, retrieve_context
    chunks = chunk_text(text, 500)
    index = build_faiss_index(chunks)
    query = "budget deadline eligibility experience EMD requirements penalties"
    rag_context = retrieve_context(index, chunks, query, k=5) if index else text

    result = await llm_service.summarize_tender(rag_context)

    # Cache result
    tender.ai_summary = json.dumps(result)
    db.commit()

    return result


@router.post("/eligibility")
async def check_eligibility(req: EligibilityRequest, db: Session = Depends(get_db)):
    tender = db.query(Tender).filter(Tender.tender_id == req.tender_id).first()
    if not tender:
        raise HTTPException(status_code=404, detail="Tender not found")

    requirements = f"""
    Title: {tender.title}
    Category: {tender.category}
    Experience Required: {tender.experience_required} years
    Eligibility Criteria: {tender.eligibility_criteria}
    Required Certifications: {tender.required_certifications}
    Budget: ₹{tender.budget_max} Crore (Turnover >= 2x budget recommended)
    EMD: ₹{tender.emd_amount:,.0f}
    """

    # RAG Implementation: Check eligibility against actual Govt Rules
    import os
    from services.vector_service import chunk_text, build_faiss_index, retrieve_context
    rules_dir = "data/govt_rules"
    rules_text = ""
    if os.path.exists(rules_dir):
        for f in os.listdir(rules_dir):
            if f.endswith(".txt"):
                with open(os.path.join(rules_dir, f), "r") as file:
                    rules_text += file.read() + "\n"
    
    chunks = chunk_text(rules_text, 400)
    index = build_faiss_index(chunks)
    query = f"{tender.category} {tender.budget_max} {tender.eligibility_criteria}"
    retrieved_rules = retrieve_context(index, chunks, query, k=3) if index else ""

    enhanced_requirements = requirements + "\n\nAPPLICABLE GOVT RULES:\n" + retrieved_rules

    result = await llm_service.check_eligibility(enhanced_requirements, req.company_profile)
    return result


@router.post("/risk")
async def analyze_risk(req: RiskRequest, db: Session = Depends(get_db)):
    tender = db.query(Tender).filter(Tender.tender_id == req.tender_id).first()
    if not tender:
        raise HTTPException(status_code=404, detail="Tender not found")

    # RAG Implementation: Analyze risks against historical dispute cases
    import os
    from services.vector_service import chunk_text, build_faiss_index, retrieve_context
    risk_dir = "data/risk_cases"
    risk_text = ""
    if os.path.exists(risk_dir):
        for f in os.listdir(risk_dir):
            if f.endswith(".txt"):
                with open(os.path.join(risk_dir, f), "r") as file:
                    risk_text += file.read() + "\n"
    
    chunks = chunk_text(risk_text, 500)
    index = build_faiss_index(chunks)
    query = f"{tender.category} {tender.budget_max} {tender.department}"
    past_cases = retrieve_context(index, chunks, query, k=2) if index else ""

    enhanced_context = f"{tender.title} {tender.description}\n\nHISTORICAL RISKS:\n{past_cases}"

    result = await llm_service.analyze_risk(enhanced_context)
    return result


@router.post("/upload-pdf-summary")
async def upload_pdf_summary(file: UploadFile = File(...)):
    """Upload a tender PDF and extract AI summary."""
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files supported")

    content = await file.read()

    # Try pdfplumber extraction
    try:
        import pdfplumber
        import io
        text = ""
        with pdfplumber.open(io.BytesIO(content)) as pdf:
            for page in pdf.pages[:10]:  # First 10 pages
                text += page.extract_text() or ""
    except Exception:
        text = f"PDF file: {file.filename} (text extraction unavailable)"

    if len(text.strip()) < 50:
        text = f"Uploaded tender document: {file.filename}. Please analyze based on filename context."

    # RAG Implementation
    from services.vector_service import chunk_text, build_faiss_index, retrieve_context
    chunks = chunk_text(text, 800)
    index = build_faiss_index(chunks)
    query = "project name department budget deadline EMD location category requirements eligibility risk summary"
    rag_context = retrieve_context(index, chunks, query, k=5) if index else text

    result = await llm_service.summarize_tender(rag_context)
    return result

from fastapi import File, UploadFile, Form
import shutil

@router.post("/compliance-check")
async def compliance_check(
    tender_id: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    tender = db.query(Tender).filter(Tender.tender_id == tender_id).first()
    if not tender:
        raise HTTPException(status_code=404, detail="Tender not found")
        
    import tempfile, os
    from services.scraper_service import extract_text_from_pdf
    from services.vector_service import build_faiss_index, retrieve_context, chunk_text
    from services import llm_service
    
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
        shutil.copyfileobj(file.file, tmp)
        tmp_path = tmp.name
        
    try:
        doc_text = extract_text_from_pdf(tmp_path)
    finally:
        os.remove(tmp_path)
        
    chunks = chunk_text(doc_text, 400)
    index = build_faiss_index(chunks)
    context = retrieve_context(index, chunks, tender.eligibility_criteria or tender.title, k=4) if index else doc_text[:1000]
    
    prompt = f"""Act as a strict Government Compliance Officer. Review the provided document excerpt against the tender's eligibility requirements.
    
    TENDER REQUIREMENTS:
    {tender.eligibility_criteria}
    {tender.technical_requirements}
    
    DOCUMENT EXCERPT:
    {context}
    
    Return ONLY JSON:
    {{
      "status": "Pass/Fail/Partial",
      "missing_elements": ["List of missing requirements"],
      "verified_elements": ["List of requirements verified in doc"],
      "feedback": "Detailed explanation"
    }}
    """
    
    try:
        import json, re
        res = await llm_service.chat_completion([{"role": "user", "content": prompt}])
        match = re.search(r'\{.*\}', res, re.DOTALL)
        return json.loads(match.group(0)) if match else {"status": "Fail", "missing_elements": [], "verified_elements": [], "feedback": "Failed to parse document."}
    except:
        return {"status": "Fail", "missing_elements": [], "verified_elements": [], "feedback": "Failed to analyze document."}
