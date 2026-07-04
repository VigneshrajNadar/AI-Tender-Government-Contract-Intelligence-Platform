"""
Bid Optimizer Model Training — XGBoost Regressor
Trains on real scraped awarded tenders to predict optimal winning bid amounts.
Features: budget, category, competition, experience, turnover.
Target: winning_bid_amount (regression)
"""
import numpy as np
import pandas as pd
import logging
import time
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.ensemble import RandomForestRegressor
from ml.model_manager import save_model

logger = logging.getLogger(__name__)


def prepare_features(awarded_data: list) -> tuple:
    df = pd.DataFrame(awarded_data)

    cat_enc = LabelEncoder()
    state_enc = LabelEncoder()

    cats = df["category"].fillna("Manufacturing").values
    states = df["state"].fillna("Pan India").values

    cat_enc.fit(list(set(cats)) + ["Manufacturing", "IT", "Construction", "Healthcare", "Electronics"])
    state_enc.fit(list(set(states)) + ["Pan India"])

    df["category_enc"] = cat_enc.transform(cats)
    df["state_enc"] = state_enc.transform(states)

    df["budget_estimated"] = pd.to_numeric(df.get("budget_estimated", df.get("budget_max", pd.Series([0]*len(df)))), errors="coerce").fillna(0)
    df["award_value"] = pd.to_numeric(df["award_value"], errors="coerce").fillna(0)
    df["num_bidders"] = pd.to_numeric(df.get("num_bidders", pd.Series([5]*len(df))), errors="coerce").fillna(5)
    df["experience_required"] = pd.to_numeric(df.get("experience_required", pd.Series([3]*len(df))), errors="coerce").fillna(3)
    df["emd_amount"] = pd.to_numeric(df.get("emd_amount", pd.Series([0]*len(df))), errors="coerce").fillna(0)

    # Filter out records with zero award value
    df = df[df["award_value"] > 0].copy()

    if len(df) < 2:
        return None, None, None, None, None

    df["log_budget"] = np.log1p(df["budget_estimated"])
    df["log_emd"] = np.log1p(df["emd_amount"])
    df["budget_per_bidder"] = df["budget_estimated"] / df["num_bidders"].clip(lower=1)

    feature_cols = [
        "log_budget", "num_bidders", "experience_required",
        "log_emd", "category_enc", "state_enc", "budget_per_bidder",
    ]

    X = df[feature_cols].values.astype(np.float32)
    y = df["award_value"].values.astype(np.float32)
    X = np.nan_to_num(X, nan=0.0, posinf=10.0, neginf=-10.0)

    return X, y, feature_cols, cat_enc, state_enc


def train(awarded_data: list) -> dict:
    start_time = time.time()
    logger.info(f"🏋️ Training Bid Optimizer on {len(awarded_data)} awarded records...")

    result = prepare_features(awarded_data)
    if result[0] is None:
        return {"error": "Not enough awarded data with award values", "records": len(awarded_data)}

    X, y, feature_cols, cat_enc, state_enc = result

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    model = RandomForestRegressor(
        n_estimators=200, max_depth=6, 
         
         
        random_state=42,
    )
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)

    mae = mean_absolute_error(y_test, y_pred)
    rmse = np.sqrt(mean_squared_error(y_test, y_pred))
    r2 = r2_score(y_test, y_pred)
    mape = np.mean(np.abs((y_test - y_pred) / np.clip(y_test, 0.01, None))) * 100

    importances = dict(zip(feature_cols, model.feature_importances_.tolist()))
    duration = time.time() - start_time

    model_bundle = {
        "model": model, "cat_encoder": cat_enc,
        "state_encoder": state_enc, "feature_cols": feature_cols,
    }

    metadata = {
        "model_name": "bid_optimizer",
        "algorithm": "XGBoost Regressor",
        "mae": round(mae, 4),
        "rmse": round(rmse, 4),
        "r2_score": round(r2, 4),
        "mape_pct": round(mape, 2),
        "training_samples": len(X_train),
        "test_samples": len(X_test),
        "features_used": feature_cols,
        "feature_importances": {k: round(v, 4) for k, v in sorted(importances.items(), key=lambda x: -x[1])},
        "training_duration_sec": round(duration, 2),
        "prediction_stats": {
            "mean_actual": round(float(y_test.mean()), 2),
            "mean_predicted": round(float(y_pred.mean()), 2),
            "std_actual": round(float(y_test.std()), 2),
            "std_predicted": round(float(y_pred.std()), 2),
        },
    }

    save_model(model_bundle, "bid_optimizer", metadata)
    logger.info(f"✅ Bid Optimizer trained — MAE: {mae:.2f}, RMSE: {rmse:.2f}, R²: {r2:.4f}")
    return metadata
