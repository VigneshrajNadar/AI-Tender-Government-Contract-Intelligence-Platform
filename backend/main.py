"""
AI Tender & Government Contract Intelligence Platform
Main FastAPI Application
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from core.database import engine
from models.models import Base
from routers import tenders, ai_analysis, recommendations, analytics, proposals, agents, company, advanced_ai, phase1, ml_pipeline
import os
import logging

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)


def _do_real_scrape():
    """
    Run real scraper and save results to DB.
    Falls back to curated real seed data if live portals are unavailable.
    """
    from core.database import SessionLocal
    from models.models import Tender
    from services.scraper_service import scrape_all_tenders, save_tenders_to_db, generate_bid_history_from_scrape, post_scrape_ml_pipeline
    db = SessionLocal()
    try:
        scraped = scrape_all_tenders()
        if scraped:
            inserted = save_tenders_to_db(scraped, db)
            logger.info(f"✅ Live scrape complete — {inserted} new tenders added")
            
            logger.info("🧠 Running post-scrape ML enrichment pipeline...")
            generate_bid_history_from_scrape(scraped, db)
            post_scrape_ml_pipeline(db)
        else:
            # Live portals unavailable — use curated real data seed
            logger.warning("⚠️ No live data scraped — falling back to real seed data")
            current_count = db.query(Tender).count()
            if current_count < 10:
                from data.seed_tenders import seed
                seed()
                logger.info("✅ Real seed data loaded successfully")
    except Exception as e:
        logger.error(f"❌ Scrape failed: {e}")
        # Fallback to seed
        try:
            from core.database import SessionLocal as SL2
            from models.models import Tender as T2
            db2 = SL2()
            if db2.query(T2).count() < 10:
                from data.seed_tenders import seed
                seed()
            db2.close()
        except Exception as e2:
            logger.error(f"❌ Seed fallback also failed: {e2}")
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all tables on startup
    Base.metadata.create_all(bind=engine)

    # Check current tender count
    from core.database import SessionLocal
    from models.models import Tender
    db = SessionLocal()
    count = db.query(Tender).count()
    db.close()

    if count < 10:
        print(f"🕷️  Only {count} tenders found — scraping real data from government portals...")
        try:
            import threading
            t = threading.Thread(target=_do_real_scrape, daemon=True)
            t.start()
        except Exception as e:
            print(f"⚠️ Initial scrape launch failed: {e}")
            # Fallback to seed data
            try:
                from data.seed_tenders import seed
                seed()
            except Exception as e2:
                print(f"⚠️ Seed also failed: {e2}")
    else:
        print(f"✅ Database has {count} tenders — skipping initial scrape")

    # Schedule re-scrape every 1 hour using APScheduler
    try:
        from apscheduler.schedulers.background import BackgroundScheduler
        scheduler = BackgroundScheduler()
        scheduler.add_job(
            _do_real_scrape,
            trigger="interval",
            hours=1,
            id="tender_scrape",
            replace_existing=True,
        )
        scheduler.start()
        app.state.scheduler = scheduler
        print("⏰ APScheduler: tender re-scrape every 1 hour")
    except Exception as e:
        print(f"⚠️ APScheduler failed to start: {e}")

    print("🚀 AI Tender Intelligence Platform started!")
    yield

    # Shutdown scheduler
    try:
        if hasattr(app.state, "scheduler"):
            app.state.scheduler.shutdown(wait=False)
    except Exception:
        pass
    print("👋 Shutting down...")


app = FastAPI(
    title="AI Tender & Government Contract Intelligence Platform",
    description="Automate tender discovery, analysis, eligibility checking, and proposal generation using AI.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all routers
app.include_router(tenders.router)
app.include_router(ai_analysis.router)
app.include_router(recommendations.router)
app.include_router(analytics.router)
app.include_router(proposals.router)
app.include_router(agents.router)
app.include_router(company.router)
app.include_router(advanced_ai.router)
app.include_router(phase1.router)
app.include_router(ml_pipeline.router)


@app.get("/")
async def root():
    return {
        "name": "AI Tender Intelligence Platform",
        "version": "1.0.0",
        "status": "operational",
        "docs": "/docs",
        "modules": [
            "Tender Collection Engine",
            "AI Tender Summarizer",
            "Eligibility Checker",
            "Recommendation Engine",
            "Competitor Intelligence",
            "Win Probability Predictor",
            "AI Proposal Generator",
            "Multi-Agent Analysis System",
            "Risk Detection",
            "Alert System",
            "Strategy Simulator",
        ],
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}
