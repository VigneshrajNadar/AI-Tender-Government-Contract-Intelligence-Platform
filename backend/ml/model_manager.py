"""
ML Model Manager — Centralized model loader with caching, versioning, and heuristic fallback.
Loads trained .pkl models from ml/models/ directory.
Falls back to heuristic predictions if models not yet trained (insufficient scraped data).
"""
import os
import joblib
import logging
import json
from datetime import datetime
from typing import Optional, Dict, Any

logger = logging.getLogger(__name__)

MODEL_DIR = os.path.join(os.path.dirname(__file__), "models")
os.makedirs(MODEL_DIR, exist_ok=True)

# In-memory model cache
_model_cache: Dict[str, Any] = {}
_model_meta_cache: Dict[str, Dict] = {}

# Minimum training samples required for each model type
MIN_SAMPLES = {
    "win_predictor": 10,
    "risk_classifier": 10,
    "fraud_detector": 10,
    "bid_optimizer": 5,
    "competitor_clusters": 10,
    "competitor_predictor": 10,
    "dept_clusters": 5,
    "dept_classifier": 5,
    "market_prophet": 2,
}


def get_model_path(model_name: str) -> str:
    """Get full path for a model file."""
    return os.path.join(MODEL_DIR, f"{model_name}.pkl")


def get_meta_path(model_name: str) -> str:
    """Get full path for model metadata JSON."""
    return os.path.join(MODEL_DIR, f"{model_name}_meta.json")


def save_model(model, model_name: str, metadata: dict):
    """Save a trained model and its metadata."""
    model_path = get_model_path(model_name)
    meta_path = get_meta_path(model_name)

    joblib.dump(model, model_path)
    metadata["model_path"] = model_path
    metadata["saved_at"] = datetime.utcnow().isoformat()

    with open(meta_path, "w") as f:
        json.dump(metadata, f, indent=2, default=str)

    # Update cache
    _model_cache[model_name] = model
    _model_meta_cache[model_name] = metadata

    logger.info(f"✅ Saved model '{model_name}' → {model_path}")
    return model_path


def load_model(model_name: str):
    """Load a trained model from cache or disk. Returns None if not found."""
    # Check cache first
    if model_name in _model_cache:
        return _model_cache[model_name]

    model_path = get_model_path(model_name)
    if not os.path.exists(model_path):
        logger.debug(f"Model '{model_name}' not found at {model_path}")
        return None

    try:
        model = joblib.load(model_path)
        _model_cache[model_name] = model
        logger.info(f"📦 Loaded model '{model_name}' from disk")
        return model
    except Exception as e:
        logger.error(f"❌ Failed to load model '{model_name}': {e}")
        return None


def load_model_meta(model_name: str) -> Optional[dict]:
    """Load model metadata."""
    if model_name in _model_meta_cache:
        return _model_meta_cache[model_name]

    meta_path = get_meta_path(model_name)
    if not os.path.exists(meta_path):
        return None

    try:
        with open(meta_path, "r") as f:
            meta = json.load(f)
        _model_meta_cache[model_name] = meta
        return meta
    except Exception:
        return None


def is_model_available(model_name: str) -> bool:
    """Check if a trained model is available."""
    return os.path.exists(get_model_path(model_name))


def has_enough_data(model_name: str, current_count: int) -> bool:
    """Check if there's enough scraped data to train this model."""
    required = MIN_SAMPLES.get(model_name, 100)
    return current_count >= required


def list_all_models() -> list:
    """List all available models with metadata."""
    models = []
    model_names = [
        "win_predictor", "risk_classifier", "fraud_detector",
        "bid_optimizer", "competitor_clusters", "competitor_predictor",
        "dept_clusters", "dept_classifier",
    ]
    # Also check for any market_prophet_* models
    for f in os.listdir(MODEL_DIR):
        if f.startswith("market_prophet_") and f.endswith(".pkl"):
            name = f.replace(".pkl", "")
            if name not in model_names:
                model_names.append(name)

    for name in model_names:
        meta = load_model_meta(name)
        available = is_model_available(name)
        models.append({
            "model_name": name,
            "available": available,
            "algorithm": meta.get("algorithm", "Unknown") if meta else "Not trained",
            "accuracy": meta.get("accuracy") if meta else None,
            "f1_score": meta.get("f1_score") if meta else None,
            "auc_roc": meta.get("auc_roc") if meta else None,
            "rmse": meta.get("rmse") if meta else None,
            "training_samples": meta.get("training_samples") if meta else 0,
            "features_used": meta.get("features_used", []) if meta else [],
            "feature_importances": meta.get("feature_importances", {}) if meta else {},
            "trained_at": meta.get("saved_at") if meta else None,
            "min_samples_required": MIN_SAMPLES.get(name, 100),
            "model_path": get_model_path(name) if available else None,
        })

    return models


def clear_cache():
    """Clear in-memory model cache."""
    _model_cache.clear()
    _model_meta_cache.clear()
    logger.info("🧹 Model cache cleared")
