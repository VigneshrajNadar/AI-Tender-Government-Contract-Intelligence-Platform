import { useState, useEffect } from "react";
import { predictWinProbability } from "../api/client";
import { useCompany } from "../context/CompanyContext";
import { RadialBarChart, RadialBar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";

export default function WinPredictor() {
  const { company, hasProfile } = useCompany();
  const [form, setForm] = useState({
    tender_value: 5.5,
    bid_amount: 5.1,
    years_experience: 5,
    annual_turnover: 50,
    past_wins: 3,
    past_bids: 10,
    has_certifications: true,
    num_competitors: 4,
    category: "IT",
    state: "Maharashtra",
  });

  useEffect(() => {
    if (company) {
      setForm((f) => ({
        ...f,
        years_experience: company.years_experience || f.years_experience,
        annual_turnover: company.annual_turnover || f.annual_turnover,
        past_wins: company.past_tender_wins || f.past_wins,
        past_bids: company.past_tender_bids || f.past_bids,
        has_certifications: (company.certifications || []).length> 0,
      }));
    }
  }, [company]);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handlePredict = async () => {
    setLoading(true);
    const backendForm = {
      tender_budget: form.tender_value,
      bid_amount: form.bid_amount,
      company_experience: form.years_experience,
      company_turnover: form.annual_turnover,
      past_wins: form.past_wins,
      past_bids: form.past_bids,
      competition_count: form.num_competitors,
      category: form.category,
      state: form.state,
      company_employees: 50, // default if missing in form
    };
    predictWinProbability(backendForm)
      .then((r) => setResult(r.data))
      .finally(() => setLoading(false));
  };

  const getColor = (prob) => {
    if (prob>= 70) return "#10b981";
    if (prob>= 50) return "#06b6d4";
    if (prob>= 35) return "#f59e0b";
    return "#f43f5e";
  };

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Win Probability Predictor</h1>
        <p className="section-sub">ML-powered prediction using company metrics, bid amount, and market intelligence</p>
      </div>

      <div className="grid-2" style={{ alignItems: "flex-start" }}>
        {/* Input Form */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 15 }}>Prediction Inputs</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <h4 style={{ fontSize: 13, color: "var(--accent-primary)", fontWeight: 600, borderBottom: "1px solid var(--border)", paddingBottom: 8 }}>Company Profile</h4>
            <div className="grid-2">
              {[
                { key: "annual_turnover", label: "Annual Turnover (₹ Cr)", type: "number" },
                { key: "years_experience", label: "Years of Experience", type: "number" },
                { key: "past_wins", label: "Past Tender Wins", type: "number" },
                { key: "past_bids", label: "Total Bids Made", type: "number" },
              ].map(({ key, label, type }) => (
                <div key={key} className="form-group">
                  <label className="form-label">{label}</label>
                  <input className="form-input" type={type} value={form[key]} onChange={(e) => setField(key, parseFloat(e.target.value) || 0)} />
                </div>
              ))}
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-select" value={form.category} onChange={(e) => setField("category", e.target.value)}>
                  {["IT","Construction","Healthcare","Manufacturing","Education","Electronics"].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <h4 style={{ fontSize: 13, color: "var(--accent-cyan)", fontWeight: 600, borderBottom: "1px solid var(--border)", paddingBottom: 8, marginTop: 8 }}>Tender & Bid Details</h4>
            <div style={{ background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: "var(--radius-md)", padding: 16, marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--accent-primary)" }}>Digital Profile Synced</div>
                {hasProfile && <span style={{ fontSize: 16 }}></span>}
              </div>
              <p style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.5 }}>Company metrics below are auto-filled from your profile. You can still tweak them for "what-if"simulations.
              </p>
            </div>

            <div className="grid-2" style={{ marginBottom: 12 }}>
              <div className="form-group">
                <label className="form-label">Tender Value (₹ Cr)</label>
                <input className="form-input" type="number" step="0.1" value={form.tender_value} onChange={(e) => setField("tender_value", parseFloat(e.target.value))} />
              </div>
              <div className="form-group">
                <label className="form-label">Your Bid Amount (₹ Cr)</label>
                <input className="form-input" type="number" step="0.1" value={form.bid_amount} onChange={(e) => setField("bid_amount", parseFloat(e.target.value))} />
              </div>
              <div className="form-group">
                <label className="form-label">Expected Competitors</label>
                <input className="form-input" type="number" value={form.num_competitors} onChange={(e) => setField("num_competitors", parseInt(e.target.value))} />
              </div>
              <div className="form-group">
                <label className="form-label">State</label>
                <select className="form-select" value={form.state} onChange={(e) => setField("state", e.target.value)}>
                  {["Maharashtra","Delhi","Karnataka","Telangana","Tamil Nadu","Gujarat"].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <button className="btn btn-primary" onClick={handlePredict} disabled={loading}>
              {loading ? "Predicting..." : "Predict Win Probability"}
            </button>
          </div>
        </div>

        {/* Results */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {loading && <div className="loading-center"><div className="spinner" /><span>Running ML model...</span></div>}

          {result && !loading && (
            <>
              {/* Main Score */}
              <div className="card" style={{ textAlign: "center", background: "linear-gradient(135deg, rgba(99,102,241,0.1), var(--bg-card))" }}>
                <div style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 8 }}>Winning Probability</div>
                <div style={{ fontSize: 72, fontWeight: 900, color: getColor(result.win_probability), lineHeight: 1 }}>
                  {result.win_probability}%
                </div>
                <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 8 }}>Confidence: {result.confidence_interval?.lower}% – {result.confidence_interval?.upper}%
                </div>
                <div style={{ marginTop: 16, display: "inline-block" }}>
                  <span style={{
                    padding: "6px 20px", borderRadius: 20, fontSize: 14, fontWeight: 700,
                    background: getColor(result.win_probability) + "20",
                    color: getColor(result.win_probability), border: `1px solid ${getColor(result.win_probability)}40`
                  }}>{result.verdict}</span>
                </div>
              </div>

              {/* Progress bars */}
              <div className="card">
                <h4 style={{ fontWeight: 700, marginBottom: 16, fontSize: 14 }}>Bid Analysis</h4>
                {[
                  { label: "Win Probability", value: result.win_probability, color: getColor(result.win_probability) },
                  { label: "Bid / Budget Ratio", value: result.bid_ratio, color: "#06b6d4" },
                ].map((item) => (
                  <div key={item.label} style={{ marginBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                      <span style={{ color: "var(--text-secondary)" }}>{item.label}</span>
                      <span style={{ fontWeight: 700, color: item.color }}>{item.value}%</span>
                    </div>
                    <div className="progress-bar-wrap">
                      <div className="progress-bar" style={{ width: `${item.value}%`, background: item.color }} />
                    </div>
                  </div>
                ))}
                <div style={{ marginTop: 16, padding: "12px 16px", background: "rgba(16,185,129,0.08)", borderRadius: "var(--radius-md)", borderLeft: "3px solid #10b981" }}>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Recommended Bid</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: "#10b981" }}>₹{result.recommended_bid} Cr</div>
                </div>
              </div>

              {/* Key Factors */}
              {result.key_factors?.length> 0 && (
                <div className="card">
                  <h4 style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>Key Factors</h4>
                  {result.key_factors.map((f) => (
                    <div key={f.factor} style={{ display: "flex", gap: 10, padding: "8px 0", borderBottom: "1px solid var(--border)", alignItems: "flex-start" }}>
                      <span style={{ fontSize: 16 }}>
                        {f.impact === "positive" ? "" : f.impact === "negative" ? "" : ""}
                      </span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{f.factor}</div>
                        <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{f.detail}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* SHAP Values for Model Explainability */}
              {result.shap_values?.length > 0 && (
                <div className="card">
                  <h4 style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>Explainable AI (Feature Impact)</h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {result.shap_values.map((shap, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 120, fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", textAlign: "right" }}>{shap.feature}</div>
                        <div style={{ flex: 1, height: 16, display: "flex", alignItems: "center", position: "relative" }}>
                          <div style={{ position: "absolute", left: "50%", width: 1, height: "100%", background: "var(--border)", zIndex: 1 }} />
                          <div style={{
                            width: `${Math.min(Math.abs(shap.impact) * 2, 50)}%`,
                            height: 12,
                            background: shap.direction === "positive" ? "#10b981" : "#f43f5e",
                            borderRadius: 4,
                            position: "absolute",
                            left: shap.direction === "positive" ? "50%" : `calc(50% - ${Math.min(Math.abs(shap.impact) * 2, 50)}%)`,
                            zIndex: 2,
                          }} />
                        </div>
                        <div style={{ width: 40, fontSize: 11, fontWeight: 700, color: shap.direction === "positive" ? "#10b981" : "#f43f5e" }}>
                          {shap.direction === "positive" ? "+" : ""}{shap.impact.toFixed(1)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {(!loading) && (
            <div className="card" style={{ background: "rgba(99,102,241,0.05)" }}>
              <h4 style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>ML Model Info</h4>
              <ul style={{ fontSize: 13, color: "var(--text-secondary)", paddingLeft: 16, lineHeight: 1.8 }}>
                <li>Ensemble: {result?.model_used || "XGBoost + Random Forest"}</li>
                <li>Features: Turnover, Experience, Bid Ratio, Competition</li>
                <li>Trained on {result?.data_points || "1500+"} historical bid records</li>
                <li>Confidence interval based on feature uncertainty</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
