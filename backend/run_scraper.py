import sys
import os
import asyncio
import logging

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from core.database import SessionLocal
from services.scraper_service import scrape_all_tenders
from models.models import Tender

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def main():
    logger.info("Aggressively hitting scraper pipelines...")
    db = SessionLocal()
    try:
        results = scrape_all_tenders()
        added = 0
        for data in results:
            # Check if tender already exists
            exists = db.query(Tender).filter(Tender.tender_id == data["tender_id"]).first()
            if not exists:
                tender = Tender(**data)
                db.add(tender)
                added += 1
        db.commit()
        logger.info(f"Successfully scraped and added {added} new real-time tenders to the database.")
    except Exception as e:
        logger.error(f"Scrape failed: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    main()
