# AI Tender & Government Contract Intelligence Platform

**Complete Project Architecture, Technical Documentation & RAG Integration**  
*Mini Project — Semester V | Department of Information Technology*  
*SIES Graduate School of Technology (Autonomous), Nerul, Navi Mumbai*  
*Version 2.0 — RAG Enhanced*

---

## 1. Project Overview & Objectives
The AI Tender & Government Contract Intelligence Platform is a full-stack web application that automates the entire lifecycle of government procurement participation for businesses and MSMEs in India. It aggregates live tenders from GeM, CPPP, and state portals, applies AI to analyze eligibility, risks, and competition, and generates complete bid proposals — reducing tender processing time from days to minutes. Version 2.0 adds a complete RAG (Retrieval-Augmented Generation) layer across 13 AI features.

### Problem Being Solved
* Tenders are scattered across 30+ portals (GeM, CPPP, state e-tendering sites) with no unified discovery.
* Eligibility checking is manual — companies waste time on tenders they cannot win.
* No tool provides AI-generated proposals, risk scoring, or competitor intelligence for Indian govt bids.
* MSMEs lack access to procurement intelligence that large enterprises have through expensive consultants.
* Bid preparation takes 3–7 days manually; our platform reduces it to under 30 minutes.

### Core Objectives
| Objective | Details |
| --- | --- |
| Real-Time Tender Discovery | Scrape and aggregate active tenders from GeM, CPPP, NIC eTenders with auto-refresh every 6 hours using APScheduler. |
| AI Eligibility Checker | Match company profile against tender criteria + RAG over GFR 2017 rules for compliance check. |
| Multi-Agent Analysis | 6 specialized AI agents run in parallel (Reader, Eligibility, Risk, Competitor, Proposal, Financial). |
| Win Probability Prediction | ML model (ensemble + feature engineering) + RAG narrative explanation from bid_history. |
| AI Proposal Generator | LLM-powered drafting + RAG over winning proposal templates for context-grounded generation. |
| Competitor Intelligence | Market analysis + RAG over bid_history embeddings for data-backed competitor analysis. |
| Alert System | Set keyword/category/budget alerts and receive notifications when matching tenders are published. |
| RAG Knowledge Base | 13 features grounded in real govt rules, case studies, bid history, and domain documents. |

## 2. System Architecture
The platform follows a **3-Tier Architecture**: React.js Frontend → FastAPI Backend → SQLite Database.  
AI intelligence is powered by OpenRouter LLM API. Vector similarity search uses FAISS + Sentence Transformers. **Version 2.0 adds a RAG Layer** between the LLM service and all AI routers — every AI call is now grounded in retrieved context from knowledge bases and database embeddings.

```text
+---------------------------------------------------------+
| FRONTEND - React.js + Vite (35 Pages)                   |
| React Router v6 | Framer Motion | Tailwind | Recharts   |
| CompanyContext (Global State)                           |
+-------------------------+-------------------------------+
                          | REST API (JSON over HTTP)
                          v
+---------------------------------------------------------+
| BACKEND - FastAPI (Python 3.11)                         |
| Routers: tenders, ai_analysis, proposals, agents,       |
| analytics, company, advanced_ai, competitors, phase1    |
|                                                         |
| +------------------------------------------------------+ |
| | RAG LAYER (NEW in v2.0)                              | |
| | vector_service.py:                                   | |
| | chunk_text(text, 500) -- splits doc into chunks      | |
| | build_faiss_index(chunks) -- embeds + indexes        | |
| | retrieve_context(index, chunks, query, k=3)          | |
| | Knowledge Bases: govt_rules/, risk_cases/,           | |
| | fraud_patterns/, growth_stories/, proposal_          | |
| | templates.json, problematic_clauses.txt              | |
| +------------------------------------------------------+ |
|                                                         |
| Services: llm_service | ml_service | scraper | vector   |
| Agents: TenderReader | Eligibility | Risk | Competitor  |
|         Proposal | Financial                            |
| APScheduler: scrape GeM + CPPP + NIC every 6 hrs        |
+-------------------------+-------------------------------+
                          | SQLAlchemy ORM
                          v
+---------------------------------------------------------+
| DATABASE - SQLite (tender_platform.db)                  |
| Tables: tenders | companies | bid_history | alerts |  |
| notifications                                           |
+---------------------------------------------------------+
                          |
                          v
+---------------------------------------------------------+
| EXTERNAL APIS & DATA SOURCES                            |
| OpenRouter LLM API (Claude Sonnet / GPT-4o)             |
| GeM Portal (gem.gov.in) - BeautifulSoup scraping        |
| CPPP (eprocure.gov.in) - BeautifulSoup scraping         |
| NIC eTenders - Web Scraping | data.gov.in - Open Data   |
+---------------------------------------------------------+
```

## 3. Technology Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| **Frontend** | React.js 18 + Vite | SPA framework with fast HMR dev server |
| | React Router v6 | Client-side routing for 35+ pages |
| | Framer Motion | Page transition animations (spring physics) |
| | Tailwind CSS | Utility-first CSS for rapid UI development |
| | Recharts | Data visualization — bar, line, pie, radar charts |
| **Backend** | FastAPI (Python 3.11) | High-performance async REST API framework |
| | SQLAlchemy | ORM for database models and queries |
| | APScheduler | Background job scheduler for periodic scraping |
| | BeautifulSoup4 | Web scraping of GeM, CPPP, NIC portals |
| | httpx | Async HTTP client for LLM API calls |
| **Database** | SQLite (tender_platform.db)| Lightweight relational DB; 5 tables |
| **AI / ML** | OpenRouter API | LLM gateway — Claude Sonnet / GPT-4o |
| | FAISS (faiss-cpu) | Vector similarity search — RAG retrieval engine |
| | Sentence Transformers | all-MiniLM-L6-v2 — 384-dim text embeddings |
| | scikit-learn | RandomForest + GradientBoosting for win prediction |
| | NumPy | Feature engineering and mathematical operations |
| **RAG (NEW)**| `chunk_text()` | Splits tender/doc text into 500-char chunks |
| | `build_faiss_index()`| Embeds chunks → FAISS IndexFlatIP |
| | `retrieve_context()` | Top-K cosine similarity chunk retrieval |
| | Knowledge Base Files | govt_rules/, risk_cases/, fraud_patterns/, etc. |

## 4. Database Models (SQLAlchemy ORM)
The SQLite database has **5 tables** defined in `backend/models/models.py`.

* **tenders**: id, tender_id, title, department, category, budget_min, budget_max, deadline, published_date, location, state, emd_amount, experience_required, description, eligibility_criteria, technical_requirements, source_portal, source_url, status, risk_score, competition_level, tags, required_certifications, embedding_vector, ai_summary.
* **companies**: id, name, sector, employee_count, annual_turnover, years_experience, state, city, gst_registered, pan_registered, certifications, past_projects, past_tender_wins, past_tender_bids, profile_data.
* **bid_history**: id, tender_id, tender_title, category, company_name, bid_amount, won, competition_count, company_turnover, company_experience, company_employees, bid_date, state.
* **alerts**: id, name, category, budget_min, budget_max, state, keywords, email, telegram_chat_id, active.
* **notifications**: id, title, message, tender_id, type, read, created_at.

## 5. Backend — FastAPI Routers & API Endpoints
The backend has 9 routers, all prefixed with `/api/`. **RAG-enhanced endpoints are marked with ★**.

* **tenders**: GET `/api/tenders`, GET `/api/tenders/{id}`, POST `/api/tenders/scrape`
* **ai_analysis**: POST `/api/ai/summarize` (★), POST `/api/ai/eligibility` (★), POST `/api/ai/risk` (★), POST `/api/ai/compliance-check`
* **recommendations**: POST `/api/recommendations`
* **analytics**: GET `/api/analytics/overview`
* **proposals**: POST `/api/proposals/generate` (★)
* **agents**: POST `/api/agents/run`, POST `/api/agents/unified-report`
* **company**: GET/POST `/api/company/profile`
* **advanced_ai**: POST `/api/advanced/win-probability`, POST `/api/advanced/monte-carlo`, GET `/api/advanced/fraud-detect` (★), POST `/api/advanced/tender-qa` (★), GET `/api/advanced/market-forecast` (★), POST `/api/advanced/contract-risk` (★), POST `/api/advanced/policy-assistant` (★), POST `/api/advanced/dispute-check` (★)
* **competitors**: GET `/api/competitors/analysis` (★)
* **phase1**: POST `/api/phase1/growth-plan` (★), GET `/api/phase1/department-intel` (★)

## 6. Multi-Agent AI System
The platform uses an **AgentOrchestrator** with **6 specialized AI agents** running in parallel via `asyncio.gather()`. 

* **TenderReaderAgent** (Document Parser): Scores doc quality, extracts deliverables, hidden requirements, clauses, technical complexity.
* **EligibilityAgent** (Compliance Expert): Checks mandatory qualifications, technical/financial requirements, generates checklist, Gap analysis.
* **RiskAgent** (Risk Detector): Scores 8 risk dimensions (Timeline, Financial, Technical, Competition, Regulatory, Scope Creep, Political, Force Majeure). Returns GO/PROCEED/AVOID.
* **CompetitorAgent** (Market Intel): Estimates bidder count, identifies competitors, winning bid range, differentiation strategy.
* **ProposalAgent** (Proposal Expert): Generates Executive Summary, 5 value propositions, methodology, proof points, pricing strategy.
* **FinancialAgent** (Budget Expert): Budget realism, cost breakdown, gross margin %, EMD impact, working capital, break-even.

## 7. ML & AI Services

### Win Probability Predictor
Predicts bid win probability using an **ensemble heuristic model** with engineered features like `log_turnover`, `log_employees`, `bid_ratio`, `win_rate`, encoded categories, and Monte Carlo simulations (1000 iterations).

### Vector Recommendation Engine
Uses **FAISS + Sentence Transformers (all-MiniLM-L6-v2)** for 384-dim embeddings. Features new RAG functions: `chunk_text()`, `build_faiss_index()`, and `retrieve_context()`.

## 8. Frontend — React Pages (35 Modules)
Built with React 18 + Vite. Global state via `CompanyContext`. 35 comprehensive pages including:
* Dashboard, Tender Browser, Tender Detail
* AI Recommendations, AI Summarizer (★), Eligibility Checker (★), Risk Analysis (★)
* Multi-Agent System, Win Predictor, Strategy Simulator, Competitor Intel (★), Proposal Generator (★)
* Alert Center, Company Profile, Health Score, Fraud Detection (★)
* Tender Q&A (★), Market Forecast (★), Multi-Language translation
* AI Copilot, Tender Difficulty, Vendor Partners, Department Intel (★), Growth Planner (★)
* Bid Reviewer, Learning Engine, Project Capacity, Similarity Search, Win Analysis
* Contract Risk (★), India Map, Knowledge Graph.

## 9. Data Flow & Request Lifecycle
* **Tender Discovery**: APScheduler triggers background scrape every 6 hours → parses HTML from GeM/CPPP/NIC → saves to DB → available to frontend.
* **RAG-Enhanced AI Request Flow**: User clicks AI feature → Frontend POSTs to endpoint → Router chunks tender text + loads KB files → FAISS indexes and retrieves top-k chunks → LLM gets grounded context → Returns hallucination-free response.
* **Recommendation Flow**: User saves company profile → SentenceTransformer encodes to 384-dim vector → FAISS search for cosine similarity over tender embeddings → Boosted matches returned.

## 10. Key Features — Detailed Explanation
* **Risk Scoring Algorithm**: Scores from budget, deadlines, experience gaps, competition level, and LLM-detected red flags.
* **Fraud Detection**: Detects overly narrow specs, short submission windows, experience matching only one vendor, round figures (pre-negotiation).
* **Policy Assistant & Dispute Check**: RAG over government rule files and CVC guidelines to provide cited policy answers.

## 11. RAG Integration — Architecture & All 13 Features
RAG grounds every LLM call in relevant retrieved context. Implements 3 types of RAG: Document RAG (chunking tender text), Knowledge Base RAG (static govt rules), and Database RAG (embedding records from `bid_history`).

### Knowledge Base Files Created
Includes: `gfr_2017.txt`, `gem_guidelines.txt`, `msme_policy.txt`, `make_in_india.txt`, historical risk cases (delayed payments, scope creep, cancelled tenders), fraud patterns, growth stories, evaluation rubrics, and CVC guidelines.

### 13 RAG Features
1. **AI Summarizer**: Retrieves top dense chunks of tender text to summarize long PDFs.
2. **Eligibility Checker**: Retrieves matching rules from GFR 2017/GeM Rules.
3. **Risk Analysis**: Retrieves evidence-based flags from historical dispute cases.
4. **Tender Q&A**: Precise Q&A on exact tender chunks (80% token reduction).
5. **Proposal Generator**: Grounded in winning proposal templates.
6. **Fraud Detection**: Compares tender anomalies against known Indian procurement fraud cases.
7. **Contract Risk**: Analyzes against a library of problematic clauses.
8. **Market Forecast**: Predicts trends from actual historical tender embeddings in the DB.
9. **Competitor Intelligence**: Intel backed by `bid_history` table records.
10. **Department Intel**: Analyzes procurement patterns from active tender history.
11. **Growth Planner**: Recommends plans based on real MSME success stories.
12. **Policy Assistant**: Answers cite actual government rules (CVC, GFR).
13. **Dispute Check**: Flags risks against official Central Vigilance Commission guidelines.

## 12. Deployment & Setup Instructions

### Prerequisites
* Node.js (for the React frontend)
* Python 3.8+ (for the FastAPI backend)

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
export OPENROUTER_API_KEY=your_key_here
uvicorn main:app --reload --port 8000
```
API docs available at: `http://localhost:8000/docs`

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
App available at: `http://localhost:5173`
