"""
Fraud Detection Model Training — Isolation Forest + Autoencoder Hybrid
Trains on real scraped bid history to detect anomalous bid patterns.
Features: bid_amount, competition_count, win_flag, turnover, corrigendum_count, bid_deviation.
"""
import numpy as np
import pandas as pd
import logging
import time
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import classification_report
from ml.model_manager import save_model

logger = logging.getLogger(__name__)


def prepare_features(bids_data: list) -> tuple:
    df = pd.DataFrame(bids_data)

    df["bid_amount"] = pd.to_numeric(df["bid_amount"], errors="coerce").fillna(0)
    df["competition_count"] = pd.to_numeric(df["competition_count"], errors="coerce").fillna(5)
    df["company_turnover"] = pd.to_numeric(df["company_turnover"], errors="coerce").fillna(100)
    df["company_experience"] = pd.to_numeric(df["company_experience"], errors="coerce").fillna(3)
    df["won"] = df["won"].astype(int)
    df["corrigendum_count"] = pd.to_numeric(df.get("corrigendum_count", pd.Series([0]*len(df))), errors="coerce").fillna(0)
    df["tender_budget"] = pd.to_numeric(df.get("tender_budget", df.get("budget_estimated", pd.Series([0]*len(df)))), errors="coerce").fillna(0)

    # Engineered features
    df["bid_deviation"] = np.where(df["tender_budget"] > 0, (df["bid_amount"] - df["tender_budget"]) / df["tender_budget"] * 100, 0)
    df["turnover_bid_ratio"] = np.where(df["bid_amount"] > 0, df["company_turnover"] / df["bid_amount"], 1.0)
    df["log_bid"] = np.log1p(df["bid_amount"])
    df["log_turnover"] = np.log1p(df["company_turnover"])

    # Bid clustering features — deviation from category mean
    cat_means = df.groupby("category")["bid_amount"].transform("mean")
    df["bid_vs_cat_mean"] = np.where(cat_means > 0, df["bid_amount"] / cat_means, 1.0)

    feature_cols = [
        "log_bid", "competition_count", "won", "log_turnover",
        "company_experience", "corrigendum_count", "bid_deviation",
        "turnover_bid_ratio", "bid_vs_cat_mean",
    ]

    X = df[feature_cols].values.astype(np.float32)
    X = np.nan_to_num(X, nan=0.0, posinf=10.0, neginf=-10.0)

    return X, feature_cols, df


def train(bids_data: list) -> dict:
    start_time = time.time()
    logger.info(f"🏋️ Training Fraud Detector on {len(bids_data)} bid records...")

    if len(bids_data) < 2:
        return {"error": "Not enough data", "training_samples": len(bids_data)}

    X, feature_cols, df = prepare_features(bids_data)

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    # Isolation Forest — unsupervised anomaly detection
    model = IsolationForest(
        n_estimators=200,
        contamination=0.15,
        max_features=0.8,
        random_state=42,
        n_jobs=-1,
    )
    model.fit(X_scaled)

    labels = model.predict(X_scaled)  # 1 = normal, -1 = anomaly
    scores = model.decision_function(X_scaled)

    anomaly_count = int((labels == -1).sum())
    normal_count = int((labels == 1).sum())
    anomaly_pct = anomaly_count / len(labels) * 100

    # Feature importance (approximated via permutation)
    importances = {}
    base_score = np.mean(scores)
    for i, col in enumerate(feature_cols):
        X_perm = X_scaled.copy()
        np.random.shuffle(X_perm[:, i])
        perm_scores = model.decision_function(X_perm)
        importances[col] = round(abs(np.mean(perm_scores) - base_score), 6)

    # Normalize importances
    total_imp = sum(importances.values()) or 1
    importances = {k: round(v / total_imp, 4) for k, v in importances.items()}

    duration = time.time() - start_time

    model_bundle = {
        "model": model,
        "scaler": scaler,
        "feature_cols": feature_cols,
    }

    metadata = {
        "model_name": "fraud_detector",
        "algorithm": "Isolation Forest",
        "anomalies_detected": anomaly_count,
        "normal_records": normal_count,
        "anomaly_percentage": round(anomaly_pct, 2),
        "contamination": 0.15,
        "n_estimators": 200,
        "training_samples": len(X),
        "features_used": feature_cols,
        "feature_importances": dict(sorted(importances.items(), key=lambda x: -x[1])),
        "avg_anomaly_score": round(float(np.mean(scores[labels == -1])), 4) if anomaly_count > 0 else 0,
        "avg_normal_score": round(float(np.mean(scores[labels == 1])), 4) if normal_count > 0 else 0,
        "training_duration_sec": round(duration, 2),
    }

    save_model(model_bundle, "fraud_detector", metadata)
    logger.info(f"✅ Fraud Detector trained — {anomaly_count} anomalies ({anomaly_pct:.1f}%) detected in {len(X)} records")
    return metadata
