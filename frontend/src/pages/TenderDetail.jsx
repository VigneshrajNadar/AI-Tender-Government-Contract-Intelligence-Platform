import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getTenderById, summarizeTender, analyzeRisk } from "../api/client";
import ReactMarkdown from "react-markdown";
import {
  ArrowLeft, Bot, CheckCircle2, FilePenLine, Landmark, ShieldAlert,
  Sparkles, Users,
} from "lucide-react";

export default function TenderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tender, setTender] = useState(null);
  const [summary, setSummary] = useState(null);
  const [risk, setRisk] = useState(null);
  const [tab, setTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [riskLoading, setRiskLoading] = useState(false);
  
  const [caseStudy, setCaseStudy] = useState(null);
  const [caseStudyLoading, setCaseStudyLoading] = useState(false);
  
  const [complianceResult, setComplianceResult] = useState(null);
  const [complianceLoading, setComplianceLoading] = useState(false);
  const [complianceFile, setComplianceFile] = useState(null);

  useEffect(() => {
    // id is the integer primary key
    getTenderById(id)
      .then((r) => setTender(r.data))
      .catch(() => setLoading(false))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSummarize = async () => {
    setSummaryLoading(true);
    setTab("summary");
    summarizeTender(tender.tender_id)
      .then((r) => setSummary(r.data))
      .finally(() => setSummaryLoading(false));
  };

  const handleRisk = async () => {
    setRiskLoading(true);
    setTab("risk");
    analyzeRisk(tender.tender_id)
      .then((r) => setRisk(r.data))
      .finally(() => setRiskLoading(false));
  };

  const handleCaseStudy = async () => {
    setCaseStudyLoading(true);
    setTab("case-study");
    try {
      const response = await fetch("http://localhost:8000/api/analytics/case-study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tender_id: tender.tender_id })
      });
      const data = await response.json();
      if (response.ok) {
        setCaseStudy(data);
      } else {
        setCaseStudy({ past_insights: "Error fetching data", recommended_bid_range: "N/A", strategy_points: [] });
      }
    } catch (e) {
      setCaseStudy({ past_insights: "Network error", recommended_bid_range: "N/A", strategy_points: [] });
    } finally {
      setCaseStudyLoading(false);
    }
  };

  const handleCompliance = async () => {
    if (!complianceFile) return;
    setComplianceLoading(true);
    try {
      const formData = new FormData();
      formData.append("tender_id", tender.tender_id);
      formData.append("file", complianceFile);
      const response = await fetch("http://localhost:8000/api/ai/compliance-check", {
        method: "POST",
        body: formData
      });
      const data = await response.json();
      if (response.ok) {
        setComplianceResult(data);
      } else {
        setComplianceResult({ status: "Error", feedback: "Failed to verify compliance." });
      }
    } catch (e) {
      console.error(e);
      setComplianceResult({ status: "Error", feedback: "Network error." });
    } finally {
      setComplianceLoading(false);
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /><span>Loading tender...</span></div>;
  if (!tender) return <div className="loading-center">Tender not found</div>;

  const daysLeft = tender.days_left;

  return (
    <div className="page-content">
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 16 }}>
        <ArrowLeft size={15} />Back
      </button>

      {/* Header */}
      <div className="card glow" style={{ marginBottom: 24, padding: "32px 32px", background: "var(--bg-glass-dark)", borderColor: "var(--border-accent)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
          <div style={{ flex: 1, paddingRight: 20 }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              <span className={`badge badge-${tender.category?.toLowerCase()}`} style={{ background: "rgba(255,255,255,0.1)", color: "#fff" }}>{tender.category}</span>
              <span className={`badge badge-${tender.source_portal?.toLowerCase().replace(" ", "")}`} style={{ background: "rgba(255,255,255,0.1)", color: "#fff" }}>{tender.source_portal}</span>
              <span className="badge badge-active" style={{ background: "rgba(16,185,129,0.2)", color: "#10b981", borderColor: "rgba(16,185,129,0.3)" }}>{tender.status}</span>
            </div>
            <h1 style={{ fontSize: 26, fontWeight: 900, lineHeight: 1.3, marginBottom: 12, color: "#ffffff", letterSpacing: "-0.5px" }}>
              {tender.title?.length > 150 ? tender.title.substring(0, 150) + "..." : tender.title}
            </h1>
            <p style={{ fontSize: 14, color: "rgba(255,255,255,0.7)", display: "flex", alignItems: "center", gap: 7 }}><Landmark size={15} />{tender.department}</p>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", marginTop: 12 }}>
              Tender ID: <span style={{ color: "var(--accent-cyan)", fontFamily: "JetBrains Mono" }}>{tender.tender_id}</span>
            </div>
          </div>
          
          <div style={{ display: "flex", gap: 16 }}>
            <div style={{ background: "rgba(0,0,0,0.2)", padding: "16px 24px", borderRadius: 16, border: "1px solid rgba(255,255,255,0.05)", textAlign: "right", minWidth: 160 }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: "#10b981", lineHeight: 1 }}>₹{parseFloat(tender.budget_max || 0).toFixed(2)} Cr</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", marginTop: 6, textTransform: "uppercase", letterSpacing: 1 }}>Maximum Budget</div>
            </div>
            
            <div style={{ background: daysLeft < 15 ? "rgba(244,63,94,0.15)" : "rgba(16,185,129,0.15)", padding: "16px 24px", borderRadius: 16, border: `1px solid ${daysLeft < 15 ? 'rgba(244,63,94,0.3)' : 'rgba(16,185,129,0.3)'}`, textAlign: "center", minWidth: 110 }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: daysLeft < 15 ? "#fb7185" : "#10b981", lineHeight: 1 }}>{daysLeft}d</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", marginTop: 6, textTransform: "uppercase", letterSpacing: 1 }}>Days Left</div>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 28, paddingTop: 20, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <button className="btn btn-primary btn-sm" onClick={handleSummarize}><Sparkles size={14} />AI Summary</button>
          <button className="btn btn-secondary btn-sm" style={{ background: "rgba(255,255,255,0.1)", color: "#fff", border: "none" }} onClick={handleRisk}><ShieldAlert size={14} />Risk Analysis</button>
          <button className="btn btn-secondary btn-sm" style={{ background: "rgba(255,255,255,0.1)", color: "#fff", border: "none" }} onClick={handleCaseStudy}><Users size={14} />Case Studies</button>
          <button className="btn btn-secondary btn-sm" style={{ background: "rgba(255,255,255,0.1)", color: "#fff", border: "none" }} onClick={() => setTab("compliance")}><CheckCircle2 size={14} />Check Compliance</button>
          <button className="btn btn-secondary btn-sm" style={{ background: "rgba(255,255,255,0.1)", color: "#fff", border: "none" }} onClick={() => navigate("/agents", { state: { tenderId: tender.tender_id } })}><Users size={14} />Multi-Agent Analysis</button>
          <button className="btn btn-secondary btn-sm" style={{ background: "rgba(255,255,255,0.1)", color: "#fff", border: "none" }} onClick={() => navigate("/proposals", { state: { tenderId: tender.tender_id } })}><FilePenLine size={14} />Generate Proposal</button>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {["overview", "summary", "risk", "case-study", "compliance"].map((t) => (
          <button key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
            {t === "overview" ? "Overview" : t === "summary" ? "AI Summary" : t === "risk" ? "Risk Analysis" : t === "case-study" ? "Case Studies" : "Compliance Check"}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid-2">
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 14 }}>Key Details</h3>
              {[
                ["Location", tender.location],
                ["State", tender.state],
                ["EMD Amount", `₹${tender.emd_amount?.toLocaleString("en-IN")}`],
                ["Experience Required", `${tender.experience_required}+ years`],
                ["Competition Level", tender.competition_level],
                ["Budget Range", `₹${tender.budget_min} – ₹${tender.budget_max} Crore`],
              ].map(([label, value]) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                  <span style={{ color: "var(--text-muted)" }}>{label}</span>
                  <span style={{ fontWeight: 600 }}>{value}</span>
                </div>
              ))}
            </div>

            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>Required Certifications</h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {(tender.required_certifications || []).map((cert) => (
                  <span key={cert} className="badge badge-it">{cert}</span>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>Description</h3>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.7 }}>{tender.description}</p>
            </div>
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>Eligibility Criteria</h3>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.7 }}>{tender.eligibility_criteria}</p>
            </div>
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>Technical Requirements</h3>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.7 }}>{tender.technical_requirements}</p>
            </div>
          </div>
        </div>
      )}

      {tab === "summary" && (
        <div>
          {summaryLoading ? (
            <div className="loading-center"><div className="spinner" /><span>AI is reading the tender document...</span></div>
          ) : summary ? (
            <div className="grid-2">
              {Object.entries(summary).filter(([k]) => !["error"].includes(k)).map(([key, value]) => (
                <div key={key} className="card">
                  <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
                    {key.replace(/_/g, " ")}
                  </div>
                  <div style={{ fontSize: 14, color: "var(--text-primary)", fontWeight: Array.isArray(value) ? 400 : 600 }}>
                    {Array.isArray(value) ? value.map((v, i) => <div key={i} style={{ padding: "2px 0", color: "var(--text-secondary)" }}>• {v}</div>) : String(value)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon"></div>
              <div className="empty-state-title">Click "AI Summary" to generate</div>
            </div>
          )}
        </div>
      )}

      {tab === "risk" && (
        <div>
          {riskLoading ? (
            <div className="loading-center"><div className="spinner" /><span>Analyzing risks with AI...</span></div>
          ) : risk ? (
            <div>
              <div className="grid-3" style={{ marginBottom: 24 }}>
                <div className="card" style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 52, fontWeight: 900, color: risk.overall_risk_score> 70 ? "#f43f5e" : risk.overall_risk_score> 50 ? "#f59e0b" : "#10b981" }}>
                    {risk.overall_risk_score}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Overall Risk Score</div>
                </div>
                <div className="card" style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 28, fontWeight: 800 }}>{risk.risk_level}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Risk Level</div>
                </div>
                <div className="card" style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: risk.go_no_go === "Go" ? "#10b981" : risk.go_no_go?.includes("Caution") ? "#f59e0b" : "#f43f5e" }}>
                    {risk.go_no_go}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Recommendation</div>
                </div>
              </div>
              <div className="grid-2">
                {(risk.risks || []).map((r) => (
                  <div key={r.category} className="card">
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <span style={{ fontWeight: 600, fontSize: 14 }}>{r.category}</span>
                      <span className={`badge badge-${r.severity?.toLowerCase()}`}>{r.severity}</span>
                    </div>
                    <div style={{ marginBottom: 10 }}>
                      <div className="progress-bar-wrap">
                        <div className="progress-bar" style={{ width: `${r.score}%`, background: r.score> 70 ? "#f43f5e" : r.score> 50 ? "#f59e0b" : "#10b981" }} />
                      </div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4, textAlign: "right" }}>{r.score}/100</div>
                    </div>
                    <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>{r.description}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon"></div>
              <div className="empty-state-title">Click "Risk Analysis" to analyze</div>
            </div>
          )}
        </div>
      )}
      {tab === "case-study" && (
        <div>
          {caseStudyLoading ? (
            <div className="loading-center"><div className="spinner" /><span>Fetching historical bid data...</span></div>
          ) : caseStudy ? (
            <div className="card">
              <h3 style={{ fontSize: 18, marginBottom: 15, fontWeight: 700, display: "flex", gap: "10px", alignItems: "center" }}><Sparkles size={20} color="var(--accent)" /> AI Case Study & Strategy</h3>
              
              <div style={{ marginBottom: 20 }}>
                <h4 style={{ color: "var(--text-sec)", textTransform: "uppercase", fontSize: 12, marginBottom: 10 }}>Past Insights</h4>
                <p style={{ lineHeight: 1.6, color: "var(--text-main)" }}>{caseStudy.past_insights}</p>
              </div>

              <div style={{ marginBottom: 20 }}>
                <h4 style={{ color: "var(--text-sec)", textTransform: "uppercase", fontSize: 12, marginBottom: 10 }}>Recommended Bid Range</h4>
                <div style={{ fontSize: 24, fontWeight: 800, color: "var(--accent-cyan)" }}>{caseStudy.recommended_bid_range}</div>
              </div>

              <div>
                <h4 style={{ color: "var(--text-sec)", textTransform: "uppercase", fontSize: 12, marginBottom: 10 }}>Winning Strategy</h4>
                <ul style={{ paddingLeft: 20, color: "var(--text-main)", lineHeight: 1.6 }}>
                  {caseStudy.strategy_points?.map((sp, idx) => (
                    <li key={idx} style={{ marginBottom: 8 }}>{sp}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-title">Click "Case Studies" to retrieve past historical bids.</div>
            </div>
          )}
        </div>
      )}

      {tab === "compliance" && (
        <div className="card">
          <h3 style={{ fontSize: 18, marginBottom: 15, fontWeight: 700, display: "flex", gap: "10px", alignItems: "center" }}><CheckCircle2 size={20} color="var(--accent)" /> Compliance Document Checker</h3>
          <p style={{ color: "var(--text-sec)", marginBottom: 20 }}>Upload your company documents (e.g. ISO certification, Turnover statement) to instantly verify if they meet the exact eligibility criteria for this tender.</p>
          
          <div style={{ display: "flex", gap: "15px", marginBottom: "20px" }}>
            <input type="file" onChange={(e) => setComplianceFile(e.target.files[0])} className="input-field" style={{ flex: 1 }} />
            <button className="btn btn-primary" onClick={handleCompliance} disabled={!complianceFile || complianceLoading}>
              {complianceLoading ? "Checking..." : "Verify Compliance"}
            </button>
          </div>

          {complianceResult && (
            <div style={{ marginTop: 30, padding: 20, backgroundColor: "var(--bg-sec)", borderRadius: 12, border: "1px solid var(--border)" }}>
              <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 15, color: complianceResult.status === "Pass" ? "#10b981" : complianceResult.status === "Fail" ? "#f43f5e" : "#f59e0b" }}>
                Status: {complianceResult.status}
              </div>
              
              <p style={{ marginBottom: 20, color: "var(--text-main)", lineHeight: 1.5 }}>{complianceResult.feedback}</p>

              <div className="grid-2">
                <div>
                  <h4 style={{ color: "#10b981", marginBottom: 10 }}>Verified Requirements</h4>
                  <ul style={{ paddingLeft: 20, color: "var(--text-main)" }}>
                    {complianceResult.verified_elements?.map((el, i) => <li key={i}>{el}</li>)}
                  </ul>
                </div>
                <div>
                  <h4 style={{ color: "#f43f5e", marginBottom: 10 }}>Missing Requirements</h4>
                  <ul style={{ paddingLeft: 20, color: "var(--text-main)" }}>
                    {complianceResult.missing_elements?.map((el, i) => <li key={i}>{el}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
