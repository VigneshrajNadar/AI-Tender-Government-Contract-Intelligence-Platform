import { useState, useEffect } from "react";
import { getHealthScore, getKnowledgeGraph, getCompanyAnalytics } from "../api/client";
import { RadialBarChart, RadialBar, ResponsiveContainer, Tooltip, RadarChart, PolarGrid, PolarAngleAxis, Radar, PieChart, Pie, Cell } from "recharts";

export default function CompanyHealthScore() {
  const [scoreData, setScoreData] = useState(null);
  const [kgData, setKgData] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getHealthScore(),
      getKnowledgeGraph(),
      getCompanyAnalytics()
    ])
      .then(([scoreRes, kgRes, analyticsRes]) => {
        setScoreData(scoreRes.data);
        setKgData(kgRes.data);
        setAnalytics(analyticsRes.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /><span>Analyzing company profile...</span></div>;
  if (!scoreData) return <div className="loading-center">Please setup your Company Profile first.</div>;

  const scoreColor = scoreData.overall_score>= 85 ? "#10b981" : scoreData.overall_score>= 70 ? "#06b6d4" : scoreData.overall_score>= 55 ? "#f59e0b" : "#f43f5e";

  const radarData = Object.entries(scoreData.breakdown).map(([key, val]) => ({
    subject: key,
    A: (val.score / val.max) * 100,
    fullMark: 100,
  }));

  const pieData = analytics?.market_win_rates?.slice(0, 4).map(item => ({ name: item.category, value: item.bids })) || [];
  const PIE_COLORS = ["#6366f1", "#10b981", "#f59e0b", "#06b6d4"];

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">AI Company Health Score</h1>
        <p className="section-sub">Tender Readiness Assessment and AI consulting based on your Company Digital Twin</p>
      </div>

      <div className="grid-2" style={{ marginBottom: 32 }}>
        {/* Main Score Card */}
        <div className="card" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", background: `linear-gradient(135deg, ${scoreColor}15, var(--bg-card))` }}>
          <div style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 12, textTransform: "uppercase", letterSpacing: 1 }}>Overall Tender Readiness</div>
          <div style={{ position: "relative", width: 220, height: 220, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ResponsiveContainer width="100%" height="100%" style={{ position: "absolute", top: 0, left: 0 }}>
              <RadialBarChart cx="50%" cy="50%" innerRadius="80%" outerRadius="100%" barSize={12} data={[{ name: "Score", value: scoreData.overall_score, fill: scoreColor }]} startAngle={90} endAngle={-270}>
                <RadialBar background={{ fill: "rgba(255,255,255,0.05)" }} dataKey="value" cornerRadius={10} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <span style={{ fontSize: 64, fontWeight: 900, color: scoreColor, lineHeight: 1 }}>{scoreData.overall_score}</span>
              <span style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", marginTop: 4 }}>Grade {scoreData.grade}</span>
            </div>
          </div>
          <div style={{ marginTop: 24, fontSize: 18, fontWeight: 700, color: scoreColor }}>{scoreData.label} Readiness</div>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", maxWidth: 300, marginTop: 8 }}>Your company is currently rated as {scoreData.label.toLowerCase()} for securing government contracts.
          </p>
        </div>

        {/* Radar Chart Breakdown */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 15 }}>Capability Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
              <Radar name="Company" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
              <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Consulting Insights */}
      <div className="grid-2" style={{ alignItems: "flex-start", marginBottom: 32 }}>
        <div className="card" style={{ background: "rgba(16,185,129,0.05)", borderColor: "rgba(16,185,129,0.2)" }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 15, color: "#10b981" }}>Core Strengths</h3>
          <ul style={{ paddingLeft: 20, color: "var(--text-secondary)", fontSize: 13, lineHeight: 1.8 }}>
            {scoreData.ai_analysis.strengths.map((item, idx) => (
              <li key={idx} style={{ marginBottom: 6 }}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="card" style={{ background: "rgba(244,63,94,0.05)", borderColor: "rgba(244,63,94,0.2)" }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 15, color: "#f43f5e" }}>Critical Gaps</h3>
          <ul style={{ paddingLeft: 20, color: "var(--text-secondary)", fontSize: 13, lineHeight: 1.8 }}>
            {scoreData.ai_analysis.weaknesses.map((item, idx) => (
              <li key={idx} style={{ marginBottom: 6 }}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Action Plan */}
      <div className="card" style={{ marginBottom: 32 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 16 }}>AI Consulting Action Plan</h3>
        <div className="grid-3">
          <div style={{ borderRight: "1px solid var(--border)", paddingRight: 20 }}>
            <div style={{ fontSize: 12, color: "var(--accent-primary)", fontWeight: 700, textTransform: "uppercase", marginBottom: 12 }}>Quick Wins (30 Days)</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {scoreData.ai_analysis.quick_wins.map((item, idx) => (
                <div key={idx} style={{ fontSize: 13, color: "var(--text-secondary)", display: "flex", gap: 8 }}>
                  <span></span><span>{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ borderRight: "1px solid var(--border)", padding: "0 20px" }}>
            <div style={{ fontSize: 12, color: "var(--accent-cyan)", fontWeight: 700, textTransform: "uppercase", marginBottom: 12 }}>Strategic Moves</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {scoreData.ai_analysis.strategic_recommendations.map((item, idx) => (
                <div key={idx} style={{ fontSize: 13, color: "var(--text-secondary)", display: "flex", gap: 8 }}>
                  <span></span><span>{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ paddingLeft: 20 }}>
            <div style={{ fontSize: 12, color: "var(--accent-emerald)", fontWeight: 700, textTransform: "uppercase", marginBottom: 12 }}>Certification Priority</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {scoreData.ai_analysis.certification_priority.map((cert, idx) => (
                <span key={idx} className="badge badge-medium">{idx+1}. {cert}</span>
              ))}
            </div>
            <div style={{ marginTop: 20, padding: 12, background: "rgba(16,185,129,0.1)", borderRadius: 8, fontSize: 12, color: "#10b981", border: "1px solid rgba(16,185,129,0.2)" }}>Potential Score Increase: <strong>+{scoreData.ai_analysis.score_improvement_potential} points</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics */}
      {analytics && (
        <div className="grid-2">
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 15 }}>Market Insight</h3>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 20 }}>
              {analytics.ai_insight}
            </p>
            <div style={{ display: "flex", gap: 16 }}>
              <div style={{ flex: 1, padding: 16, background: "var(--bg-secondary)", borderRadius: 12 }}>
                <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase" }}>Your Win Rate</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#6366f1", marginTop: 4 }}>{analytics.win_rate}%</div>
              </div>
              <div style={{ flex: 1, padding: 16, background: "var(--bg-secondary)", borderRadius: 12 }}>
                <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase" }}>Total Apps</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#06b6d4", marginTop: 4 }}>{analytics.total_applications}</div>
              </div>
            </div>
            <p style={{ fontSize: 12, color: "#10b981", marginTop: 16 }}>
               {analytics.certifications_impact}
            </p>
          </div>
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 15 }}>Bidding Landscape</h3>
            <div style={{ display: "flex", alignItems: "center" }}>
              <ResponsiveContainer width="50%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} dataKey="value" paddingAngle={5}>
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                {pieData.map((item, idx) => (
                  <div key={item.name} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: PIE_COLORS[idx % PIE_COLORS.length] }} />
                    <span style={{ color: "var(--text-secondary)", flex: 1 }}>{item.name}</span>
                    <span style={{ fontWeight: 600 }}>{item.value} bids</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
