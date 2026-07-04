import { useState } from "react";
import { motion } from "framer-motion";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine, CartesianGrid, AreaChart, Area } from "recharts";
import axios from "axios";

const API = "http://localhost:8000/api/advanced";
const CATEGORIES = ["IT", "Construction", "Healthcare", "Energy", "Electronics", "Manufacturing", "Defence", "Agriculture"];

export default function BidOptimizer() {
  const [form, setForm] = useState({
    material_cost: 40, labor_cost: 25, overhead_cost: 15,
    category: "IT", competition_count: 5, company_experience: 5,
    tender_budget: 100, past_win_rate: 0.30, n_simulations: 3000,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const total = form.material_cost + form.labor_cost + form.overhead_cost;

  const run = async () => {
    setLoading(true);
    try {
      const r = await axios.post(`${API}/bid-optimize`, form);
      setResult(r.data);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="tooltip-box">
        <div style={{ fontWeight: 700, marginBottom: 4 }}>₹{label} Cr Bid</div>
        {payload.map((p) => (
          <div key={p.name} style={{ fontSize: 11.5, color: p.color }}>
            {p.name}: {p.name === "win_prob" ? `${p.value}%` : `₹${p.value} Cr`}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="page-content">
      <div className="section-header">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}></div>
          <div>
            <h1 className="section-title" style={{ marginBottom: 2 }}>AI Bid Pricing Optimizer</h1>
            <p className="section-sub">XGBoost + Monte Carlo simulation with EMD, PBG, and ALB risk factoring</p>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ gap: 24, alignItems: "start" }}>
        {/* Input Panel */}
        <div className="card">
          <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
            <span></span>Operational Costs
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { key: "material_cost", label: "Material Cost (₹ Cr)", icon: "MC", color: "#6366f1" },
              { key: "labor_cost", label: "Labor Cost (₹ Cr)", icon: "LC", color: "#10b981" },
              { key: "overhead_cost", label: "Overhead / Misc (₹ Cr)", icon: "OM", color: "#f59e0b" },
            ].map(({ key, label, icon, color }) => (
              <div key={key} className="form-group">
                <label className="form-label">{icon} {label}</label>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <input type="range" min="1" max="500" step="1" value={form[key]}
                    onChange={(e) => set(key, Number(e.target.value))}
                    style={{ flex: 1, accentColor: color }} />
                  <span style={{ width: 70, textAlign: "right", fontWeight: 700, color, fontSize: 14 }}>₹{form[key]} Cr</span>
                </div>
              </div>
            ))}

            <div style={{ padding: "12px 16px", background: "rgba(99,102,241,0.08)", borderRadius: 10, border: "1px solid rgba(99,102,241,0.2)" }}>
              <div style={{ fontSize: 12, color: "var(--text-muted)", display: "flex", justifyContent: "space-between" }}>
                <span>Base Project Cost</span>
                {result && <span>+ Tax & EMD/PBG (₹{result.cost_breakdown.tax_friction + result.cost_breakdown.capital_locking_cost} Cr)</span>}
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, color: "var(--accent-primary)" }}>
                {result ? `₹${result.cost_breakdown.total_effective_cost.toFixed(1)} Cr` : `₹${total.toFixed(1)} Cr`}
              </div>
              {result && <div style={{ fontSize: 11, color: "var(--accent-primary)", marginTop: 2 }}>= Total Effective Cost</div>}
            </div>

            <div className="divider" />
            <div style={{ fontWeight: 700, marginBottom: 4 }}>Market & PQ Parameters</div>

            <div className="grid-2" style={{ gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-select" value={form.category} onChange={(e) => set("category", e.target.value)}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Tender Est. (₹ Cr)</label>
                <input className="form-input" type="number" value={form.tender_budget} onChange={(e) => set("tender_budget", Number(e.target.value))} />
              </div>
              <div className="form-group">
                <label className="form-label">Expected Competitors</label>
                <input className="form-input" type="number" min="1" max="30" value={form.competition_count} onChange={(e) => set("competition_count", Number(e.target.value))} />
              </div>
              <div className="form-group">
                <label className="form-label">Firm Experience (yrs)</label>
                <input className="form-input" type="number" min="0" max="40" value={form.company_experience} onChange={(e) => set("company_experience", Number(e.target.value))} />
              </div>
            </div>

            <button className="btn btn-primary btn-lg" style={{ width: "100%", justifyContent: "center", marginTop: 10 }} onClick={run} disabled={loading}>
              {loading ? <><span className="spinner spinner-sm" />Running Monte Carlo…</> : "Optimize Bid Price"}
            </button>
          </div>
        </div>

        {/* Results Panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {!result && !loading && (
            <div className="card" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 300, gap: 12 }}>
              <div style={{ fontSize: 48 }}></div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>Smart Pricing Engine</div>
              <div style={{ color: "var(--text-muted)", fontSize: 13, textAlign: "center", maxWidth: 300, lineHeight: 1.6 }}>Calculates capital locking costs (PBG/EMD), GST friction, and L1 vs L2 spread across 3,000 risk simulations.
              </div>
            </div>
          )}

          {loading && (
            <div className="card" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 300, gap: 16 }}>
              <div className="spinner" />
              <div style={{ fontWeight: 700 }}>Running Financial Simulations…</div>
              <div style={{ color: "var(--text-muted)", fontSize: 13 }}>Factoring Abnormal Low Bid (ALB) constraints…</div>
            </div>
          )}

          {result && !loading && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {/* SHAP Explainable AI Panel */}
              <div className="card glow">
                <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span>Explainable AI (SHAP Values)</span>
                  <span className="badge badge-primary">Model Transparency</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {result.shap_values?.map((shap, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 140, fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", textAlign: "right" }}>{shap.feature}</div>
                      <div style={{ flex: 1, height: 24, display: "flex", alignItems: "center", position: "relative" }}>
                        <div style={{ position: "absolute", left: "50%", width: 1, height: "100%", background: "var(--border)", zIndex: 1 }} />
                        <div style={{
                          width: `${Math.min(Math.abs(shap.impact) * 2, 50)}%`,
                          height: 16,
                          background: shap.direction === "positive" ? "#10b981" : "#f43f5e",
                          borderRadius: 4,
                          position: "absolute",
                          left: shap.direction === "positive" ? "50%" : `calc(50% - ${Math.min(Math.abs(shap.impact) * 2, 50)}%)`,
                          zIndex: 2,
                        }} />
                      </div>
                      <div style={{ width: 40, fontSize: 12, fontWeight: 700, color: shap.direction === "positive" ? "#10b981" : "#f43f5e" }}>
                        {shap.direction === "positive" ? "+" : ""}{shap.impact.toFixed(1)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Strategic Insights */}
              {result.insights?.length> 0 && (
                <div className="card" style={{ background: "rgba(245,158,11,0.05)", borderColor: "rgba(245,158,11,0.2)" }}>
                  <div style={{ fontWeight: 700, color: "#f59e0b", marginBottom: 12 }}>Strategic Insights</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {result.insights.map((msg, i) => (
                      <div key={i} style={{ fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.5, display: "flex", gap: 8 }}>
                        <span>•</span> <span>{msg}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Key Results */}
              <div className="card card-glow" style={{ background: "linear-gradient(135deg, rgba(16,185,129,0.08), var(--bg-card))" }}>
                <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 16 }}>L1 Optimal Bid</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  {[
                    { label: "Optimal Recommended Bid", value: `₹${result.recommendations.recommended_bid} Cr`, color: "#10b981", sub: "Maximizes P(win) × Expected Profit", big: true },
                    { label: "Minimum Profitable Bid", value: `₹${result.recommendations.minimum_profitable_bid} Cr`, color: "#f59e0b", sub: "Lowest bid without operating loss" },
                    { label: "Predicted L1-L2 Spread", value: `${result.outcomes.l1_l2_spread_pct}%`, color: "#6366f1", sub: "Money left on the table" },
                    { label: "Expected Profit", value: `₹${result.outcomes.expected_profit} Cr`, color: "#06b6d4", sub: "Monte Carlo expected value" },
                  ].map((s) => (
                    <div key={s.label} style={{
                      padding: "14px 16px", borderRadius: 12,
                      background: s.big ? `linear-gradient(135deg, ${s.color}15, rgba(0,0,0,0))` : "rgba(255,255,255,0.03)",
                      border: `1px solid ${s.color}25`,
                    }}>
                      <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4, fontWeight: 600 }}>{s.label}</div>
                      <div style={{ fontSize: s.big ? 26 : 20, fontWeight: 900, color: s.color, letterSpacing: -0.5 }}>{s.value}</div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{s.sub}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bid vs Win Probability Curve */}
              <div className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div style={{ fontWeight: 700 }}>Probability & Profit Curve</div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)" }}>ALB Threshold: ₹{result.outcomes.alb_threshold} Cr</div>
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={result.bid_curve}>
                    <defs>
                      <linearGradient id="wpGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="bid" tickFormatter={(v) => `₹${v}`} tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
                    <YAxis yAxisId="left" tickFormatter={(v) => `${v}%`} tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
                    <YAxis yAxisId="right" orientation="right" tickFormatter={(v) => `₹${v}`} tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
                    <Tooltip content={<CustomTooltip />} />
                    
                    {/* ALB Threshold Line */}
                    <ReferenceLine x={result.outcomes.alb_threshold} yAxisId="left" stroke="#f43f5e" strokeDasharray="3 3" label={{ value: "ALB Threat", fill: "#f43f5e", fontSize: 10, position: "insideTopLeft" }} />
                    {/* Optimal Bid Line */}
                    <ReferenceLine x={result.recommendations.recommended_bid} yAxisId="left" stroke="#10b981" label={{ value: "Optimal Bid", fill: "#10b981", fontSize: 10 }} />
                    
                    <Area yAxisId="left" type="monotone" dataKey="win_prob" stroke="#6366f1" fill="url(#wpGrad)" strokeWidth={2} dot={false} name="Win Prob" />
                    <Line yAxisId="right" type="monotone" dataKey="expected_profit" stroke="#10b981" strokeWidth={2} dot={false} name="Expected Profit" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Monte Carlo Results */}
              <div className="card">
                <div style={{ fontWeight: 700, marginBottom: 12 }}>Cost Overrun Risk Profile (10,000 runs)</div>
                <div className="grid-4" style={{ gap: 10, marginBottom: 12 }}>
                  {[
                    { label: "P10 (Pessimistic)", value: `₹${result.monte_carlo.p10_profit} Cr`, color: "#f43f5e" },
                    { label: "P50 (Median)", value: `₹${result.monte_carlo.p50_profit} Cr`, color: "#f59e0b" },
                    { label: "P90 (Optimistic)", value: `₹${result.monte_carlo.p90_profit} Cr`, color: "#10b981" },
                    { label: "True Win Rate", value: `${result.monte_carlo.mc_win_rate}%`, color: "#6366f1" },
                  ].map((s) => (
                    <div key={s.label} style={{ textAlign: "center", padding: 10, background: "rgba(255,255,255,0.03)", borderRadius: 10 }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: s.color }}>{s.value}</div>
                      <div style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 2 }}>{s.label}</div>
                    </div>
                  ))}
                </div>
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={result.profit_distribution}>
                    <XAxis dataKey="bucket" tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
                    <YAxis tickFormatter={(v) => `${v}%`} tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
                    <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                    <Bar dataKey="pct" radius={[4, 4, 0, 0]}>
                      {result.profit_distribution.map((entry, i) => (
                        <Cell key={i} fill={entry.bucket === "Loss Making" ? "#f43f5e" : ["#f43f5e", "#f59e0b", "#10b981", "#06b6d4"][i]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
