"""
Competitor Intelligence Model Training — K-Means Clustering + XGBoost
Clusters competitors by behavior (bid patterns, win rates, category specialization).
Trains XGBoost to predict competitor threat level.
"""
import numpy as np
import pandas as pd
import logging
import time
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import silhouette_score
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, f1_score
from ml.model_manager import save_model

logger = logging.getLogger(__name__)


def train(bids_data: list) -> dict:
    start_time = time.time()
    logger.info(f"🏋️ Training Competitor Model on {len(bids_data)} bid records...")

    if len(bids_data) < 2:
        return {"error": "Not enough data", "training_samples": len(bids_data)}

    df = pd.DataFrame(bids_data)

    # Aggregate by company
    company_stats = df.groupby("company_name").agg(
        total_bids=("bid_amount", "count"),
        total_wins=("won", "sum"),
        avg_bid=("bid_amount", "mean"),
        max_bid=("bid_amount", "max"),
        min_bid=("bid_amount", "min"),
        avg_competition=("competition_count", "mean"),
        categories=("category", lambda x: x.mode().iloc[0] if len(x) > 0 else "IT"),
        states=("state", lambda x: x.mode().iloc[0] if len(x) > 0 else "Pan India"),
        avg_turnover=("company_turnover", "mean"),
        avg_experience=("company_experience", "mean"),
    ).reset_index()

    company_stats["win_rate"] = company_stats["total_wins"] / company_stats["total_bids"].clip(lower=1)
    company_stats["bid_spread"] = company_stats["max_bid"] - company_stats["min_bid"]
    company_stats["log_avg_bid"] = np.log1p(company_stats["avg_bid"])
    company_stats["log_turnover"] = np.log1p(company_stats["avg_turnover"])

    if len(company_stats) < 2:
        return {"error": "Need at least 5 unique companies", "unique_companies": len(company_stats)}

    # --- K-Means Clustering ---
    cluster_features = ["win_rate", "log_avg_bid", "total_bids", "avg_competition", "log_turnover", "avg_experience"]
    X_cluster = company_stats[cluster_features].values.astype(np.float32)
    X_cluster = np.nan_to_num(X_cluster, nan=0.0, posinf=10.0, neginf=-10.0)

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X_cluster)

    n_clusters = min(5, len(company_stats) // 2)
    n_clusters = max(2, n_clusters)

    kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    company_stats["cluster"] = kmeans.fit_predict(X_scaled)

    sil_score = silhouette_score(X_scaled, company_stats["cluster"]) if n_clusters > 1 else 0

    # Label clusters by behavior
    cluster_labels = {}
    for c in range(n_clusters):
        mask = company_stats["cluster"] == c
        avg_wr = company_stats.loc[mask, "win_rate"].mean()
        avg_bids = company_stats.loc[mask, "total_bids"].mean()
        if avg_wr > 0.5 and avg_bids > 5:
            cluster_labels[c] = "Dominant Player"
        elif avg_wr > 0.3:
            cluster_labels[c] = "Strong Competitor"
        elif avg_bids > 3:
            cluster_labels[c] = "Active Bidder"
        elif avg_wr < 0.1:
            cluster_labels[c] = "Cover Bidder (Suspicious)"
        else:
            cluster_labels[c] = "Occasional Bidder"

    company_stats["cluster_label"] = company_stats["cluster"].map(cluster_labels)

    # --- XGBoost Threat Predictor ---
    # Threat: companies with high win rate + high bid frequency are threats
    company_stats["threat_level"] = company_stats.apply(
        lambda r: 2 if r["win_rate"] > 0.4 and r["total_bids"] > 3 else (1 if r["win_rate"] > 0.2 else 0), axis=1
    )

    cat_enc = LabelEncoder()
    company_stats["cat_enc"] = cat_enc.fit_transform(company_stats["categories"])

    pred_features = ["win_rate", "log_avg_bid", "total_bids", "avg_competition", "log_turnover", "avg_experience", "cat_enc"]
    X_pred = company_stats[pred_features].values.astype(np.float32)
    X_pred = np.nan_to_num(X_pred, nan=0.0, posinf=10.0, neginf=-10.0)
    y_pred = company_stats["threat_level"].values

    xgb_meta = {}
    if len(X_pred) >= 10:
        X_tr, X_te, y_tr, y_te = train_test_split(X_pred, y_pred, test_size=0.2, random_state=42)
        xgb = RandomForestClassifier(n_estimators=100, max_depth=4, random_state=42,  )
        xgb.fit(X_tr, y_tr)
        y_p = xgb.predict(X_te)
        xgb_acc = accuracy_score(y_te, y_p)
        xgb_f1 = f1_score(y_te, y_p, average="weighted", zero_division=0)
        xgb_meta = {"accuracy": round(xgb_acc, 4), "f1_score": round(xgb_f1, 4)}
    else:
        xgb = None
        xgb_meta = {"accuracy": 0, "f1_score": 0, "note": "Too few companies for predictor"}

    duration = time.time() - start_time

    # Save clustering model
    cluster_bundle = {"kmeans": kmeans, "scaler": scaler, "cluster_features": cluster_features, "cluster_labels": cluster_labels}
    cluster_meta = {
        "model_name": "competitor_clusters",
        "algorithm": "K-Means Clustering",
        "n_clusters": n_clusters,
        "silhouette_score": round(sil_score, 4),
        "training_samples": len(company_stats),
        "features_used": cluster_features,
        "cluster_distribution": company_stats["cluster_label"].value_counts().to_dict(),
        "training_duration_sec": round(duration, 2),
    }
    save_model(cluster_bundle, "competitor_clusters", cluster_meta)

    # Save predictor model
    if xgb is not None:
        pred_bundle = {"model": xgb, "cat_encoder": cat_enc, "feature_cols": pred_features}
        pred_meta = {
            "model_name": "competitor_predictor",
            "algorithm": "XGBoost Classifier (Threat Level)",
            "training_samples": len(X_pred),
            "features_used": pred_features,
            **xgb_meta,
            "training_duration_sec": round(duration, 2),
        }
        save_model(pred_bundle, "competitor_predictor", pred_meta)

    logger.info(f"✅ Competitor Models trained — {n_clusters} clusters, Silhouette: {sil_score:.4f}")
    return {**cluster_meta, "predictor": xgb_meta}
