import { useState } from "react";
import { vendorPartners } from "../api/client";
import { useCompany } from "../context/CompanyContext";
import { motion } from "framer-motion";

export default function VendorPartners() {
  const { company } = useCompany();
  const [tenderId, setTenderId] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!tenderId) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await vendorPartners(tenderId, company || {});
      setResult(res.data);
    } catch (e) {
      console.error(e);
      setResult({ error: "Failed to find partners" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Vendor Partnerships (JVs)</h1>
        <p className="section-sub">Find strategic partners and subcontractors to fill your capability gaps and win larger tenders</p>
      </div>

      <div className="card glow" style={{ marginBottom: 32, maxWidth: 600 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Find Partners for a Tender</h3>
        <div style={{ display: "flex", gap: 12 }}>
          <input
            className="form-input"
            style={{ flex: 1 }}
            placeholder="Enter Tender ID (e.g. GEM/2026/B/4521001)"
            value={tenderId}
            onChange={(e) => setTenderId(e.target.value)}
          />
          <button className="btn btn-primary" onClick={handleAnalyze} disabled={loading || !tenderId}>
            {loading ? "Searching..." : "Find Matches"}
          </button>
        </div>
      </div>

      {loading && (
        <div className="loading-center">
          <div className="spinner" />
          <span>AI is analyzing your capability gaps and searching the vendor database...</span>
        </div>
      )}

      {result && !result.error && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          
          <div className="card" style={{ background: "rgba(245, 158, 11, 0.05)", borderColor: "rgba(245, 158, 11, 0.2)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <span style={{ fontSize: 24 }}>⚠️</span>
              <h3 style={{ fontWeight: 700, margin: 0, color: "#d97706" }}>Identified Capability Gaps</h3>
            </div>
            <p style={{ color: "var(--text-secondary)", lineHeight: 1.6, margin: 0 }}>{result.gap_analysis}</p>
          </div>

          {result.consortium_strategy && (
            <div className="card" style={{ background: "linear-gradient(145deg, rgba(16, 185, 129, 0.05) 0%, rgba(52, 211, 153, 0.1) 100%)", border: "1px solid rgba(16, 185, 129, 0.2)" }}>
              <h3 style={{ fontWeight: 700, margin: 0, color: "#10b981", marginBottom: 12 }}>🤝 Consortium Strategy</h3>
              <p style={{ color: "var(--text-secondary)", lineHeight: 1.6, margin: 0 }}>{result.consortium_strategy}</p>
            </div>
          )}

          <h3 style={{ fontWeight: 800, fontSize: 18, marginTop: 12, marginBottom: 0 }}>Recommended Partner Types</h3>
          
          <div className="grid-3">
            {(result.recommended_partners || []).map((partner, i) => (
              <div key={i} className="card" style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                  <div style={{ width: 48, height: 48, background: "var(--gradient-primary)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, boxShadow: "0 4px 12px rgba(99,102,241,0.3)" }}>
                    🤝
                  </div>
                  <span className="badge badge-primary">Match {95 - i * 5}%</span>
                </div>
                <h4 style={{ fontWeight: 800, fontSize: 16, marginBottom: 8, color: "var(--text-primary)" }}>{partner.partner_type}</h4>
                <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 16, flex: 1 }}>{partner.reason}</p>
                
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8 }}>Required Skills to Source</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {(partner.required_skills || []).map((skill, j) => (
                      <span key={j} style={{ padding: "4px 10px", background: "var(--bg-glass)", border: "1px solid var(--border)", borderRadius: 100, fontSize: 11, color: "var(--text-secondary)" }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {(partner.profit_share_estimate || partner.risk_mitigated) && (
                  <div style={{ padding: 12, background: "rgba(255,255,255,0.02)", borderRadius: 8, marginBottom: 16, border: "1px solid var(--border)" }}>
                    {partner.profit_share_estimate && (
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 12 }}>
                        <span style={{ color: "var(--text-muted)" }}>Est. Profit Share</span>
                        <span style={{ color: "#10b981", fontWeight: 700 }}>{partner.profit_share_estimate}</span>
                      </div>
                    )}
                    {partner.risk_mitigated && (
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                        <span style={{ color: "var(--text-muted)" }}>Risk Mitigated</span>
                        <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>{partner.risk_mitigated}</span>
                      </div>
                    )}
                  </div>
                )}

                <button className="btn btn-primary" style={{ width: "100%", marginTop: "auto", background: "var(--bg-card)", color: "var(--text-primary)", border: "1px solid var(--border-accent)" }}>
                  Find Vendors
                </button>
              </div>
            ))}
            
            {(!result.recommended_partners || result.recommended_partners.length === 0) && (
              <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: 40, color: "var(--text-muted)", background: "var(--bg-glass)", borderRadius: 12 }}>
                No specific partnerships recommended. You may be fully capable of executing this tender independently!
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
