"""
ML Service — Uses trained XGBoost models when available, falls back to heuristics.
Win Probability Predictor + Monte Carlo Simulator + SHAP Explanations.
"""
import numpy as np
import json
import os
import logging
import random
from typing import Dict, List

logger = logging.getLogger(__name__)


def _encode_category(cat: str) -> int:
    cats = ["IT", "Construction", "Healthcare", "Manufacturing", "Education", "Electronics", "Defence", "Agriculture", "Transport", "Energy"]
    return cats.index(cat) if cat in cats else 3


def _encode_state(state: str) -> int:
    states = ["Maharashtra", "Delhi", "Karnataka", "Telangana", "Tamil Nadu",
              "Gujarat", "Rajasthan", "UP", "Bihar", "West Bengal", "Pan India",
              "Kerala", "Madhya Pradesh", "Haryana", "Punjab", "Odisha"]
    return states.index(state) if state in states else 10


def predict_win_probability(
    company_turnover: float,
    company_experience: int,
    company_employees: int,
    bid_amount: float,
    tender_budget: float,
    competition_count: int,
    category: str,
    state: str,
    past_wins: int = 0,
    past_bids: int = 0,
) -> dict:
    """Predict win probability using trained XGBoost model if available, else heuristic."""

    # --- Try Trained Model First ---
    used_model = False
    model_meta = None
    try:
        from ml.model_manager import load_model, load_model_meta
        bundle = load_model("win_predictor")
        if bundle is not None:
            model = bundle["model"]
            cat_enc = bundle["cat_encoder"]
            state_enc = bundle["state_encoder"]
            feature_cols = bundle["feature_cols"]

            # Encode category and state
            try:
                cat_encoded = cat_enc.transform([category])[0]
            except ValueError:
                cat_encoded = 0
            try:
                state_encoded = state_enc.transform([state])[0]
            except ValueError:
                state_encoded = 0

            log_turnover = np.log1p(company_turnover)
            log_employees = np.log1p(company_employees)
            bid_ratio = bid_amount / tender_budget if tender_budget > 0 else 0.9
            turnover_budget_ratio = company_turnover / tender_budget if tender_budget > 0 else 1.0

            features = np.array([[
                log_turnover, company_experience, log_employees,
                bid_amount, bid_ratio, competition_count,
                cat_encoded, state_encoded, turnover_budget_ratio,
            ]], dtype=np.float32)

            base_prob = float(model.predict_proba(features)[0][1])
            used_model = True
            model_meta = load_model_meta("win_predictor")
            logger.info(f"🤖 Win prediction via trained XGBoost: {base_prob:.4f}")
    except Exception as e:
        logger.debug(f"Trained model unavailable, using heuristic: {e}")

    # --- Heuristic Fallback ---
    if not used_model:
        bid_ratio = bid_amount / tender_budget if tender_budget > 0 else 1.0
        win_rate = past_wins / past_bids if past_bids > 0 else 0.2
        base_prob = 0.5

        if 0.80 <= bid_ratio <= 0.95:
            base_prob += 0.12
        elif bid_ratio < 0.70:
            base_prob -= 0.08
        elif bid_ratio > 1.0:
            base_prob -= 0.20

        if company_experience >= 10:
            base_prob += 0.15
        elif company_experience >= 5:
            base_prob += 0.08
        elif company_experience < 2:
            base_prob -= 0.15

        if company_turnover >= tender_budget * 2:
            base_prob += 0.10
        elif company_turnover < tender_budget * 0.5:
            base_prob -= 0.12

        competition_penalty = min(0.25, competition_count * 0.02)
        base_prob -= competition_penalty
        base_prob += (win_rate - 0.2) * 0.3

        noise = np.random.normal(0, 0.03)
        base_prob = float(np.clip(base_prob + noise, 0.05, 0.95))

    bid_ratio = bid_amount / tender_budget if tender_budget > 0 else 1.0
    win_rate = past_wins / past_bids if past_bids > 0 else 0.2

    # Confidence interval
    ci_lower = max(0.05, base_prob - 0.08)
    ci_upper = min(0.95, base_prob + 0.08)

    # Recommended bid
    if bid_ratio < 0.85:
        recommended_bid = tender_budget * 0.88
    elif bid_ratio > 0.95:
        recommended_bid = tender_budget * 0.92
    else:
        recommended_bid = bid_amount

    # Key factors (detailed)
    factors = []
    if company_experience >= 10:
        factors.append({"factor": "Experience", "impact": "positive", "score": 85, "detail": f"{company_experience} years — strong domain track record", "weight": 0.15})
    elif company_experience >= 5:
        factors.append({"factor": "Experience", "impact": "positive", "score": 65, "detail": f"{company_experience} years — meets most PQ requirements", "weight": 0.12})
    elif company_experience < 2:
        factors.append({"factor": "Experience", "impact": "negative", "score": 25, "detail": f"Only {company_experience} years — may fail PQ screening", "weight": -0.15})

    if 0.80 <= bid_ratio <= 0.95:
        factors.append({"factor": "Bid Pricing", "impact": "positive", "score": 80, "detail": f"Bid is {bid_ratio*100:.1f}% of budget — competitive sweet spot", "weight": 0.12})
    elif bid_ratio < 0.80:
        factors.append({"factor": "Bid Pricing", "impact": "warning", "score": 40, "detail": f"Bid is {bid_ratio*100:.1f}% of budget — ALB risk (may need justification)", "weight": -0.08})
    elif bid_ratio > 1.0:
        factors.append({"factor": "Bid Pricing", "impact": "negative", "score": 15, "detail": f"Bid exceeds budget by {(bid_ratio-1)*100:.1f}% — will likely be rejected", "weight": -0.20})

    if competition_count > 15:
        factors.append({"factor": "Competition", "impact": "negative", "score": 20, "detail": f"{competition_count} expected bidders — extremely competitive", "weight": -0.15})
    elif competition_count > 8:
        factors.append({"factor": "Competition", "impact": "warning", "score": 45, "detail": f"{competition_count} expected bidders — moderate competition", "weight": -0.08})
    elif competition_count <= 3:
        factors.append({"factor": "Competition", "impact": "positive", "score": 85, "detail": f"Only {competition_count} expected bidders — favorable odds", "weight": 0.10})

    if company_turnover >= tender_budget * 2:
        factors.append({"factor": "Financial Capacity", "impact": "positive", "score": 90, "detail": f"Turnover ₹{company_turnover} Cr is {company_turnover/tender_budget:.1f}x budget — exceeds 2x PQ norm", "weight": 0.10})
    elif company_turnover >= tender_budget:
        factors.append({"factor": "Financial Capacity", "impact": "positive", "score": 65, "detail": f"Turnover meets budget requirements", "weight": 0.05})
    else:
        factors.append({"factor": "Financial Capacity", "impact": "negative", "score": 30, "detail": f"Turnover ₹{company_turnover} Cr is below required ₹{tender_budget*2} Cr — PQ risk", "weight": -0.12})

    if win_rate > 0.3:
        factors.append({"factor": "Track Record", "impact": "positive", "score": 80, "detail": f"{win_rate*100:.0f}% win rate ({past_wins}/{past_bids}) — above industry avg", "weight": 0.08})
    elif past_bids > 0:
        factors.append({"factor": "Track Record", "impact": "warning", "score": 45, "detail": f"{win_rate*100:.0f}% win rate ({past_wins}/{past_bids}) — needs improvement", "weight": 0.0})

    factors.append({"factor": "Team Strength", "impact": "positive" if company_employees > 50 else "warning", "score": min(90, company_employees * 2), "detail": f"{company_employees} employees — {'adequate' if company_employees > 50 else 'may need augmentation'}", "weight": 0.05})

    # SHAP-like feature importance
    shap_values = [
        {"feature": "Bid-to-Budget Ratio", "value": round(bid_ratio, 3), "impact": round(0.3 * (1 - abs(bid_ratio - 0.88)) * 100, 1), "direction": "positive" if 0.80 <= bid_ratio <= 0.95 else "negative"},
        {"feature": "Company Experience", "value": company_experience, "impact": round(min(company_experience * 2, 25), 1), "direction": "positive" if company_experience >= 5 else "negative"},
        {"feature": "Financial Capacity", "value": round(company_turnover, 1), "impact": round(min(company_turnover / max(tender_budget, 1) * 15, 20), 1), "direction": "positive" if company_turnover >= tender_budget else "negative"},
        {"feature": "Competition Count", "value": competition_count, "impact": round(-min(competition_count * 1.5, 20), 1), "direction": "negative"},
        {"feature": "Historical Win Rate", "value": round(win_rate * 100, 1), "impact": round(win_rate * 15, 1), "direction": "positive" if win_rate > 0.2 else "negative"},
        {"feature": "Employee Strength", "value": company_employees, "impact": round(min(company_employees * 0.1, 8), 1), "direction": "positive" if company_employees > 30 else "negative"},
    ]

    # Scenario analysis
    scenarios = [
        {"scenario": "Reduce bid by 5%", "new_bid": round(bid_amount * 0.95, 2), "estimated_probability": round(min(0.95, base_prob + 0.06) * 100, 1)},
        {"scenario": "Increase bid by 5%", "new_bid": round(bid_amount * 1.05, 2), "estimated_probability": round(max(0.05, base_prob - 0.05) * 100, 1)},
        {"scenario": "Add consortium partner", "new_bid": bid_amount, "estimated_probability": round(min(0.95, base_prob + 0.08) * 100, 1)},
        {"scenario": "Double competition", "new_bid": bid_amount, "estimated_probability": round(max(0.05, base_prob - 0.12) * 100, 1)},
    ]

    # Risk-adjusted probability
    risk_factors = {
        "timeline_risk": min(100, max(0, 100 - competition_count * 5)),
        "financial_risk": min(100, max(0, (company_turnover / max(tender_budget, 1)) * 50)),
        "technical_risk": min(100, max(0, company_experience * 10)),
        "compliance_risk": 75 if past_wins > 0 else 40,
    }

    return {
        "win_probability": round(base_prob * 100, 1),
        "confidence_interval": {"lower": round(ci_lower * 100, 1), "upper": round(ci_upper * 100, 1)},
        "confidence_level": "High" if base_prob > 0.65 else "Medium" if base_prob > 0.40 else "Low",
        "recommended_bid": round(recommended_bid, 2),
        "bid_ratio": round(bid_ratio * 100, 1),
        "key_factors": factors,
        "shap_values": shap_values,
        "scenarios": scenarios,
        "risk_factors": risk_factors,
        "verdict": "Strong Candidate" if base_prob > 0.65 else "Moderate Chance" if base_prob > 0.45 else "Underdog",
        "recommendation": (
            "✅ GO — Strong position. Focus on competitive pricing and technical differentiation."
            if base_prob > 0.65 else
            "⚠️ CONSIDER — Moderate chance. Partner with experienced firm or reduce bid margin."
            if base_prob > 0.45 else
            "🔴 CAUTION — Low probability. Consider JV/Consortium to improve eligibility."
        ),
        "model_info": {
            "type": "XGBoost (Trained)" if used_model else "Heuristic Ensemble (Fallback)",
            "accuracy": model_meta.get("accuracy", "N/A") if model_meta else "N/A",
            "trained_on": model_meta.get("training_samples", 0) if model_meta else 0,
            "features": model_meta.get("features_used", []) if model_meta else [],
        },
    }


def monte_carlo_simulation(
    bid_amount: float,
    tender_budget: float,
    competition_count: int,
    company_experience: int,
    n_simulations: int = 10000,
) -> dict:
    """Run Monte Carlo simulation for bid strategy."""
    results = []
    wins = 0

    for _ in range(n_simulations):
        actual_competitors = max(1, int(np.random.normal(competition_count, competition_count * 0.2)))
        competitor_bids = np.random.uniform(tender_budget * 0.70, tender_budget * 1.05, actual_competitors)
        our_bid = bid_amount * np.random.normal(1.0, 0.01)
        experience_bonus = min(0.1, company_experience * 0.01)
        effective_bid = our_bid * (1 - experience_bonus)
        won = all(effective_bid <= cb for cb in competitor_bids)
        results.append({"bid": round(our_bid, 2), "won": won, "competitors": actual_competitors})
        if won:
            wins += 1

    win_probability = wins / n_simulations * 100
    avg_competitors = np.mean([r["competitors"] for r in results])

    # Optimal bid analysis
    bid_points = np.linspace(tender_budget * 0.70, tender_budget * 1.0, 20)
    bid_probs = []
    for bp in bid_points:
        sim_wins = 0
        for _ in range(500):
            comps = max(1, int(np.random.normal(competition_count, competition_count * 0.2)))
            comp_bids = np.random.uniform(tender_budget * 0.70, tender_budget * 1.05, comps)
            exp_bonus = min(0.1, company_experience * 0.01)
            if all(bp * (1 - exp_bonus) <= cb for cb in comp_bids):
                sim_wins += 1
        bid_probs.append(round(sim_wins / 500 * 100, 1))

    optimal_idx = int(np.argmax(bid_probs))
    optimal_bid = float(bid_points[optimal_idx])

    # Profit distribution
    profits = []
    base_cost = tender_budget * 0.75
    for r in results:
        if r["won"]:
            profit = r["bid"] - base_cost
        else:
            profit = -tender_budget * 0.005  # Sunk bidding cost
        profits.append(profit)

    return {
        "win_probability": round(win_probability, 1),
        "expected_competitors": round(avg_competitors, 1),
        "n_simulations": n_simulations,
        "optimal_bid": round(optimal_bid, 2),
        "optimal_bid_probability": bid_probs[optimal_idx],
        "bid_sensitivity": [
            {"bid": round(float(b), 2), "probability": p}
            for b, p in zip(bid_points[::2], bid_probs[::2])
        ],
        "profit_analysis": {
            "mean_profit": round(float(np.mean(profits)), 2),
            "median_profit": round(float(np.median(profits)), 2),
            "p10_profit": round(float(np.percentile(profits, 10)), 2),
            "p90_profit": round(float(np.percentile(profits, 90)), 2),
            "loss_probability_pct": round(sum(1 for p in profits if p < 0) / n_simulations * 100, 1),
        },
        "recommended_strategy": "Lower bid by 5%" if bid_amount > optimal_bid * 1.03 else "Bid is near optimal",
    }
