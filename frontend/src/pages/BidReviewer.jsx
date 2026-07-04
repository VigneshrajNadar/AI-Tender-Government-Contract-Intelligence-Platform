import { useState } from "react";
import { bidReview } from "../api/client";
import { useCompany } from "../context/CompanyContext";
import { motion } from "framer-motion";

export default function BidReviewer() {
  const { company } = useCompany();
  const [tenderId, setTenderId] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!tenderId) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await bidReview(tenderId, company || {});
      setResult(res.data);
    } catch (e) {
      console.error(e);
      setResult({ error: "Failed to review bid" });
    } finally {
      setLoading(false);
    }
  };

  const getVerdictColor = (verdict) => {
    if (verdict?.includes("Ready")) return "#10b981";
    if (verdict?.includes("Needs")) return "#f59e0b";
    return "#f43f5e";
  };

  return (
    <motion.div className="page-content" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <div className="section-header">
        <h1 className="section-title">AI Bid Review Agent</h1>
        <p className="section-sub">Final gateway check before submission to catch missing documents and compliance issues</p>
      </div>

      <div className="card glow" style={{ marginBottom: 32, maxWidth: 600 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Review Bid Package</h3>
        <div style={{ display: "flex", gap: 12 }}>
          <input
            className="form-input"
            style={{ flex: 1 }}
            placeholder="Enter Tender ID (e.g. GEM/2026/B/4521001)"
            value={tenderId}
            onChange={(e) => setTenderId(e.target.value)}
          />
          <button className="btn btn-primary" onClick={handleAnalyze} disabled={loading || !tenderId}>
            {loading ? "Reviewing..." : "Run AI Review"}
          </button>
        </div>
      </div>

      {loading && (
        <div className="loading-center">
          <div className="spinner" />
          <span>AI is auditing your profile against tender requirements...</span>
        </div>
      )}

      {result && !result.error && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          
          <div className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--bg-glass)", borderColor: "var(--border-accent)" }}>
            <div>
              <div style={{ fontSize: 13, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700, letterSpacing: 1, marginBottom: 8 }}>Final Verdict</div>
              <div style={{ fontSize: 28, fontWeight: 900, color: getVerdictColor(result.verdict) }}>{result.verdict}</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 42, fontWeight: 900, color: "var(--text-primary)", lineHeight: 1 }}>{result.readiness_score}</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Readiness Score</div>
            </div>
          </div>

          <div className="grid-2">
            <div className="card" style={{ background: "rgba(244,63,94,0.05)", borderColor: "rgba(244,63,94,0.2)" }}>
              <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16, color: "#fb7185", display: "flex", alignItems: "center", gap: 8 }}>
                <span>📄</span> Missing Documents
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {(result.missing_documents || []).map((doc, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: "rgba(255,255,255,0.03)", borderRadius: 6, border: "1px solid var(--border)" }}>
                    <span style={{ fontSize: 14, color: "var(--text-secondary)" }}>{doc.document || doc}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 6px", borderRadius: 4, background: doc.severity === "Critical" ? "rgba(244,63,94,0.15)" : "rgba(245,158,11,0.15)", color: doc.severity === "Critical" ? "#fb7185" : "#fbbf24" }}>
                      {doc.severity || "Required"}
                    </span>
                  </div>
                ))}
                {(!result.missing_documents || result.missing_documents.length === 0) && (
                  <div style={{ color: "#10b981", fontSize: 14 }}>✅ All required documents present</div>
                )}
              </div>
            </div>

            <div className="card" style={{ background: "rgba(245,158,11,0.05)", borderColor: "rgba(245,158,11,0.2)" }}>
              <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16, color: "#fbbf24", display: "flex", alignItems: "center", gap: 8 }}>
                <span>⚠️</span> Critical Red Flags
              </h3>
              <ul style={{ margin: 0, paddingLeft: 20, color: "var(--text-secondary)", fontSize: 14, display: "flex", flexDirection: "column", gap: 10 }}>
                {(result.critical_red_flags || result.compliance_warnings || []).map((warn, i) => (
                  <li key={i}>{warn}</li>
                ))}
                {(!result.critical_red_flags || result.critical_red_flags.length === 0) && (
                  <li style={{ listStyle: "none", color: "#10b981", marginLeft: -20 }}>✅ No critical issues detected</li>
                )}
              </ul>
            </div>
          </div>
          
          <div className="card glow">
            <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Compliance Checklist</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {(result.compliance_checklist || []).map((item, i) => (
                <div key={i} style={{ display: "flex", gap: 12, padding: "12px", background: "var(--bg-panel)", borderRadius: 8, border: "1px solid var(--border)" }}>
                  <div style={{ fontSize: 20 }}>
                    {item.status?.toLowerCase().includes("pass") ? "✅" : item.status?.toLowerCase().includes("warn") ? "⚠️" : "❌"}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontWeight: 700, fontSize: 14 }}>{item.criterion}</span>
                      <span style={{ fontSize: 11, textTransform: "uppercase", fontWeight: 800, color: item.status?.toLowerCase().includes("pass") ? "#10b981" : item.status?.toLowerCase().includes("warn") ? "#f59e0b" : "#f43f5e" }}>
                        {item.status}
                      </span>
                    </div>
                    <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{item.feedback}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, color: "var(--text-muted)" }}>Financial Consistency</h3>
              <div style={{ fontSize: 14, fontWeight: 700, color: result.financial_consistency?.status?.toLowerCase().includes("pass") ? "#10b981" : "#f43f5e", marginBottom: 4 }}>
                {result.financial_consistency?.status || result.financial_consistency}
              </div>
              <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{result.financial_consistency?.notes}</div>
            </div>
            <div className="card">
              <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, color: "var(--text-muted)" }}>Technical Alignment</h3>
              <div style={{ fontSize: 14, fontWeight: 700, color: result.technical_alignment?.status?.toLowerCase().includes("pass") ? "#10b981" : "#f43f5e", marginBottom: 4 }}>
                {result.technical_alignment?.status || "N/A"}
              </div>
              <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{result.technical_alignment?.notes}</div>
            </div>
          </div>

        </motion.div>
      )}

      {result?.error && (
        <div className="card" style={{ color: "#f43f5e", background: "rgba(244,63,94,0.1)", borderColor: "rgba(244,63,94,0.2)" }}>
          {result.error}
        </div>
      )}
    </motion.div>
  );
}
