"""
Department Intelligence Model Training — K-Means Clustering + Decision Tree
Clusters government departments by procurement behavior.
Classifies department type for new tenders.
"""
import numpy as np
import pandas as pd
import logging
import time
from sklearn.cluster import KMeans
from sklearn.tree import DecisionTreeClassifier
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import silhouette_score, accuracy_score, f1_score
from sklearn.model_selection import train_test_split
from ml.model_manager import save_model

logger = logging.getLogger(__name__)


def train(tenders_data: list) -> dict:
    start_time = time.time()
    logger.info(f"🏋️ Training Department Model on {len(tenders_data)} tender records...")

    if len(tenders_data) < 2:
        return {"error": "Not enough data", "training_samples": len(tenders_data)}

    df = pd.DataFrame(tenders_data)

    # Aggregate by department
    dept_stats = df.groupby("department").agg(
        tender_count=("tender_id", "count"),
        avg_budget=("budget_max", "mean"),
        total_budget=("budget_max", "sum"),
        max_budget=("budget_max", "max"),
        categories=("category", lambda x: x.mode().iloc[0] if len(x) > 0 else "IT"),
        states=("state", lambda x: x.mode().iloc[0] if len(x) > 0 else "Pan India"),
        avg_experience=("experience_required", "mean"),
        avg_emd=("emd_amount", "mean"),
    ).reset_index()

    dept_stats = dept_stats[dept_stats["tender_count"] >= 1]

    if len(dept_stats) < 2:
        return {"error": "Need at least 3 unique departments", "unique_depts": len(dept_stats)}

    dept_stats["log_avg_budget"] = np.log1p(dept_stats["avg_budget"].fillna(0))
    dept_stats["log_total_budget"] = np.log1p(dept_stats["total_budget"].fillna(0))
    dept_stats["log_avg_emd"] = np.log1p(dept_stats["avg_emd"].fillna(0))

    cluster_features = ["tender_count", "log_avg_budget", "log_total_budget", "avg_experience", "log_avg_emd"]
    X = dept_stats[cluster_features].values.astype(np.float32)
    X = np.nan_to_num(X, nan=0.0, posinf=10.0, neginf=-10.0)

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    n_clusters = min(4, max(2, len(dept_stats) // 3))
    kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    dept_stats["cluster"] = kmeans.fit_predict(X_scaled)

    sil_score = silhouette_score(X_scaled, dept_stats["cluster"]) if n_clusters > 1 and len(dept_stats) > n_clusters else 0

    # Label clusters
    cluster_labels = {}
    for c in range(n_clusters):
        mask = dept_stats["cluster"] == c
        avg_b = dept_stats.loc[mask, "avg_budget"].mean()
        avg_c = dept_stats.loc[mask, "tender_count"].mean()
        if avg_b > 100 and avg_c > 5:
            cluster_labels[c] = "High-Value Procurer"
        elif avg_b > 50:
            cluster_labels[c] = "Medium-Value Procurer"
        elif avg_c > 3:
            cluster_labels[c] = "Frequent Low-Value Procurer"
        else:
            cluster_labels[c] = "Occasional Procurer"

    dept_stats["cluster_label"] = dept_stats["cluster"].map(cluster_labels)

    # Decision Tree for classification
    cat_enc = LabelEncoder()
    dept_stats["cat_enc"] = cat_enc.fit_transform(dept_stats["categories"])

    dt_features = cluster_features + ["cat_enc"]
    X_dt = dept_stats[dt_features].values.astype(np.float32)
    X_dt = np.nan_to_num(X_dt, nan=0.0, posinf=10.0, neginf=-10.0)
    y_dt = dept_stats["cluster"].values

    dt_meta = {}
    dt = None
    if len(X_dt) >= 8:
        X_tr, X_te, y_tr, y_te = train_test_split(X_dt, y_dt, test_size=0.25, random_state=42)
        dt = DecisionTreeClassifier(max_depth=4, random_state=42)
        dt.fit(X_tr, y_tr)
        y_p = dt.predict(X_te)
        dt_acc = accuracy_score(y_te, y_p)
        dt_f1 = f1_score(y_te, y_p, average="weighted", zero_division=0)
        dt_meta = {"accuracy": round(dt_acc, 4), "f1_score": round(dt_f1, 4)}
        importances = dict(zip(dt_features, dt.feature_importances_.tolist()))
        dt_meta["feature_importances"] = {k: round(v, 4) for k, v in sorted(importances.items(), key=lambda x: -x[1])}

    duration = time.time() - start_time

    # Save cluster model
    cluster_bundle = {"kmeans": kmeans, "scaler": scaler, "cluster_features": cluster_features, "cluster_labels": cluster_labels}
    cluster_meta = {
        "model_name": "dept_clusters",
        "algorithm": "K-Means Clustering",
        "n_clusters": n_clusters,
        "silhouette_score": round(sil_score, 4),
        "training_samples": len(dept_stats),
        "features_used": cluster_features,
        "cluster_distribution": dept_stats["cluster_label"].value_counts().to_dict(),
        "department_count": len(dept_stats),
        "training_duration_sec": round(duration, 2),
    }
    save_model(cluster_bundle, "dept_clusters", cluster_meta)

    # Save classifier
    if dt is not None:
        dt_bundle = {"model": dt, "cat_encoder": cat_enc, "feature_cols": dt_features, "cluster_labels": cluster_labels}
        dt_full_meta = {
            "model_name": "dept_classifier",
            "algorithm": "Decision Tree Classifier",
            "training_samples": len(X_dt),
            "features_used": dt_features,
            **dt_meta,
            "training_duration_sec": round(duration, 2),
        }
        save_model(dt_bundle, "dept_classifier", dt_full_meta)

    logger.info(f"✅ Department Models trained — {n_clusters} clusters, Silhouette: {sil_score:.4f}")
    return {**cluster_meta, "classifier": dt_meta}
