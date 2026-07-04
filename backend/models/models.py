from core.database import Base
from sqlalchemy import Column, Integer, String, Float, DateTime, Text, Boolean, JSON, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime


class Tender(Base):
    __tablename__ = "tenders"

    id = Column(Integer, primary_key=True, index=True)
    tender_id = Column(String(100), unique=True, index=True)
    title = Column(String(500), nullable=False)
    department = Column(String(300))
    category = Column(String(100))  # IT, Construction, Healthcare, etc.
    budget_min = Column(Float)
    budget_max = Column(Float)
    deadline = Column(DateTime)
    published_date = Column(DateTime, default=datetime.utcnow)
    location = Column(String(200))
    state = Column(String(100))
    emd_amount = Column(Float)
    experience_required = Column(Integer)  # years
    description = Column(Text)
    eligibility_criteria = Column(Text)
    technical_requirements = Column(Text)
    source_portal = Column(String(100))  # GEM, CPPP, State
    source_url = Column(String(1000))
    status = Column(String(50), default="active")  # active, closed, awarded, cancelled
    risk_score = Column(Float)
    competition_level = Column(String(50))  # Low, Medium, High
    tags = Column(JSON)
    required_certifications = Column(JSON)  # ["GST", "PAN", "ISO 9001"]
    embedding_vector = Column(Text)  # JSON serialized FAISS vector
    ai_summary = Column(Text)  # cached LLM summary
    # --- ML Training Columns ---
    winner = Column(String(300))  # Winning company name
    award_value = Column(Float)  # Actual awarded amount in Crore
    num_bidders = Column(Integer)  # Number of bids received
    awarded_date = Column(DateTime)  # When contract was awarded
    is_cancelled = Column(Boolean, default=False)
    dispute_status = Column(String(50))  # none, disputed, resolved
    corrigendum_count = Column(Integer, default=0)  # Number of amendments
    turnover_required = Column(Float)  # Financial PQ turnover
    similar_work_value = Column(Float)  # Required similar work experience value
    pre_bid_meeting_date = Column(DateTime)
    bid_opening_date = Column(DateTime)
    tender_fee = Column(Float, default=0)
    work_duration_days = Column(Integer)  # Project duration
    # ---
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Company(Base):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(300), nullable=False)
    sector = Column(String(100))
    employee_count = Column(Integer)
    annual_turnover = Column(Float)  # in Crores
    years_experience = Column(Integer)
    state = Column(String(100))
    city = Column(String(100))
    gst_registered = Column(Boolean, default=False)
    pan_registered = Column(Boolean, default=False)
    certifications = Column(JSON)  # ["ISO 9001", "CMMI Level 3"]
    past_projects = Column(JSON)
    past_tender_wins = Column(Integer, default=0)
    past_tender_bids = Column(Integer, default=0)
    profile_data = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)


class BidHistory(Base):
    __tablename__ = "bid_history"

    id = Column(Integer, primary_key=True, index=True)
    tender_id = Column(String(100), index=True)
    tender_title = Column(String(500))
    category = Column(String(100))
    company_name = Column(String(300))
    bid_amount = Column(Float)
    won = Column(Boolean, default=False)
    competition_count = Column(Integer)
    company_turnover = Column(Float)
    company_experience = Column(Integer)
    company_employees = Column(Integer)
    bid_date = Column(DateTime)
    state = Column(String(100))
    # --- ML Training Columns ---
    award_value = Column(Float)  # Final contract value
    bid_rank = Column(Integer)  # L1=1, L2=2 etc.
    is_l1 = Column(Boolean, default=False)
    corrigendum_count = Column(Integer, default=0)
    budget_estimated = Column(Float)  # Original estimated cost
    bid_deviation_pct = Column(Float)  # % above/below estimate
    department = Column(String(300))
    tender_budget = Column(Float)


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200))
    category = Column(String(100))
    budget_min = Column(Float)
    budget_max = Column(Float)
    state = Column(String(100))
    keywords = Column(JSON)
    email = Column(String(300))
    telegram_chat_id = Column(String(100))
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(500))
    message = Column(Text)
    tender_id = Column(String(100))
    type = Column(String(50))  # new_tender, deadline, match
    read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)


# ─────────────────────────────────────────────
#  NEW TABLES FOR ML PIPELINE
# ─────────────────────────────────────────────

class AwardedTender(Base):
    """Historical awarded tenders — the core ML training dataset.
    Every time the scraper finds an awarded/closed tender with winner info,
    a record is created here for model training."""
    __tablename__ = "awarded_tenders"

    id = Column(Integer, primary_key=True, index=True)
    tender_id = Column(String(100), unique=True, index=True)
    title = Column(String(500))
    department = Column(String(300))
    category = Column(String(100))
    budget_estimated = Column(Float)  # Original budget in Crore
    award_value = Column(Float)  # Actual awarded value in Crore
    winner = Column(String(300))  # Winning company
    num_bidders = Column(Integer)
    winning_bid_ratio = Column(Float)  # award_value / budget_estimated
    location = Column(String(200))
    state = Column(String(100))
    source_portal = Column(String(100))
    published_date = Column(DateTime)
    awarded_date = Column(DateTime)
    deadline = Column(DateTime)
    emd_amount = Column(Float)
    experience_required = Column(Integer)
    competition_level = Column(String(50))
    is_cancelled = Column(Boolean, default=False)
    is_disputed = Column(Boolean, default=False)
    corrigendum_count = Column(Integer, default=0)
    work_duration_days = Column(Integer)
    turnover_required = Column(Float)
    # Engineered features for ML
    days_to_deadline = Column(Integer)
    budget_category = Column(String(50))  # micro/small/medium/large/mega
    season = Column(String(20))  # Q1/Q2/Q3/Q4
    fiscal_year = Column(String(10))  # 2025-26
    created_at = Column(DateTime, default=datetime.utcnow)


class MLModelRegistry(Base):
    """Tracks trained model versions, accuracy, and metadata."""
    __tablename__ = "ml_model_registry"

    id = Column(Integer, primary_key=True, index=True)
    model_name = Column(String(100), index=True)  # win_predictor, risk_classifier, etc.
    model_version = Column(String(50))
    algorithm = Column(String(100))  # XGBoost, IsolationForest, Prophet, etc.
    accuracy = Column(Float)
    f1_score = Column(Float)
    auc_roc = Column(Float)
    precision_score = Column(Float)
    recall_score = Column(Float)
    rmse = Column(Float)  # For regression models
    mae = Column(Float)  # For regression models
    training_samples = Column(Integer)
    test_samples = Column(Integer)
    features_used = Column(JSON)  # List of feature names
    feature_importances = Column(JSON)  # {feature: importance}
    hyperparameters = Column(JSON)
    model_path = Column(String(500))  # Path to .pkl file
    training_duration_sec = Column(Float)
    status = Column(String(50), default="trained")  # trained, active, deprecated
    trained_at = Column(DateTime, default=datetime.utcnow)
    notes = Column(Text)


class MarketTimeSeries(Base):
    """Monthly aggregated tender statistics for Prophet/ARIMA forecasting."""
    __tablename__ = "market_timeseries"

    id = Column(Integer, primary_key=True, index=True)
    period = Column(String(20), index=True)  # "2026-07" (year-month)
    category = Column(String(100), index=True)
    state = Column(String(100))
    tender_count = Column(Integer, default=0)
    total_budget_cr = Column(Float, default=0)
    avg_budget_cr = Column(Float, default=0)
    avg_competition = Column(Float, default=0)
    avg_num_bidders = Column(Float, default=0)
    awarded_count = Column(Integer, default=0)
    cancelled_count = Column(Integer, default=0)
    avg_award_ratio = Column(Float)  # avg(award_value / budget)
    portal_gem_count = Column(Integer, default=0)
    portal_cppp_count = Column(Integer, default=0)
    portal_state_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)


class CompanyPerformance(Base):
    """Historical company performance tracking for growth planner regression."""
    __tablename__ = "company_performance"

    id = Column(Integer, primary_key=True, index=True)
    company_name = Column(String(300), index=True)
    period = Column(String(20))  # "2026-Q1"
    category = Column(String(100))
    state = Column(String(100))
    bids_submitted = Column(Integer, default=0)
    bids_won = Column(Integer, default=0)
    win_rate = Column(Float, default=0)
    total_bid_value = Column(Float, default=0)
    total_won_value = Column(Float, default=0)
    avg_bid_amount = Column(Float, default=0)
    avg_competition_faced = Column(Float, default=0)
    avg_bid_deviation_pct = Column(Float, default=0)  # avg % above/below budget
    strongest_category = Column(String(100))
    strongest_state = Column(String(100))
    created_at = Column(DateTime, default=datetime.utcnow)
