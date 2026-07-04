import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid, AreaChart, Area } from "recharts";
import axios from "axios";

const API = "http://localhost:8000/api/advanced";

export default function MarketForecast() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/market-forecast`).then((r) => {
      setData(r.data);
      setLoading(false);
    }).catch(console.error);
  }, []);

  return (
    <div className="page-content">
      <div className="section-header">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}></div>
          <div>
            <h1 className="section-title" style={{ marginBottom: 2 }}>Market & Policy Forecast</h1>
            <p className="section-sub">Predictive trend analysis of GeM adoption, Make in India shifts, and Sector Growth</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: 100, gap: 16 }}>
          <div className="spinner" style={{ width: 32, height: 32 }} />
          <div style={{ fontWeight: 700 }}>Synthesizing Macro Trends…</div>
          <div style={{ fontSize: 13, color: "var(--text-muted)" }}>Analyzing GeM volumes and State budget allocations</div>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {/* LLM Strategic Forecast */}
          {data.llm_forecast && data.llm_forecast.executive_summary ? (
            <div className="card card-glow" style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.05), var(--bg-card))", border: "1px solid rgba(99,102,241,0.2)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                <h3 style={{ fontWeight: 800, margin: 0, color: "#818cf8" }}>AI 12-Month Strategic Forecast</h3>
                <div style={{ padding: "6px 12px", background: "rgba(16,185,129,0.1)", color: "#10b981", borderRadius: 20, fontWeight: 700, fontSize: 13 }}>
                  Projected Growth: +{data.llm_forecast.projected_growth_rate}%
                </div>
              </div>
              
              <p style={{ fontSize: 15, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 24 }}>
                {data.llm_forecast.executive_summary}
              </p>

              <div className="grid-2" style={{ gap: 20 }}>
                <div>
                  <h4 style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>Emerging Sectors</h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {data.llm_forecast.emerging_sectors?.map((sec, i) => (
                      <div key={i} style={{ padding: 12, background: "rgba(255,255,255,0.03)", borderRadius: 8, border: "1px solid var(--border)" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                          <span style={{ fontWeight: 700, fontSize: 13 }}>{sec.sector}</span>
                          <span className="badge badge-primary">{sec.growth_potential}</span>
                        </div>
                        <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{sec.reason}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>Strategic Recommendations</h4>
                  <ul style={{ paddingLeft: 20, fontSize: 13, color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: 8 }}>
                    {data.llm_forecast.strategic_recommendations?.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>

                  <h4 style={{ fontWeight: 700, margin: "16px 0 12px", fontSize: 14, color: "#f43f5e" }}>Risk Factors</h4>
                  <ul style={{ paddingLeft: 20, fontSize: 13, color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: 8 }}>
                    {data.llm_forecast.risk_factors?.map((risk, i) => (
                      <li key={i}>{risk}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="card card-glow" style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.05), var(--bg-card))" }}>
              <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 12, color: "#818cf8" }}>AI Macro Insights</div>
              <div className="grid-2" style={{ gap: 12 }}>
                {data.key_insights.map((insight, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "12px 16px", background: "rgba(255,255,255,0.03)", borderRadius: 12 }}>
                    <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>{insight}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid-2" style={{ gap: 24, alignItems: "start" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              
              {/* Sector Growth Projections */}
              <div className="card">
                <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 16 }}>Sector Growth Projections</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {data.sector_forecast.slice(0, 5).map((s, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", background: "rgba(255,255,255,0.02)", borderRadius: 10, border: "1px solid var(--border)" }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{s.category}</div>
                        <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>Current: ₹{s.current_budget_cr} Cr Projected: ₹{s.projected_budget_cr} Cr</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontWeight: 900, color: s.growth_rate_pct> 15 ? "#10b981" : "#f59e0b", fontSize: 16 }}>+{s.growth_rate_pct}%</div>
                        <div style={{ fontSize: 10, color: "var(--text-muted)" }}>{s.trend}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Portal Shifts (GeM vs CPP) */}
              <div className="card">
                <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 16 }}>Procurement Portal Shifts</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {data.portal_distribution.map((p, i) => (
                    <div key={i}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{p.portal}</div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: p.projected_pct>p.current_pct ? "#10b981" : "#ef4444" }}>
                          {p.current_pct}% {p.projected_pct}%
                        </div>
                      </div>
                      <div style={{ width: "100%", height: 8, background: "rgba(255,255,255,0.1)", borderRadius: 4, overflow: "hidden", display: "flex" }}>
                        <div style={{ height: "100%", width: `${p.projected_pct}%`, background: p.projected_pct>p.current_pct ? "#10b981" : "#ef4444", transition: "width 1s ease" }} />
                      </div>
                      <div style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 4, textAlign: "right" }}>{p.trend}</div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              {/* Volume Timeline */}
              <div className="card">
                <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 16 }}> 12-Month Tender Volume Trend</div>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={data.monthly_trends}>
                    <defs>
                      <linearGradient id="colorTenders" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
                    <YAxis tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
                    <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                    <Area type="monotone" dataKey="tenders" stroke="#6366f1" strokeWidth={2} fill="url(#colorTenders)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Policy Impact Radar */}
              <div className="card">
                <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 16 }}>High-Impact Policy Shifts</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {data.policy_impacts.map((pol, i) => (
                    <div key={i} style={{ display: "flex", gap: 12, padding: "12px", background: "rgba(255,255,255,0.02)", borderRadius: 10 }}>
                      <div style={{
                        width: 4, borderRadius: 2,
                        background: pol.risk_level === "High" ? "#ef4444" : "#f59e0b"
                      }} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>{pol.policy}</div>
                        <div style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.4 }}>{pol.impact}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
