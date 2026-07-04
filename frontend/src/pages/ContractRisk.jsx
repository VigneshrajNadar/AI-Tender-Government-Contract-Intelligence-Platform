import { useState } from "react";
import { analyzeContractRisk } from "../api/client";
import { motion } from "framer-motion";

export default function ContractRisk() {
  const [tenderId, setTenderId] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const res = await analyzeContractRisk(tenderId);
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
        <h1 className="section-title">Contract Clause Risk Analyzer</h1>
        <p className="section-sub">NLP analysis to highlight high penalties, payment risks, and hidden obligations</p>
      </div>

      <div className="grid-2" style={{ gap: 24, alignItems: "start" }}>
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Analyze Legal Clauses</h3>
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Tender ID or Contract Text</label>
            <textarea 
              className="form-input" 
              placeholder="e.g. GEM/2026/B/12345 or paste contract terms..."
              rows={4}
              value={tenderId} 
              onChange={e => setTenderId(e.target.value)} 
            />
          </div>
          <button className="btn btn-primary" onClick={handleAnalyze} disabled={loading || !tenderId}>
            {loading ? "Scanning Legal Terms..." : "Analyze Contract Risk"}
          </button>
        </div>

        {result && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h3 style={{ fontWeight: 700, margin: 0 }}>Legal Risk Score</h3>
              <span className={`badge ${result.legal_risk_score > 60 ? "badge-error" : result.legal_risk_score > 40 ? "badge-warning" : "badge-success"}`} style={{ fontSize: 18 }}>
                {result.legal_risk_score} / 100
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {result.executive_summary && (
                <div style={{ padding: 16, borderRadius: 8, background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.2)" }}>
                  <h4 style={{ fontSize: 14, color: "#6366f1", fontWeight: 700, marginBottom: 8 }}>Executive Summary</h4>
                  <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>{result.executive_summary}</p>
                </div>
              )}

              {result.financial_exposure_estimate && (
                <div style={{ padding: 12, borderRadius: 8, background: "rgba(245,158,11,0.05)", border: "1px solid rgba(245,158,11,0.2)" }}>
                  <h4 style={{ fontSize: 13, color: "#f59e0b", fontWeight: 700, marginBottom: 4 }}>Financial Exposure Estimate</h4>
                  <p style={{ fontSize: 14, color: "var(--text-primary)", fontWeight: 600 }}>{result.financial_exposure_estimate}</p>
                </div>
              )}

              {(result.red_flags || []).length > 0 && (
                <div style={{ padding: 16, borderRadius: 8, background: "rgba(244,63,94,0.05)", border: "1px solid rgba(244,63,94,0.2)" }}>
                  <h4 style={{ fontSize: 14, color: "#f43f5e", fontWeight: 700, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                    🚨 Critical Red Flags
                  </h4>
                  <ul style={{ paddingLeft: 20, fontSize: 13, color: "var(--text-secondary)", margin: 0, gap: 4, display: "flex", flexDirection: "column" }}>
                    {result.red_flags.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>
              )}

              <div>
                <h4 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Risk Matrix</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {(result.risk_matrix || []).map((risk, i) => (
                    <div key={i} style={{ padding: 16, borderRadius: 8, background: "var(--bg-glass)", border: "1px solid var(--border)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                        <span style={{ fontWeight: 700, fontSize: 14, color: "var(--text-primary)" }}>{risk.category}</span>
                        <span className={`badge badge-${risk.severity?.toLowerCase() === "high" ? "error" : risk.severity?.toLowerCase() === "medium" ? "warning" : "success"}`}>
                          {risk.severity} Severity
                        </span>
                      </div>
                      <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5, marginBottom: 12 }}>{risk.description}</p>
                      <div style={{ padding: "10px 12px", background: "rgba(16,185,129,0.05)", borderLeft: "3px solid #10b981", borderRadius: 4, fontSize: 12, color: "var(--text-primary)" }}>
                        <strong style={{ color: "#10b981" }}>Mitigation: </strong> {risk.mitigation}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
