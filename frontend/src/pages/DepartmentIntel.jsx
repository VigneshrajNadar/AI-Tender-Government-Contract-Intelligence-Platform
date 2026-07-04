import { useState, useEffect } from "react";
import { departmentIntel } from "../api/client";
import { motion } from "framer-motion";

export default function DepartmentIntel() {
  const [departments, setDepartments] = useState([]);
  const [insight, setInsight] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await departmentIntel();
      setDepartments(res.data.departments || []);
      setInsight(res.data.insight || "");
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getCompColor = (level) => {
    if (level === "High") return "#f43f5e";
    if (level === "Medium") return "#f59e0b";
    return "#10b981";
  };

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Department Intelligence</h1>
        <p className="section-sub">Macro-level analytics on government departments, total budgets, and competition levels</p>
      </div>

      {loading ? (
        <div className="loading-center">
          <div className="spinner" />
          <span>Analyzing government department spending...</span>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div className="grid-3" style={{ marginBottom: 16 }}>
            <div className="card glow">
              <div style={{ fontSize: 13, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: 8 }}>Departments Tracked</div>
              <div style={{ fontSize: 36, fontWeight: 900, color: "var(--text-primary)" }}>{departments.length}</div>
            </div>
            <div className="card glow">
              <div style={{ fontSize: 13, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: 8 }}>Total Spending Identified</div>
              <div style={{ fontSize: 36, fontWeight: 900, color: "#10b981" }}>₹{departments.reduce((sum, d) => sum + d.total_budget, 0).toLocaleString()} Cr</div>
            </div>
            <div className="card glow">
              <div style={{ fontSize: 13, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: 8 }}>Avg. Active Tenders/Dept</div>
              <div style={{ fontSize: 36, fontWeight: 900, color: "var(--accent-primary)" }}>{Math.round(departments.reduce((sum, d) => sum + d.active_tenders, 0) / (departments.length || 1))}</div>
            </div>
          </div>

          {insight && insight.executive_summary && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
              <div className="card glow" style={{ gridColumn: "1 / -1", borderLeft: "4px solid var(--accent-primary)" }}>
                <h3 style={{ fontSize: 16, marginBottom: 8, display: "flex", alignItems: "center", gap: 8, color: "var(--accent-primary)" }}>
                  Strategic Department Insight
                </h3>
                <p style={{ color: "var(--text-main)", lineHeight: 1.6, margin: 0 }}>{insight.executive_summary}</p>
                {insight.key_procurement_focus && (
                  <div style={{ marginTop: 12, padding: 12, background: "var(--bg-glass)", borderRadius: 8 }}>
                    <span style={{ fontWeight: 700, color: "var(--text-secondary)" }}>Key Procurement Focus:</span> {insight.key_procurement_focus}
                  </div>
                )}
              </div>
              
              <div className="card" style={{ background: "rgba(16, 185, 129, 0.05)", border: "1px solid rgba(16, 185, 129, 0.2)" }}>
                <h4 style={{ color: "#10b981", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
                  Spending Patterns
                </h4>
                <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13, color: "var(--text-secondary)" }}>
                  {insight.spending_patterns?.map((pattern, idx) => (
                    <li key={idx} style={{ marginBottom: 6 }}>{pattern}</li>
                  ))}
                </ul>
              </div>

              <div className="card" style={{ background: "rgba(244, 63, 94, 0.05)", border: "1px solid rgba(244, 63, 94, 0.2)" }}>
                <h4 style={{ color: "#f43f5e", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
                  Compliance Red Flags
                </h4>
                <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13, color: "var(--text-secondary)" }}>
                  {insight.compliance_red_flags?.map((flag, idx) => (
                    <li key={idx} style={{ marginBottom: 6 }}>{flag}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <table className="tender-table">
              <thead>
                <tr>
                  <th style={{ width: "40%" }}>Department / Ministry</th>
                  <th style={{ textAlign: "right" }}>Active Tenders</th>
                  <th style={{ textAlign: "right" }}>Total Budget (Cr)</th>
                  <th style={{ textAlign: "right" }}>Competition</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((dept, i) => (
                  <tr key={i} style={{ transition: "background 0.2s" }} className="hover:bg-[rgba(99,102,241,0.02)]">
                    <td style={{ fontWeight: 600, color: "var(--text-primary)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 32, height: 32, borderRadius: 8, background: "var(--bg-glass)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--border)" }}>
                          🏛️
                        </div>
                        {dept.department}
                      </div>
                    </td>
                    <td style={{ textAlign: "right", fontWeight: 600 }}>{dept.active_tenders}</td>
                    <td style={{ textAlign: "right", fontWeight: 800, color: "#10b981" }}>₹{dept.total_budget.toLocaleString()}</td>
                    <td style={{ textAlign: "right" }}>
                      <span className={`badge`} style={{ background: `${getCompColor(dept.competition_level)}15`, color: getCompColor(dept.competition_level), borderColor: `${getCompColor(dept.competition_level)}30` }}>
                        {dept.competition_level}
                      </span>
                    </td>
                  </tr>
                ))}
                {departments.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No department data available.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
