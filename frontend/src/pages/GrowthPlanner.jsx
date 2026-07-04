import { useState, useEffect } from "react";
import { growthPlan } from "../api/client";
import { useCompany } from "../context/CompanyContext";
import { motion } from "framer-motion";

export default function GrowthPlanner() {
  const { company } = useCompany();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (company && !result && !loading) {
      handleAnalyze();
    }
  }, [company]);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const res = await growthPlan(company || {});
      setResult(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Company Growth Planner</h1>
        <p className="section-sub">AI-driven strategic recommendations to unlock higher-value government tenders</p>
      </div>

      {!company && (
        <div className="card glow" style={{ color: "#f59e0b", background: "rgba(245,158,11,0.1)", borderColor: "rgba(245,158,11,0.2)" }}>
          Please complete your Company Profile to generate a growth plan.
        </div>
      )}

      {loading && (
        <div className="loading-center">
          <div className="spinner" />
          <span>Analyzing your company's digital twin and identifying growth vectors...</span>
        </div>
      )}

      {result && !loading && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          
          <div className="card glow">
            <h3 style={{ fontWeight: 800, fontSize: 18, marginBottom: 12, display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 24 }}>🎯</span> Current Status Analysis
            </h3>
            <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6, margin: 0 }}>
              {result.current_status || "Your company is well-positioned, but has significant room to scale in the government contracting space."}
            </p>
          </div>

          <h3 style={{ fontWeight: 800, fontSize: 20, marginTop: 12, marginBottom: 0 }}>3-Year Strategic Growth Map</h3>
          
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {["year_1", "year_2", "year_3"].map((yearKey, idx) => {
              const yearData = result.three_year_map?.[yearKey];
              if (!yearData) return null;
              
              return (
                <div key={yearKey} className="card" style={{ display: "flex", gap: 20, position: "relative", overflow: "hidden" }}>
                  <div style={{ width: 4, background: idx === 0 ? "var(--gradient-emerald)" : idx === 1 ? "var(--gradient-primary)" : "var(--gradient-accent)", position: "absolute", left: 0, top: 0, bottom: 0 }} />
                  
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                      <div>
                        <h4 style={{ fontWeight: 800, fontSize: 18, margin: 0, color: "var(--text-primary)" }}>Year {idx + 1}: {yearData.focus}</h4>
                      </div>
                      <span className="badge badge-primary" style={{ fontSize: 13, padding: "6px 12px" }}>
                        Target: {yearData.target_budget_bracket}
                      </span>
                    </div>
                    
                    {(yearData.strategic_actions || []).length > 0 && (
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8 }}>Strategic Actions</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                          {yearData.strategic_actions.map((act, i) => (
                            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--bg-glass)", padding: "10px 14px", borderRadius: 8, border: "1px solid var(--border)" }}>
                              <span style={{ fontSize: 14, fontWeight: 600 }}>{act.action}</span>
                              <div style={{ display: "flex", gap: 8 }}>
                                <span style={{ fontSize: 11, background: "rgba(255,255,255,0.05)", padding: "3px 8px", borderRadius: 4 }}>Cost: {act.cost_estimate}</span>
                                <span style={{ fontSize: 11, background: "rgba(16,185,129,0.1)", color: "#10b981", padding: "3px 8px", borderRadius: 4 }}>Impact: {act.impact}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="grid-2" style={{ gap: 16 }}>
                      {yearData.certifications_to_acquire?.length > 0 && (
                        <div style={{ background: "rgba(245,158,11,0.05)", padding: 12, borderRadius: 8, border: "1px solid rgba(245,158,11,0.2)" }}>
                          <div style={{ fontSize: 11, fontWeight: 700, color: "#fbbf24", textTransform: "uppercase", marginBottom: 6 }}>Certifications to Acquire</div>
                          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "var(--text-secondary)" }}>
                            {yearData.certifications_to_acquire.map((c, i) => <li key={i}>{c}</li>)}
                          </ul>
                        </div>
                      )}
                      {yearData.hiring_recommendations?.length > 0 && (
                        <div style={{ background: "rgba(139,92,246,0.05)", padding: 12, borderRadius: 8, border: "1px solid rgba(139,92,246,0.2)" }}>
                          <div style={{ fontSize: 11, fontWeight: 700, color: "#a78bfa", textTransform: "uppercase", marginBottom: 6 }}>Hiring Recommendations</div>
                          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "var(--text-secondary)" }}>
                            {yearData.hiring_recommendations.map((h, i) => <li key={i}>{h}</li>)}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
