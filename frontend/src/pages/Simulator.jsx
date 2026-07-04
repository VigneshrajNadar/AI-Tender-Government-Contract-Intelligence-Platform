import { useState } from "react";
import { runMonteCarlo } from "../api/client";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, CartesianGrid } from "recharts";

export default function Simulator() {
  const [form, setForm] = useState({
    bid_amount: 85, tender_budget: 100, competition_count: 12, company_experience: 5,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [simProgress, setSimProgress] = useState(0);

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSimulate = async () => {
    setLoading(true);
    setSimProgress(0);
    setResult(null);
    // Fake progress animation
    let p = 0;
    const interval = setInterval(() => {
      p += Math.random() * 15;
      if (p>= 95) { clearInterval(interval); p = 95; }
      setSimProgress(Math.floor(p));
    }, 200);

    runMonteCarlo({ ...form, n_simulations: 5000 })
      .then((r) => {
        clearInterval(interval);
        setSimProgress(100);
        setResult(r.data);
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Strategy Simulator</h1>
        <p className="section-sub">Monte Carlo simulation with 5,000 runs — find your optimal bid price</p>
      </div>

      <div className="grid-2" style={{ alignItems: "flex-start", marginBottom: 32 }}>
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 15 }}>Simulation Parameters</h3>
          {[
            { key: "tender_budget", label: "Tender Budget (₹ Crore)" },
            { key: "bid_amount", label: "Your Bid Amount (₹ Crore)" },
            { key: "competition_count", label: "Expected Competitors" },
            { key: "company_experience", label: "Your Experience (Years)" },
          ].map(({ key, label }) => (
            <div className="form-group" key={key} style={{ marginBottom: 12 }}>
              <label className="form-label">{label}</label>
              <input className="form-input" type="number" value={form[key]} onChange={(e) => setField(key, parseFloat(e.target.value) || 0)} />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>
                {key === "bid_amount" && <>
                  <span>Bid/Budget: {Math.round(form.bid_amount / form.tender_budget * 100)}%</span>
                  <span style={{ color: form.bid_amount / form.tender_budget> 0.95 ? "#f43f5e" : "#10b981" }}>
                    {form.bid_amount / form.tender_budget> 1 ? "Over budget!" : form.bid_amount / form.tender_budget < 0.80 ? "Too low?" : "Good range"}
                  </span>
                </>}
              </div>
            </div>
          ))}

          <button className="btn btn-primary" style={{ width: "100%", marginTop: 12 }} onClick={handleSimulate} disabled={loading}>
            {loading ? ` Simulating... ${simProgress}%` : "Run Monte Carlo Simulation (5,000 runs)"}
          </button>

          {loading && (
            <div style={{ marginTop: 12 }}>
              <div className="progress-bar-wrap">
                <div className="progress-bar" style={{ width: `${simProgress}%`, background: "var(--gradient-primary)", transition: "width 0.3s ease" }} />
              </div>
              <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 6, textAlign: "center" }}>Running Monte Carlo simulations...
              </div>
            </div>
          )}
        </div>

        {/* How it works */}
        <div className="card" style={{ background: "rgba(6,182,212,0.05)", borderColor: "rgba(6,182,212,0.2)" }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 15, color: "#22d3ee" }}>How Monte Carlo Works</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              { step: "1", title: "Simulate Competitors", desc: "Generate N random competitors bidding from a realistic price distribution" },
              { step: "2", title: "Account for Uncertainty", desc: "Apply uncertainty to your bid, competitor count, and experience advantage" },
              { step: "3", title: "Run 5,000 Scenarios", desc: "Each simulation is an independent bid scenario with random outcomes" },
              { step: "4", title: "Find Optimal Bid", desc: "Sweep bid price range to find the price that maximizes win probability" },
            ].map((s) => (
              <div key={s.step} style={{ display: "flex", gap: 12 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: "rgba(6,182,212,0.2)", color: "#22d3ee", fontWeight: 800, fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{s.step}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{s.title}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {result && !loading && (
        <div>
          {/* Summary Stats */}
          <div className="grid-4" style={{ marginBottom: 24 }}>
            {[
              { label: "Win Probability", value: `${result.win_probability}%`, color: result.win_probability> 50 ? "#10b981" : "#f59e0b" },
              { label: "Expected Competitors", value: result.expected_competitors, color: "#06b6d4" },
              { label: "Optimal Bid", value: `₹${result.optimal_bid} Cr`, color: "#6366f1" },
              { label: "Optimal Win %", value: `${result.optimal_bid_probability}%`, color: "#8b5cf6" },
            ].map((s) => (
              <div key={s.label} className="card" style={{ textAlign: "center" }}>
                <div style={{ fontSize: 26, fontWeight: 900, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Bid Sensitivity Chart */}
          <div className="card" style={{ marginBottom: 24 }}>
            <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 15 }}>Bid Sensitivity Analysis — Win % vs Bid Amount</h3>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={result.bid_sensitivity} margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="bid" tick={{ fill: "#94a3b8", fontSize: 11 }} tickFormatter={(v) => `₹${v}Cr`} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip
                  contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
                  formatter={(v) => [`${v}%`, "Win Probability"]}
                  labelFormatter={(v) => `Bid: ₹${v} Cr`} />
                <ReferenceLine x={result.optimal_bid} stroke="#10b981" strokeDasharray="4 4" label={{ value: "Optimal", fill: "#10b981", fontSize: 11 }} />
                <ReferenceLine x={form.bid_amount} stroke="#6366f1" strokeDasharray="4 4" label={{ value: "Your Bid", fill: "#6366f1", fontSize: 11 }} />
                <Line type="monotone" dataKey="probability" stroke="#6366f1" strokeWidth={3} dot={{ fill: "#6366f1", r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* AI Statistical Analysis */}
          {result.llm_analysis && (
            <div className="card glow" style={{ marginBottom: 24, borderLeft: "4px solid var(--accent-primary)" }}>
              <h3 style={{ fontWeight: 800, marginBottom: 16, fontSize: 16, color: "var(--accent-primary)", display: "flex", alignItems: "center", gap: 8 }}>
                AI Quant Analysis
              </h3>
              <p style={{ color: "var(--text-main)", marginBottom: 16, lineHeight: 1.6 }}>{result.llm_analysis.executive_summary}</p>
              
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                <div style={{ background: "rgba(99, 102, 241, 0.05)", padding: 16, borderRadius: 8, border: "1px solid rgba(99, 102, 241, 0.2)" }}>
                  <h4 style={{ color: "var(--accent-primary)", marginBottom: 8, fontSize: 13, textTransform: "uppercase" }}>Statistical Insights</h4>
                  <ul style={{ paddingLeft: 20, margin: 0, fontSize: 13, color: "var(--text-secondary)" }}>
                    {result.llm_analysis.statistical_insights?.map((ins, i) => <li key={i} style={{ marginBottom: 4 }}>{ins}</li>)}
                  </ul>
                </div>
                <div style={{ background: "rgba(16, 185, 129, 0.05)", padding: 16, borderRadius: 8, border: "1px solid rgba(16, 185, 129, 0.2)" }}>
                  <h4 style={{ color: "#10b981", marginBottom: 8, fontSize: 13, textTransform: "uppercase" }}>Scenario Recommendations</h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {result.llm_analysis.scenario_recommendations?.map((sr, i) => (
                      <div key={i} style={{ fontSize: 12 }}>
                        <div style={{ fontWeight: 700, color: "var(--text-primary)" }}>{sr.scenario}</div>
                        <div style={{ color: "var(--text-secondary)", marginTop: 2 }}>Action: {sr.action}</div>
                        <div style={{ color: "#10b981", marginTop: 2, fontStyle: "italic" }}>Outcome: {sr.expected_outcome}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              {result.llm_analysis.risk_reward_ratio && (
                <div style={{ background: "var(--bg-glass)", padding: 12, borderRadius: 8, fontSize: 13, border: "1px solid var(--border)" }}>
                  <span style={{ fontWeight: 700, color: "var(--text-secondary)" }}>Risk/Reward Ratio:</span> {result.llm_analysis.risk_reward_ratio}
                </div>
              )}
            </div>
          )}

          {/* Recommendation */}
          <div className="card" style={{ background: "linear-gradient(135deg, rgba(16,185,129,0.1), var(--bg-card))", borderColor: "rgba(16,185,129,0.3)" }}>
            <h3 style={{ fontWeight: 700, marginBottom: 12 }}>Basic Strategy Recommendation</h3>
            <p style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: 16, lineHeight: 1.6 }}>{result.recommended_strategy}</p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <div style={{ padding: "10px 20px", background: "rgba(16,185,129,0.1)", borderRadius: "var(--radius-md)", border: "1px solid rgba(16,185,129,0.2)" }}>
                <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Your Bid</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#6366f1" }}>₹{form.bid_amount} Cr</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", fontSize: 20 }}>→</div>
              <div style={{ padding: "10px 20px", background: "rgba(16,185,129,0.1)", borderRadius: "var(--radius-md)", border: "1px solid rgba(16,185,129,0.3)" }}>
                <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Optimal Bid</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#10b981" }}>₹{result.optimal_bid} Cr</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", fontSize: 20 }}>→</div>
              <div style={{ padding: "10px 20px", background: "rgba(16,185,129,0.1)", borderRadius: "var(--radius-md)", border: "1px solid rgba(16,185,129,0.3)" }}>
                <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Win Improvement</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#10b981" }}>
                  +{Math.max(0, result.optimal_bid_probability - result.win_probability).toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
