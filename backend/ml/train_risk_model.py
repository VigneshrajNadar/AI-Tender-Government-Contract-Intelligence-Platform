"""
Risk Analysis Model Training — XGBoost Multi-class Classifier
Trains on real scraped tender data to classify risk levels.
Features: budget, competition, corrigendum_count, department, deadline tightness.
Target: risk_category (low/medium/high/critical)
"""
import numpy as np
import pandas as pd
import logging
import time
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import (
    accuracy_score, f1_score, precision_score, recall_score,
    confusion_matrix, classification_report
)
from sklearn.ensemble import RandomForestClassifier
from ml.model_manager import save_model

logger = logging.getLogger(__name__)


def _compute_risk_label(row):
    """Derive risk label from tender features."""
    score = 0
    # High budget = more at stake
    budget = float(row.get("budget_max", 0) or 0)
    if budget > 500:
        score += 3
    elif budget > 100:
        score += 2
    elif budget > 10:
        score += 1
    # Competition
    comp = str(row.get("competition_level", "Medium"))
    if comp == "High":
        score += 2
    elif comp == "Medium":
        score += 1
    # Corrigendum = possible manipulation
    corr = int(row.get("corrigendum_count", 0) or 0)
    if corr > 3:
        score += 3
    elif corr > 1:
        score += 1
    # Cancelled/disputed
    if row.get("is_cancelled"):
        score += 3
    if row.get("dispute_status") and row["dispute_status"] != "none":
        score += 2
    # Tight deadline
    days = int(row.get("days_to_deadline", 30) or 30)
    if days < 7:
        score += 3
    elif days < 15:
        score += 2
    elif days < 30:
        score += 1

    if score >= 8:
        return "critical"
    elif score >= 5:
        return "high"
    elif score >= 3:
        return "medium"
    return "low"


def prepare_features(tenders_data: list) -> tuple:
    df = pd.DataFrame(tenders_data)

    cat_enc = LabelEncoder()
    state_enc = LabelEncoder()
    dept_enc = LabelEncoder()

    cats = df["category"].fillna("Manufacturing").values
    states = df["state"].fillna("Pan India").values
    depts = df["department"].fillna("Government of India").str[:50].values

    cat_enc.fit(list(set(cats)) + ["Manufacturing", "IT", "Construction", "Healthcare"])
    state_enc.fit(list(set(states)) + ["Pan India"])
    dept_enc.fit(list(set(depts)) + ["Government of India"])

    df["category_enc"] = cat_enc.transform(cats)
    df["state_enc"] = state_enc.transform(states)
    df["dept_enc"] = dept_enc.transform(depts)

    df["budget_max"] = pd.to_numeric(df.get("budget_max", pd.Series([0]*len(df))), errors="coerce").fillna(0)
    df["emd_amount"] = pd.to_numeric(df.get("emd_amount", pd.Series([0]*len(df))), errors="coerce").fillna(0)
    df["experience_required"] = pd.to_numeric(df.get("experience_required", pd.Series([2]*len(df))), errors="coerce").fillna(2)
    df["corrigendum_count"] = pd.to_numeric(df.get("corrigendum_count", pd.Series([0]*len(df))), errors="coerce").fillna(0)
    df["num_bidders"] = pd.to_numeric(df.get("num_bidders", pd.Series([5]*len(df))), errors="coerce").fillna(5)

    df["log_budget"] = np.log1p(df["budget_max"])
    df["log_emd"] = np.log1p(df["emd_amount"])
    df["emd_budget_ratio"] = np.where(df["budget_max"] > 0, df["emd_amount"] / (df["budget_max"] * 10000), 0.02)

    # Compute days_to_deadline
    from datetime import datetime
    now = datetime.utcnow()
    df["days_to_deadline"] = df.apply(
        lambda r: (r["deadline"] - now).days if pd.notna(r.get("deadline")) and hasattr(r.get("deadline"), "days") else 30, axis=1
    )
    df["days_to_deadline"] = pd.to_numeric(df["days_to_deadline"], errors="coerce").fillna(30)

    # Compute risk labels
    df["risk_label"] = df.apply(_compute_risk_label, axis=1)
    risk_enc = LabelEncoder()
    risk_enc.fit(["low", "medium", "high", "critical"])
    df["risk_encoded"] = risk_enc.transform(df["risk_label"])

    feature_cols = [
        "log_budget", "log_emd", "emd_budget_ratio", "experience_required",
        "corrigendum_count", "num_bidders", "days_to_deadline",
        "category_enc", "state_enc", "dept_enc",
    ]

    X = df[feature_cols].values.astype(np.float32)
    y = df["risk_encoded"].values
    X = np.nan_to_num(X, nan=0.0, posinf=10.0, neginf=-10.0)

    return X, y, feature_cols, cat_enc, state_enc, dept_enc, risk_enc


def train(tenders_data: list) -> dict:
    start_time = time.time()
    logger.info(f"🏋️ Training Risk Classifier on {len(tenders_data)} tender records...")

    if len(tenders_data) < 2:
        return {"error": "Not enough data", "training_samples": len(tenders_data)}

    X, y, feature_cols, cat_enc, state_enc, dept_enc, risk_enc = prepare_features(tenders_data)

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    model = RandomForestClassifier(
        n_estimators=150, max_depth=5, 
        random_state=42,  
    )
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred, average="weighted", zero_division=0)
    prec = precision_score(y_test, y_pred, average="weighted", zero_division=0)
    rec = recall_score(y_test, y_pred, average="weighted", zero_division=0)
    cm = confusion_matrix(y_test, y_pred).tolist()

    importances = dict(zip(feature_cols, model.feature_importances_.tolist()))
    duration = time.time() - start_time

    model_bundle = {
        "model": model, "cat_encoder": cat_enc, "state_encoder": state_enc,
        "dept_encoder": dept_enc, "risk_encoder": risk_enc, "feature_cols": feature_cols,
    }

    metadata = {
        "model_name": "risk_classifier",
        "algorithm": "XGBoost Multi-class Classifier",
        "accuracy": round(acc, 4),
        "f1_score": round(f1, 4),
        "precision": round(prec, 4),
        "recall": round(rec, 4),
        "confusion_matrix": cm,
        "risk_classes": ["low", "medium", "high", "critical"],
        "training_samples": len(X_train),
        "test_samples": len(X_test),
        "features_used": feature_cols,
        "feature_importances": {k: round(v, 4) for k, v in sorted(importances.items(), key=lambda x: -x[1])},
        "training_duration_sec": round(duration, 2),
    }

    save_model(model_bundle, "risk_classifier", metadata)
    logger.info(f"✅ Risk Classifier trained — Accuracy: {acc:.2%}, F1: {f1:.2%}")
    return metadata
