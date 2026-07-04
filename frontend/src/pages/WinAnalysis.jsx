import { useState, useEffect } from "react";
import { analyzeWinHistory } from "../api/client";
import { useCompany } from "../context/CompanyContext";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function WinAnalysis() {
  const { company } = useCompany();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (company) {
      analyzeWinHistory(company)
        .then(res => setResult(res.data))
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [company]);

  const mockChartData = [
    { name: "IT Services", wins: 15, losses: 5 },
    { name: "Hardware", wins: 2, losses: 10 },
    { name: "Consulting", wins: 8, losses: 4 },
  ];

  if (!company) {
    return (
      <div className="page-content">
        <div className="alert alert-warning">Please set up your Company Profile to view Win Analysis.</div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Previous Win Analysis</h1>
        <p className="section-sub">Study historical performance and identify your most profitable categories</p>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 40 }}><span className="spinner" /></div>
      ) : result ? (
        <>
          <div className="grid-2" style={{ gap: 24, alignItems: "start" }}>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Performance Metrics</h3>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ padding: 16, borderRadius: 12, background: "rgba(16,185,129,0.05)", border: "1px solid rgba(16,185,129,0.2)" }}>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>Historical Win Rate</div>
                <div style={{ fontSize: 32, fontWeight: 800, color: "#10b981" }}>{result.win_rate}%</div>
              </div>
              
              <div style={{ padding: 16, borderRadius: 12, background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.2)" }}>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>Avg Profit Margin</div>
                <div style={{ fontSize: 32, fontWeight: 800, color: "#6366f1" }}>{result.avg_margin}%</div>
              </div>
            </div>

            <div style={{ marginTop: 24 }}>
              <div style={{ padding: 12, borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-muted)" }}>Best Category</span>
                <span style={{ fontWeight: 600, color: "#10b981" }}>{result.best_category}</span>
              </div>
              <div style={{ padding: 12, borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-muted)" }}>Worst Category</span>
                <span style={{ fontWeight: 600, color: "#f43f5e" }}>{result.worst_category}</span>
              </div>
              <div style={{ padding: 12, display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-muted)" }}>Avg Competitors/Bid</span>
                <span style={{ fontWeight: 600 }}>{result.avg_competition} bidders</span>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Win/Loss by Category</h3>
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mockChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 12 }} />
                  <YAxis tick={{ fill: "var(--text-muted)", fontSize: 12 }} />
                  <Tooltip 
                    contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8 }}
                    itemStyle={{ fontSize: 13 }}
                  />
                  <Bar dataKey="wins" fill="#10b981" radius={[4, 4, 0, 0]} name="Wins" />
                  <Bar dataKey="losses" fill="#f43f5e" radius={[4, 4, 0, 0]} name="Losses" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* --- NEW DEEP ANALYTICS SECTION --- */}
        {result.executive_summary && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: 24 }}>
            <div className="card" style={{ marginBottom: 24, background: "linear-gradient(145deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.05) 100%)", border: "1px solid rgba(99, 102, 241, 0.2)" }}>
              <h3 style={{ fontWeight: 700, marginBottom: 12, color: "var(--primary-color)" }}>AI Executive Summary</h3>
              <p style={{ fontSize: 15, color: "var(--text-secondary)", lineHeight: 1.6 }}>{result.executive_summary}</p>
            </div>

            {result.swot_analysis && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 24 }}>
                <div className="card" style={{ borderTop: "3px solid #10b981" }}>
                  <h4 style={{ color: "#10b981", fontWeight: 700, marginBottom: 12 }}>💪 Strengths</h4>
                  <ul style={{ paddingLeft: 20, fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                    {result.swot_analysis.strengths?.map((s, i) => <li key={i} style={{ marginBottom: 4 }}>{s}</li>)}
                  </ul>
                </div>
                <div className="card" style={{ borderTop: "3px solid #f43f5e" }}>
                  <h4 style={{ color: "#f43f5e", fontWeight: 700, marginBottom: 12 }}>⚠️ Weaknesses</h4>
                  <ul style={{ paddingLeft: 20, fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                    {result.swot_analysis.weaknesses?.map((s, i) => <li key={i} style={{ marginBottom: 4 }}>{s}</li>)}
                  </ul>
                </div>
                <div className="card" style={{ borderTop: "3px solid #6366f1" }}>
                  <h4 style={{ color: "#6366f1", fontWeight: 700, marginBottom: 12 }}>🌟 Opportunities</h4>
                  <ul style={{ paddingLeft: 20, fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                    {result.swot_analysis.opportunities?.map((s, i) => <li key={i} style={{ marginBottom: 4 }}>{s}</li>)}
                  </ul>
                </div>
                <div className="card" style={{ borderTop: "3px solid #f59e0b" }}>
                  <h4 style={{ color: "#f59e0b", fontWeight: 700, marginBottom: 12 }}>🛡️ Threats</h4>
                  <ul style={{ paddingLeft: 20, fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                    {result.swot_analysis.threats?.map((s, i) => <li key={i} style={{ marginBottom: 4 }}>{s}</li>)}
                  </ul>
                </div>
              </div>
            )}

            {result.strategic_recommendations && result.strategic_recommendations.length > 0 && (
              <div className="card">
                <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Strategic Recommendations</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {result.strategic_recommendations.map((rec, i) => (
                    <div key={i} style={{ padding: 16, background: "var(--bg-glass)", borderRadius: 8, border: "1px solid var(--border)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                        <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>{rec.title}</span>
                        <span className={`badge badge-${rec.impact?.toLowerCase() || "medium"}`}>{rec.impact} Impact</span>
                      </div>
                      <p style={{ fontSize: 14, color: "var(--text-secondary)", margin: 0 }}>{rec.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
        </>
      ) : null}
    </div>
  );
}
