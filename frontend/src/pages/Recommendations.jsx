import { useState } from "react";
import { getRecommendations } from "../api/client";
import { useNavigate } from "react-router-dom";
import { useCompany } from "../context/CompanyContext";

const getScoreColor = (score) => {
  if (score>= 80) return "#10b981";
  if (score>= 65) return "#06b6d4";
  if (score>= 50) return "#f59e0b";
  return "#f43f5e";
};

export default function Recommendations() {
  const navigate = useNavigate();
  const { company, hasProfile, getAIProfile } = useCompany();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!hasProfile) return;
    setLoading(true);
    getRecommendations(getAIProfile())
      .then((r) => setResults(r.data.recommendations))
      .finally(() => setLoading(false));
  };

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">⭐ AI Tender Recommendations</h1>
        <p className="section-sub">Netflix-style AI matching — fill your company profile and get personalized tender matches</p>
      </div>

      <div className="grid-2" style={{ marginBottom: 32, alignItems: "flex-start" }}>
        {/* Company Profile Form */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 15 }}>Company Profile</h3>
          
          <div style={{ background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: "var(--radius-md)", padding: 16, marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--accent-primary)" }}>Digital Profile Loaded</div>
              {hasProfile && <span style={{ fontSize: 16 }}></span>}
            </div>
            {hasProfile ? (
              <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>Your company profile ({company?.name}) will be automatically used to find your best matches.
              </p>
            ) : (
              <div>
                <p style={{ fontSize: 13, color: "#f59e0b", lineHeight: 1.5, marginBottom: 12 }}>You need to setup your Company Profile first.
                </p>
                <button className="btn btn-secondary btn-sm" onClick={() => navigate("/company")}>Setup Profile Now</button>
              </div>
            )}
          </div>

          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading || !hasProfile} style={{ width: "100%" }}>
            {loading ? "Finding matches..." : "⭐ Find Best Matches"}
          </button>
        </div>

        {/* Profile Summary */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {hasProfile && (
            <div className="card" style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.1), var(--bg-card))" }}>
              <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 15 }}>Profile Summary</h3>
              {[
                ["Sector", company.sector],
                ["State", company.state],
                ["Experience", `${company.years_experience} years`],
                ["Turnover", `₹${company.annual_turnover} Crore`],
                ["Employees", company.employee_count],
                ["Win Rate", company.past_tender_bids> 0 ? `${Math.round(company.past_tender_wins / company.past_tender_bids * 100)}%` : "N/A"],
              ].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                  <span style={{ color: "var(--text-muted)" }}>{k}</span>
                  <span style={{ fontWeight: 600 }}>{v}</span>
                </div>
              ))}
            </div>
          )}

          <div className="card" style={{ background: "rgba(16,185,129,0.05)", borderColor: "rgba(16,185,129,0.2)" }}>
            <h4 style={{ fontWeight: 700, marginBottom: 12, fontSize: 14, color: "#10b981" }}>How Recommendations Work</h4>
            <ul style={{ fontSize: 13, color: "var(--text-secondary)", paddingLeft: 16, lineHeight: 1.8 }}>
              <li>Sentence-transformer embeddings encode your profile</li>
              <li>FAISS cosine similarity search across all tenders</li>
              <li>Boosted for matching sector, state, and certifications</li>
              <li>Penalized for unmet experience requirements</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading && <div className="loading-center"><div className="spinner" /><span>AI is finding your best matches...</span></div>}

      {results && !loading && (
        <div>
          <h2 style={{ fontWeight: 800, fontSize: 18, marginBottom: 20 }}>
             {results.length} Personalized Matches Found
          </h2>
          <div className="grid-auto">
            {results.map((t, idx) => (
              <div key={t.tender_id} className="card" onClick={() => navigate(`/tenders/${t.tender_id}`)} style={{ cursor: "pointer", position: "relative" }}>
                {idx < 3 && (
                  <div style={{ position: "absolute", top: -8, right: 16, background: ["#f59e0b","#94a3b8","#f97316"][idx], color: idx === 0 ? "#000" : "white", fontSize: 10, fontWeight: 800, padding: "2px 10px", borderRadius: 20 }}>
                    #{idx + 1} MATCH
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <span className={`badge badge-${t.category?.toLowerCase()}`}>{t.category}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ fontSize: 22, fontWeight: 900, color: getScoreColor(t.match_score) }}>{t.match_score}%</div>
                    <div style={{ fontSize: 10, color: "var(--text-muted)" }}>Match</div>
                  </div>
                </div>
                <div className="progress-bar-wrap" style={{ marginBottom: 12 }}>
                  <div className="progress-bar" style={{ width: `${t.match_score}%`, background: getScoreColor(t.match_score) }} />
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6, lineHeight: 1.4 }}>{t.title}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 10 }}>{t.department}</div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                  <span style={{ color: "#10b981" }}>₹{t.budget_max} Cr</span>
                  <span style={{ color: t.days_left < 15 ? "#f43f5e" : "var(--text-muted)" }}>{t.days_left}d left</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
