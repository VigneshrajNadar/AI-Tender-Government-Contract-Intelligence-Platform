import { useState } from "react";
import { tenderDifficulty } from "../api/client";
import { motion } from "framer-motion";

const DIFFICULTY_COLORS = { High: "#f43f5e", Medium: "#f59e0b", Low: "#10b981" };

export default function TenderDifficulty() {
  const [tenderId, setTenderId] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!tenderId) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await tenderDifficulty(tenderId);
      setResult(res.data);
    } catch (e) {
      console.error(e);
      setResult({ error: "Failed to analyze difficulty" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Tender Difficulty Score</h1>
        <p className="section-sub">Predict the complexity of a tender before investing time in bidding</p>
      </div>

      <div className="card glow" style={{ marginBottom: 32, maxWidth: 600 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Select Tender to Analyze</h3>
        <div style={{ display: "flex", gap: 12 }}>
          <input
            className="form-input"
            style={{ flex: 1 }}
            placeholder="Enter Tender ID (e.g. GEM/2026/B/4521001)"
            value={tenderId}
            onChange={(e) => setTenderId(e.target.value)}
          />
          <button className="btn btn-primary" onClick={handleAnalyze} disabled={loading || !tenderId}>
            {loading ? "Analyzing..." : "Calculate Score"}
          </button>
        </div>
      </div>

      {loading && (
        <div className="loading-center">
          <div className="spinner" />
          <span>AI is analyzing 50+ difficulty factors...</span>
        </div>
      )}

      {result && !result.error && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid-2">
          {/* Main Score Card */}
          <div className="card" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "40px 20px" }}>
            <div style={{ fontSize: 14, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1, fontWeight: 700, marginBottom: 16 }}>
              Complexity Score
            </div>
            <div style={{ position: "relative", width: 160, height: 160, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: `conic-gradient(${DIFFICULTY_COLORS[result.difficulty_level] || "#6366f1"} ${(result.difficulty_score || 0) * 3.6}deg, var(--border) 0deg)` }}>
              <div style={{ position: "absolute", width: 140, height: 140, background: "var(--bg-card)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
                <span style={{ fontSize: 48, fontWeight: 900, color: "var(--text-primary)", lineHeight: 1 }}>{result.difficulty_score}</span>
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>out of 100</span>
              </div>
            </div>
            <div style={{ marginTop: 24, fontSize: 22, fontWeight: 800, color: DIFFICULTY_COLORS[result.difficulty_level] || "var(--text-primary)" }}>
              {result.difficulty_level} Difficulty
            </div>
            <p style={{ marginTop: 12, fontSize: 14, color: "var(--text-secondary)", maxWidth: "80%" }}>
              {result.recommendation}
            </p>
          </div>

          {/* Breakdown Card */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {result.executive_summary && (
              <div className="card" style={{ background: "linear-gradient(145deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.05) 100%)", border: "1px solid rgba(99, 102, 241, 0.2)" }}>
                <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: 16, color: "var(--primary-color)" }}>Executive Summary</h3>
                <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>{result.executive_summary}</p>
              </div>
            )}
            
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 16 }}>Difficulty Breakdown</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {(result.factors || []).map((factor, i) => (
                  <div key={i} style={{ padding: 16, background: "var(--bg-glass)", borderRadius: 12, border: "1px solid var(--border)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, alignItems: "center" }}>
                      <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>{factor.name}</span>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        {factor.score && <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)" }}>Score: {factor.score}</span>}
                        <span className={`badge badge-${factor.impact?.toLowerCase() || "medium"}`}>{factor.impact} Impact</span>
                      </div>
                    </div>
                    <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5, marginBottom: 8 }}>
                      {factor.description}
                    </div>
                    {factor.mitigation && (
                      <div style={{ fontSize: 12, color: "var(--success-color)", background: "rgba(16, 185, 129, 0.1)", padding: "8px 12px", borderRadius: 6, borderLeft: "3px solid var(--success-color)" }}>
                        <strong>Mitigation:</strong> {factor.mitigation}
                      </div>
                    )}
                  </div>
                ))}
                {(!result.factors || result.factors.length === 0) && (
                  <div style={{ color: "var(--text-muted)", fontSize: 14 }}>No detailed factors available.</div>
                )}
              </div>
            </div>

            {(result.financial_risk || result.technical_risk) && (
               <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                 {result.financial_risk && (
                   <div className="card" style={{ borderTop: "3px solid #f59e0b" }}>
                     <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8, color: "#f59e0b" }}>Financial Risk</h3>
                     <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>{result.financial_risk}</p>
                   </div>
                 )}
                 {result.technical_risk && (
                   <div className="card" style={{ borderTop: "3px solid #f43f5e" }}>
                     <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8, color: "#f43f5e" }}>Technical Risk</h3>
                     <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>{result.technical_risk}</p>
                   </div>
                 )}
               </div>
            )}
          </div>
        </motion.div>
      )}
      
      {result?.error && (
        <div className="card" style={{ color: "#f43f5e", background: "rgba(244,63,94,0.1)", borderColor: "rgba(244,63,94,0.2)" }}>
          {result.error}
        </div>
      )}
    </div>
  );
}
