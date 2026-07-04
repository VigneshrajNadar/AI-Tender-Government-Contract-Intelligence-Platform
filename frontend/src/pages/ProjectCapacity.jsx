import { useState } from "react";
import { checkProjectCapacity } from "../api/client";
import { useCompany } from "../context/CompanyContext";
import { motion } from "framer-motion";

export default function ProjectCapacity() {
  const { company } = useCompany();
  const [tenderId, setTenderId] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!company) return alert("Please set up your Company Profile first.");
    setLoading(true);
    try {
      const res = await checkProjectCapacity(tenderId, company);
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
        <h1 className="section-title">Project Capacity Analyzer</h1>
        <p className="section-sub">Determine if your company has the resources and financial bandwidth to deliver this project</p>
      </div>

      <div className="grid-2" style={{ gap: 24, alignItems: "start" }}>
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Check Capacity</h3>
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Tender ID</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. GEM/2026/B/12345"
              value={tenderId} 
              onChange={e => setTenderId(e.target.value)} 
            />
          </div>
          <button className="btn btn-primary" onClick={handleAnalyze} disabled={loading || !tenderId}>
            {loading ? "Analyzing..." : "Run Capacity Check"}
          </button>
        </div>

        {result && (
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card">
              <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Feasibility Report</h3>
              
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
                <div style={{ padding: 12, borderRadius: 8, background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)" }}>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4 }}>Delivery Feasibility</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: result.delivery_feasibility > 75 ? "#10b981" : "#f59e0b" }}>
                    {result.delivery_feasibility}%
                  </div>
                </div>
                <div style={{ padding: 12, borderRadius: 8, background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)" }}>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4 }}>Workload Utilization</div>
                  <div style={{ fontSize: 24, fontWeight: 800 }}>{result.workload_utilization}%</div>
                </div>
              </div>

              {result.executive_summary && (
                <div style={{ padding: 16, borderRadius: 8, background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.2)", marginBottom: 20 }}>
                  <p style={{ fontSize: 14, color: "var(--text-primary)", lineHeight: 1.5 }}>{result.executive_summary}</p>
                </div>
              )}

              <div style={{ marginBottom: 16 }}>
                <h4 style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 8 }}>High-Level Resources</h4>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 14 }}>
                  <span>Employee Availability</span>
                  <span style={{ fontWeight: 600 }}>{result.employee_availability}%</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 14 }}>
                  <span>Financial Capacity</span>
                  <span style={{ fontWeight: 600, color: "#10b981" }}>{result.financial_capacity}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 14 }}>
                  <span>Equipment</span>
                  <span style={{ fontWeight: 600, color: "#f59e0b" }}>{result.equipment_availability}</span>
                </div>
              </div>
            </motion.div>

            {result.resource_breakdown && result.resource_breakdown.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card">
                <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Deep Resource Breakdown</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {result.resource_breakdown.map((res, i) => (
                    <div key={i} style={{ padding: 16, background: "var(--bg-glass)", borderRadius: 8, border: "1px solid var(--border)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                        <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>{res.resource}</span>
                        <span className={`badge badge-${res.status?.toLowerCase() === "critical" ? "error" : "warning"}`}>{res.status}</span>
                      </div>
                      <p style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: 8 }}>{res.description}</p>
                      <div style={{ fontSize: 13, color: "#10b981", background: "rgba(16,185,129,0.1)", padding: "8px 12px", borderRadius: 4 }}>
                        <strong>Action Required: </strong>{res.action}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {result.financial_runway_analysis && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ borderTop: "3px solid #f59e0b" }}>
                <h3 style={{ fontWeight: 700, marginBottom: 12, color: "#f59e0b" }}>Financial Runway Analysis</h3>
                <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>{result.financial_runway_analysis}</p>
              </motion.div>
            )}

            {result.bottlenecks && result.bottlenecks.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ padding: 16, borderRadius: 8, background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.2)" }}>
                <h4 style={{ fontSize: 14, color: "#f43f5e", fontWeight: 700, marginBottom: 8 }}>🚨 Identified Bottlenecks</h4>
                <ul style={{ paddingLeft: 20, fontSize: 14, color: "var(--text-secondary)", margin: 0, gap: 4, display: "flex", flexDirection: "column" }}>
                  {result.bottlenecks.map((b, i) => <li key={i}>{b}</li>)}
                </ul>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
