import { useState, useEffect } from "react";
import { getCompetitorIntel } from "../api/client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, RadarChart, PolarGrid, PolarAngleAxis, Radar } from "recharts";

const CATEGORIES = ["All", "IT", "Construction", "Healthcare", "Manufacturing", "Education", "Electronics"];

export default function CompetitorIntel() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");

  useEffect(() => {
    setLoading(true);
    getCompetitorIntel({ category: category !== "All" ? category : undefined })
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, [category]);

  const COLORS = ["#6366f1","#10b981","#f59e0b","#06b6d4","#f43f5e","#8b5cf6","#f97316","#22d3ee","#34d399","#818cf8"];

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Competitor Intelligence</h1>
        <p className="section-sub">Analyze historical bid data to understand your competitive landscape</p>
      </div>

      {/* Category Filter */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
        {CATEGORIES.map((cat) => (
          <button key={cat}
            className={`badge ${category === cat ? "badge-it" : ""}`}
            style={{ cursor: "pointer", padding: "6px 16px", fontSize: 12.5, background: category === cat ? undefined : "rgba(255,255,255,0.05)", border: "1px solid var(--border)" }}
            onClick={() => setCategory(cat)}>{cat}</button>
        ))}
      </div>

      {loading && <div className="loading-center"><div className="spinner" /><span>Loading intelligence...</span></div>}

      {data && !loading && (
        <>
          {/* Top 3 Competitors Podium */}
          <div className="grid-3" style={{ marginBottom: 28 }}>
            {data.top_competitors.slice(0, 3).map((comp, idx) => (
              <div key={comp.company} className="card" style={{
                borderColor: ["#f59e0b","#94a3b8","#f97316"][idx] + "60",
                background: `linear-gradient(135deg, ${{ 0:"rgba(245,158,11", 1:"rgba(148,163,184", 2:"rgba(249,115,22" }[idx]},0.05), var(--bg-card))`
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div style={{ fontSize: 28 }}>{["","",""][idx]}</div>
                  <div style={{ fontWeight: 800, fontSize: 22, color: COLORS[idx] }}>{comp.win_rate}%</div>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{comp.company}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 12 }}>Win Rate Leader #{idx + 1}</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {[
                    ["Total Bids", comp.total_bids],
                    ["Wins", comp.total_wins],
                    ["Avg Bid", `₹${comp.avg_bid_crore}Cr`],
                    ["Max Bid", `₹${comp.max_bid}Cr`],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase" }}>{label}</div>
                      <div style={{ fontSize: 14, fontWeight: 700 }}>{value}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* AI SWOT Analysis */}
          {data.llm_insight && data.llm_insight.swot_analysis && (
            <div className="card glow" style={{ marginBottom: 28, borderLeft: "4px solid var(--accent-primary)" }}>
              <h3 style={{ fontWeight: 800, marginBottom: 12, fontSize: 16, color: "var(--accent-primary)" }}>AI Competitor SWOT Analysis</h3>
              <p style={{ color: "var(--text-main)", marginBottom: 16 }}>{data.llm_insight.executive_summary}</p>
              
              <div className="grid-2" style={{ gap: 16 }}>
                <div style={{ background: "rgba(16, 185, 129, 0.05)", padding: 16, borderRadius: 8, border: "1px solid rgba(16, 185, 129, 0.2)" }}>
                  <h4 style={{ color: "#10b981", marginBottom: 12 }}>Strengths</h4>
                  <ul style={{ paddingLeft: 20, margin: 0, fontSize: 13, color: "var(--text-secondary)" }}>
                    {data.llm_insight.swot_analysis.strengths?.map((s, i) => <li key={i} style={{ marginBottom: 4 }}>{s}</li>)}
                  </ul>
                </div>
                <div style={{ background: "rgba(244, 63, 94, 0.05)", padding: 16, borderRadius: 8, border: "1px solid rgba(244, 63, 94, 0.2)" }}>
                  <h4 style={{ color: "#f43f5e", marginBottom: 12 }}>Weaknesses</h4>
                  <ul style={{ paddingLeft: 20, margin: 0, fontSize: 13, color: "var(--text-secondary)" }}>
                    {data.llm_insight.swot_analysis.weaknesses?.map((w, i) => <li key={i} style={{ marginBottom: 4 }}>{w}</li>)}
                  </ul>
                </div>
                <div style={{ background: "rgba(59, 130, 246, 0.05)", padding: 16, borderRadius: 8, border: "1px solid rgba(59, 130, 246, 0.2)" }}>
                  <h4 style={{ color: "#3b82f6", marginBottom: 12 }}>Opportunities</h4>
                  <ul style={{ paddingLeft: 20, margin: 0, fontSize: 13, color: "var(--text-secondary)" }}>
                    {data.llm_insight.swot_analysis.opportunities?.map((o, i) => <li key={i} style={{ marginBottom: 4 }}>{o}</li>)}
                  </ul>
                </div>
                <div style={{ background: "rgba(245, 158, 11, 0.05)", padding: 16, borderRadius: 8, border: "1px solid rgba(245, 158, 11, 0.2)" }}>
                  <h4 style={{ color: "#f59e0b", marginBottom: 12 }}>Threats</h4>
                  <ul style={{ paddingLeft: 20, margin: 0, fontSize: 13, color: "var(--text-secondary)" }}>
                    {data.llm_insight.swot_analysis.threats?.map((t, i) => <li key={i} style={{ marginBottom: 4 }}>{t}</li>)}
                  </ul>
                </div>
              </div>
              
              {(data.llm_insight.dominant_players?.length > 0 || data.llm_insight.pricing_trends) && (
                <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--border)", display: "flex", gap: 24, fontSize: 13 }}>
                  {data.llm_insight.dominant_players?.length > 0 && (
                    <div><strong style={{ color: "var(--text-primary)" }}>Dominant Players:</strong> {data.llm_insight.dominant_players.join(", ")}</div>
                  )}
                  {data.llm_insight.pricing_trends && (
                    <div><strong style={{ color: "var(--text-primary)" }}>Pricing Trends:</strong> {data.llm_insight.pricing_trends}</div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Charts */}
          <div className="grid-2" style={{ marginBottom: 28 }}>
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 15 }}>Top Competitors by Win Rate</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={data.top_competitors.slice(0, 8)} layout="vertical" margin={{ left: 100, right: 20 }}>
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 11 }} tickFormatter={v => `${v}%`} axisLine={false} />
                  <YAxis type="category" dataKey="company" tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} width={100} />
                  <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} formatter={v => [`${v}%`, "Win Rate"]} />
                  <Bar dataKey="win_rate" radius={[0,4,4,0]}>
                    {data.top_competitors.slice(0, 8).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 15 }}>Average Bid by Category</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={data.category_breakdown} margin={{ top: 0, right: 20, bottom: 20, left: -10 }}>
                  <XAxis dataKey="category" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" />
                  <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="avg_contract_value" radius={[4,4,0,0]} name="Avg Value (Cr)">
                    {data.category_breakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Full Table */}
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 15 }}>All Competitors ({data.total_analyzed} bids analyzed)</h3>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    {["Rank", "Company", "Total Bids", "Wins", "Win Rate", "Avg Bid (₹Cr)", "Max Bid (₹Cr)"].map(h => (
                      <th key={h} style={{ padding: "10px 12px", textAlign: "left", fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.8, borderBottom: "1px solid var(--border)" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.top_competitors.map((comp, i) => (
                    <tr key={comp.company} style={{ borderBottom: "1px solid var(--border)" }}>
                      <td style={{ padding: "10px 12px", fontSize: 13 }}>{["","",""][i] || `#${i+1}`}</td>
                      <td style={{ padding: "10px 12px", fontSize: 13, fontWeight: 600 }}>{comp.company}</td>
                      <td style={{ padding: "10px 12px", fontSize: 13 }}>{comp.total_bids}</td>
                      <td style={{ padding: "10px 12px", fontSize: 13 }}>{comp.total_wins}</td>
                      <td style={{ padding: "10px 12px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div className="progress-bar-wrap" style={{ width: 60 }}>
                            <div className="progress-bar" style={{ width: `${comp.win_rate}%`, background: COLORS[i % COLORS.length] }} />
                          </div>
                          <span style={{ fontSize: 13, fontWeight: 700, color: COLORS[i % COLORS.length] }}>{comp.win_rate}%</span>
                        </div>
                      </td>
                      <td style={{ padding: "10px 12px", fontSize: 13 }}>₹{comp.avg_bid_crore}</td>
                      <td style={{ padding: "10px 12px", fontSize: 13 }}>₹{comp.max_bid}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
