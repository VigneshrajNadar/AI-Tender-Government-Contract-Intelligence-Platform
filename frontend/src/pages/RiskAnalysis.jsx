import { useState } from "react";
import { analyzeRisk } from "../api/client";
import ReactMarkdown from "react-markdown";

const RISK_COLORS = { High: "#f43f5e", Medium: "#f59e0b", Low: "#10b981" };

export default function RiskAnalysis() {
  const [tenderId, setTenderId] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true); setResult(null);
    analyzeRisk(tenderId).then((r) => setResult(r.data)).finally(() => setLoading(false));
  };

  const scoreColor = result ? (result.overall_risk_score> 70 ? "#f43f5e" : result.overall_risk_score> 50 ? "#f59e0b" : "#10b981") : "#6366f1";

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Risk Analysis</h1>
        <p className="section-sub">AI-powered risk detection — Timeline, Financial, Technical, Compliance, and Competition risks</p>
      </div>

      <div className="grid-2" style={{ alignItems: "flex-start", marginBottom: 32 }}>
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 15 }}>Analyze Tender Risk</h3>
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Tender ID</label>
            <input className="form-input" placeholder="e.g. GEM/2026/B/4521001" value={tenderId} onChange={(e) => setTenderId(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={handleAnalyze} disabled={loading || !tenderId} style={{ width: "100%" }}>
            {loading ? "Analyzing..." : "Run Risk Analysis"}
          </button>
        </div>

        <div className="card" style={{ background: "rgba(244,63,94,0.05)", borderColor: "rgba(244,63,94,0.2)" }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 15, color: "#fb7185" }}>Risk Categories Detected</h3>
          {["Timeline Risk", "Financial Risk", "Technical Risk", "Competition Risk", "Regulatory Risk", "Operational Risk", "Geopolitical Risk"].map((risk) => (
            <div key={risk} style={{ display: "flex", gap: 10, padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13, color: "var(--text-secondary)" }}>
              <span>•</span> {risk}
            </div>
          ))}
        </div>
      </div>

      {loading && <div className="loading-center"><div className="spinner" /><span>AI is analyzing risks...</span></div>}

      {result && !loading && (
        <>
          <div className="grid-3" style={{ marginBottom: 24 }}>
            <div className="card" style={{ textAlign: "center" }}>
              <div style={{ fontSize: 60, fontWeight: 900, color: scoreColor }}>{result.overall_risk_score}</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Risk Score (0–100)</div>
              <div className="progress-bar-wrap" style={{ marginTop: 12 }}>
                <div className="progress-bar" style={{ width: `${result.overall_risk_score}%`, background: scoreColor }} />
              </div>
            </div>
            <div className="card" style={{ textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 800 }}>{result.risk_level}</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>Risk Level</div>
              <div style={{ marginTop: 12, fontSize: 40 }}>{result.risk_level === "High" ? "" : result.risk_level === "Medium" ? "" : ""}</div>
            </div>
            <div className="card" style={{ textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: result.go_no_go === "Go" ? "#10b981" : result.go_no_go?.includes("Caution") ? "#f59e0b" : "#f43f5e" }}>
                {result.go_no_go}
              </div>
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>AI Recommendation</div>
              <div style={{ marginTop: 12, fontSize: 40 }}>{result.go_no_go === "Go" ? "" : result.go_no_go?.includes("Caution") ? "" : ""}</div>
            </div>
          </div>

          {/* Advanced Metrics */}
          <div className="card" style={{ background: "var(--bg-glass)", borderColor: "var(--border-accent)", marginBottom: 24 }}>
            <h4 style={{ fontWeight: 700, marginBottom: 16, fontSize: 14, color: "var(--accent-primary)" }}>Advanced Risk Metrics</h4>
            <div className="grid-4" style={{ gap: 16 }}>
              <div style={{ padding: 12, background: "rgba(255,255,255,0.5)", borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>Financial Impact</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>{result.financial_impact_estimate || "N/A"}</div>
              </div>
              <div style={{ padding: 12, background: "rgba(255,255,255,0.5)", borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>Delay Probability</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>{result.probability_of_delay || "N/A"}</div>
              </div>
              <div style={{ padding: 12, background: "rgba(255,255,255,0.5)", borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>Compliance Status</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>{result.compliance_check_status || "N/A"}</div>
              </div>
              <div style={{ padding: 12, background: "rgba(255,255,255,0.5)", borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>Competitor Multiplier</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>{result.competitor_risk_multiplier || "N/A"}</div>
              </div>
            </div>
          </div>

          <div className="grid-2" style={{ marginBottom: 24 }}>
            {(result.risks || []).map((risk) => (
              <div key={risk.category} className="card" style={{ borderLeft: `4px solid ${RISK_COLORS[risk.severity] || "#6366f1"}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <span style={{ fontWeight: 700, fontSize: 14 }}>{risk.category}</span>
                  <span className={`badge badge-${risk.severity?.toLowerCase()}`}>{risk.severity}</span>
                </div>
                <div className="progress-bar-wrap" style={{ marginBottom: 8 }}>
                  <div className="progress-bar" style={{ width: `${risk.score}%`, background: RISK_COLORS[risk.severity] || "#6366f1" }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text-muted)", marginBottom: 8 }}>
                  <span>Risk Score</span><span style={{ fontWeight: 700 }}>{risk.score}/100</span>
                </div>
                <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>{risk.description}</p>
              </div>
            ))}
          </div>

          {result.recommendations?.length> 0 && (
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 15 }}>Risk Mitigation Strategies</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {result.recommendations.map((rec, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                    <div style={{ width: 24, height: 24, borderRadius: "50%", background: "rgba(16,185,129,0.2)", color: "#10b981", fontWeight: 800, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div>
                    <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>{rec}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
