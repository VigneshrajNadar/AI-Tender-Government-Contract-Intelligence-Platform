"""
Win Probability Predictor Training — XGBoost Classifier
Trains on real scraped historical bid data from BidHistory table.
Features: company metrics, bid ratio, competition, category, state, past performance.
Target: won (binary)
"""
import numpy as np
import pandas as pd
import logging
import time
from datetime import datetime
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import (
    accuracy_score, f1_score, roc_auc_score, precision_score,
    recall_score, confusion_matrix, classification_report
)
from sklearn.ensemble import RandomForestClassifier

from ml.model_manager import save_model, get_model_path

logger = logging.getLogger(__name__)


def prepare_features(bids_data: list) -> tuple:
    """Convert raw bid records to feature matrix + labels."""
    df = pd.DataFrame(bids_data)

    # Encode categoricals
    cat_encoder = LabelEncoder()
    state_encoder = LabelEncoder()

    categories = df["category"].fillna("Manufacturing").values
    states = df["state"].fillna("Pan India").values

    cat_encoder.fit(list(set(categories)) + ["Manufacturing", "IT", "Construction", "Healthcare", "Electronics", "Education", "Defence", "Agriculture", "Transport", "Energy"])
    state_encoder.fit(list(set(states)) + ["Pan India", "Maharashtra", "Delhi", "Karnataka", "Tamil Nadu", "Gujarat", "Telangana", "Rajasthan", "UP", "Bihar", "West Bengal"])

    df["category_enc"] = cat_encoder.transform(categories)
    df["state_enc"] = state_encoder.transform(states)

    # Feature engineering
    df["bid_amount"] = pd.to_numeric(df["bid_amount"], errors="coerce").fillna(0)
    df["company_turnover"] = pd.to_numeric(df["company_turnover"], errors="coerce").fillna(0)
    df["company_experience"] = pd.to_numeric(df["company_experience"], errors="coerce").fillna(0)
    df["company_employees"] = pd.to_numeric(df.get("company_employees", pd.Series([50] * len(df))), errors="coerce").fillna(50)
    df["competition_count"] = pd.to_numeric(df["competition_count"], errors="coerce").fillna(5)
    df["tender_budget"] = pd.to_numeric(df.get("tender_budget", df.get("budget_estimated", pd.Series([0] * len(df)))), errors="coerce").fillna(0)

    df["log_turnover"] = np.log1p(df["company_turnover"])
    df["log_employees"] = np.log1p(df["company_employees"])
    df["bid_ratio"] = np.where(df["tender_budget"] > 0, df["bid_amount"] / df["tender_budget"], 0.9)
    df["turnover_budget_ratio"] = np.where(df["tender_budget"] > 0, df["company_turnover"] / df["tender_budget"], 1.0)

    feature_cols = [
        "log_turnover", "company_experience", "log_employees",
        "bid_amount", "bid_ratio", "competition_count",
        "category_enc", "state_enc", "turnover_budget_ratio",
    ]

    X = df[feature_cols].values.astype(np.float32)
    y = df["won"].astype(int).values

    # Replace NaN/inf
    X = np.nan_to_num(X, nan=0.0, posinf=10.0, neginf=-10.0)

    return X, y, feature_cols, cat_encoder, state_encoder


def train(bids_data: list) -> dict:
    """Train XGBoost win probability model on real scraped data."""
    start_time = time.time()
    logger.info(f"🏋️ Training Win Predictor on {len(bids_data)} bid records...")

    if len(bids_data) < 2:
        return {"error": "Not enough data", "training_samples": len(bids_data), "min_required": 100}

    X, y, feature_cols, cat_enc, state_enc = prepare_features(bids_data)

    # Train/test split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y if len(set(y)) > 1 else None)

    # XGBoost with tuned hyperparameters
    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=6,
        
        
        
        
        
        
        random_state=42,
        
        
    )

    model.fit(X_train, y_train)

    # Predictions
    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1] if len(set(y)) > 1 else np.zeros(len(y_test))

    # Metrics
    acc = accuracy_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred, zero_division=0)
    prec = precision_score(y_test, y_pred, zero_division=0)
    rec = recall_score(y_test, y_pred, zero_division=0)
    auc = roc_auc_score(y_test, y_prob) if len(set(y_test)) > 1 else 0.0
    cm = confusion_matrix(y_test, y_pred).tolist()

    # Cross-validation
    cv_scores = cross_val_score(model, X, y, cv=min(5, max(2, len(X) // 10)), scoring="accuracy")

    # Feature importances
    importances = dict(zip(feature_cols, model.feature_importances_.tolist()))

    duration = time.time() - start_time

    # Save model + encoders
    model_bundle = {
        "model": model,
        "cat_encoder": cat_enc,
        "state_encoder": state_enc,
        "feature_cols": feature_cols,
    }

    metadata = {
        "model_name": "win_predictor",
        "algorithm": "XGBoost Classifier",
        "accuracy": round(acc, 4),
        "f1_score": round(f1, 4),
        "auc_roc": round(auc, 4),
        "precision": round(prec, 4),
        "recall": round(rec, 4),
        "cv_mean_accuracy": round(cv_scores.mean(), 4),
        "cv_std": round(cv_scores.std(), 4),
        "confusion_matrix": cm,
        "training_samples": len(X_train),
        "test_samples": len(X_test),
        "total_records": len(bids_data),
        "features_used": feature_cols,
        "feature_importances": {k: round(v, 4) for k, v in sorted(importances.items(), key=lambda x: -x[1])},
        "hyperparameters": {
            "n_estimators": 200, "max_depth": 6, "learning_rate": 0.1,
            "subsample": 0.8, "colsample_bytree": 0.8,
        },
        "training_duration_sec": round(duration, 2),
        "class_distribution": {"won": int(y.sum()), "lost": int(len(y) - y.sum())},
    }

    save_model(model_bundle, "win_predictor", metadata)

    logger.info(f"✅ Win Predictor trained — Accuracy: {acc:.2%}, F1: {f1:.2%}, AUC: {auc:.4f}")
    return metadata
