import { useState } from "react";
import { checkEligibility } from "../api/client";
import { useLocation, useNavigate } from "react-router-dom";
import { useCompany } from "../context/CompanyContext";
import ReactMarkdown from "react-markdown";

export default function EligibilityChecker() {
  const location = useLocation();
  const navigate = useNavigate();
  const { hasProfile, getAIProfile } = useCompany();
  const [tenderId, setTenderId] = useState(location.state?.tenderId || "");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCheck = async () => {
    if (!hasProfile) return;
    setLoading(true);
    checkEligibility(tenderId, getAIProfile())
      .then((r) => setResult(r.data))
      .finally(() => setLoading(false));
  };

  const scoreColor = result ? (result.eligibility_score>= 80 ? "#10b981" : result.eligibility_score>= 60 ? "#f59e0b" : "#f43f5e") : "#6366f1";

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Eligibility Checker</h1>
        <p className="section-sub">AI-powered eligibility analysis — Rule Engine + LLM checks your company against tender requirements</p>
      </div>

      <div className="grid-2" style={{ alignItems: "flex-start" }}>
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 15 }}>Input Details</h3>

          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Tender ID</label>
            <input className="form-input" placeholder="e.g. GEM/2026/B/4521001" value={tenderId} onChange={(e) => setTenderId(e.target.value)} />
          </div>

          <div style={{ background: "var(--blue-soft)", border: "1px solid var(--border-accent)", borderRadius: "var(--radius-md)", padding: 16, marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--accent-primary)" }}>Digital Profile Loaded</div>
              {hasProfile && <span style={{ fontSize: 16 }}></span>}
            </div>
            {hasProfile ? (
              <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>Your company profile will be automatically used to check eligibility against this tender's requirements.
              </p>
            ) : (
              <div>
                <p style={{ fontSize: 13, color: "#f59e0b", lineHeight: 1.5, marginBottom: 12 }}>You need to setup your Company Profile first.
                </p>
                <button className="btn btn-secondary btn-sm" onClick={() => navigate("/company")}>Setup Profile Now</button>
              </div>
            )}
          </div>

          <button className="btn btn-primary" onClick={handleCheck} disabled={loading || !tenderId || !hasProfile} style={{ width: "100%" }}>
            {loading ? "Checking eligibility..." : "Check Eligibility Automatically"}
          </button>
        </div>

        {/* Results */}
        <div>
          {loading && <div className="loading-center"><div className="spinner" /><span>AI analyzing eligibility...</span></div>}

          {result && !loading && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {/* Score */}
              <div className="card" style={{ textAlign: "center", background: "var(--gradient-hero)" }}>
                <div style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 8 }}>Eligibility Score</div>
                <div style={{ fontSize: 72, fontWeight: 900, color: scoreColor, lineHeight: 1 }}>{result.eligibility_score}%</div>
                <div style={{ marginTop: 12 }}>
                  <span style={{ padding: "6px 20px", borderRadius: 20, fontSize: 14, fontWeight: 700, background: `${scoreColor}20`, color: scoreColor, border: `1px solid ${scoreColor}40` }}>
                    {result.verdict}
                  </span>
                </div>
                <div className="progress-bar-wrap" style={{ marginTop: 16 }}>
                  <div className="progress-bar" style={{ width: `${result.eligibility_score}%`, background: scoreColor }} />
                </div>
              </div>

              {/* Executive Summary */}
              {result.executive_summary && (
                <div className="card" style={{ background: "rgba(99,102,241,0.05)", borderColor: "rgba(99,102,241,0.2)" }}>
                  <h4 style={{ fontWeight: 700, marginBottom: 12, fontSize: 14, color: "#818cf8" }}>Executive Summary</h4>
                  <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>{result.executive_summary}</p>
                </div>
              )}

              {/* Gap Analysis Matrix */}
              {result.gap_analysis_matrix && result.gap_analysis_matrix.length > 0 && (
                <div className="card">
                  <h4 style={{ fontWeight: 800, fontSize: 15, marginBottom: 16 }}>Detailed Gap Analysis</h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {result.gap_analysis_matrix.map((row, i) => (
                      <div key={i} style={{ padding: 12, borderRadius: 8, border: "1px solid var(--border)", background: row.status === "Met" ? "rgba(16,185,129,0.05)" : "rgba(244,63,94,0.05)" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                          <span style={{ fontWeight: 700, fontSize: 13 }}>{row.category}: {row.requirement}</span>
                          <span className={`badge ${row.status === "Met" ? "badge-success" : "badge-error"}`}>{row.status}</span>
                        </div>
                        {row.gap && row.gap !== "None" && (
                          <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 4 }}><strong>Gap:</strong> {row.gap}</div>
                        )}
                        {row.resolution && (
                          <div style={{ fontSize: 13, color: "#f59e0b" }}><strong>Resolution:</strong> {row.resolution}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid-2">
                {/* Compliance Risks */}
                {result.compliance_risks && result.compliance_risks.length > 0 && (
                  <div className="card" style={{ background: "rgba(244,63,94,0.05)", borderColor: "rgba(244,63,94,0.2)" }}>
                    <h4 style={{ fontWeight: 700, marginBottom: 12, fontSize: 14, color: "#f43f5e" }}>Compliance Risks</h4>
                    <ul style={{ paddingLeft: 20, fontSize: 13, color: "var(--text-secondary)" }}>
                      {result.compliance_risks.map((risk, i) => <li key={i}>{risk}</li>)}
                    </ul>
                  </div>
                )}

                {/* Next Steps */}
                {result.next_steps && result.next_steps.length > 0 && (
                  <div className="card" style={{ background: "rgba(16,185,129,0.05)", borderColor: "rgba(16,185,129,0.2)" }}>
                    <h4 style={{ fontWeight: 700, marginBottom: 12, fontSize: 14, color: "#10b981" }}>Actionable Next Steps</h4>
                    <ul style={{ paddingLeft: 20, fontSize: 13, color: "var(--text-secondary)" }}>
                      {result.next_steps.map((step, i) => <li key={i}>{step}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {!result && !loading && (
            <div className="card" style={{ background: "var(--blue-soft)", borderColor: "var(--blue-primary)" }}>
              <h4 style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>What gets checked</h4>
              <ul style={{ fontSize: 13, color: "var(--text-secondary)", paddingLeft: 16, lineHeight: 1.9 }}>
                <li>Mandatory certifications (GST, PAN, ISO, etc.)</li>
                <li>Minimum years of experience requirement</li>
                <li>Financial turnover eligibility</li>
                <li>Technical qualification criteria</li>
                <li>Sector-specific certifications</li>
                <li>Past project references requirement</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
