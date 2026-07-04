import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from "recharts";
import { useCompany } from "../context/CompanyContext";
import { getTenders } from "../api/client";
import axios from "axios";

const API = "http://localhost:8000/api/advanced";

const DIM_ICONS = {
  certifications: "", experience: "", annual_turnover: "", emd_capacity: "",
  sector_match: "", gst_compliance: "", pan_compliance: "", gem_registration: "",
  msme_registration: "", past_performance: "", employee_strength: "",
  dsc_status: "", location_match: "", financial_solvency: "", bg_capacity: "",
};
const DIM_LABELS = {
  certifications: "Certifications", experience: "Experience", annual_turnover: "Turnover PQ",
  emd_capacity: "EMD Capacity", sector_match: "Sector Match", gst_compliance: "GST",
  pan_compliance: "PAN", gem_registration: "GeM Portal", msme_registration: "MSME",
  past_performance: "Past Performance", employee_strength: "Team Strength",
  dsc_status: "DSC Status", location_match: "Location", financial_solvency: "Solvency",
  bg_capacity: "Bank Guarantee",
};
const scoreColor = (s) => s>= 80 ? "#10b981" : s>= 55 ? "#f59e0b" : "#f43f5e";
const priorityColor = { Critical: "#f43f5e", High: "#f97316", Medium: "#f59e0b", Low: "#10b981" };

export default function CapabilityGap() {
  const { company } = useCompany();
  const [tenders, setTenders] = useState([]);
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    getTenders({ limit: 25 }).then((r) => setTenders(r.data.tenders || []));
  }, []);

  const analyze = async () => {
    if (!selected || !company) return;
    setLoading(true);
    try {
      const r = await axios.post(`${API}/capability-gap`, {
        tender_id: String(selected.id || selected.tender_id),
        company_profile: company,
      });
      setResult(r.data);
      setActiveTab("overview");
    } finally { setLoading(false); }
  };

  const dims = result ? Object.entries(result.dimensions) : [];
  const radarData = dims.map(([key, dim]) => ({
    subject: DIM_LABELS[key] || key,
    score: dim.score,
    fullMark: 100,
  }));

  const checklistDone = result?.compliance_checklist?.filter((c) => c.status === "done").length || 0;
  const checklistTotal = result?.compliance_checklist?.length || 0;

  return (
    <div className="page-content">
      <div className="section-header">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}></div>
          <div>
            <h1 className="section-title" style={{ marginBottom: 2 }}>Capability Gap Analyzer</h1>
            <p className="section-sub">15 real-world Indian tender eligibility dimensions · compliance checklist · strategic win tips</p>
          </div>
        </div>
      </div>

      {!company && (
        <div className="alert alert-warning" style={{ marginBottom: 20 }}>Please set up your Company Profile first (sidebar → Company Profile) to use gap analysis.
        </div>
      )}

      <div className="grid-2" style={{ gap: 24, alignItems: "start" }}>
        {/* Left — Tender Selection */}
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--border)", fontWeight: 700, fontSize: 14 }}>Select Tender to Analyze
          </div>
          <div style={{ maxHeight: 420, overflowY: "auto" }}>
            {tenders.map((t) => (
              <div
                key={t.id}
                onClick={() => setSelected(t)}
                style={{
                  padding: "12px 16px", cursor: "pointer",
                  borderBottom: "1px solid var(--border)",
                  background: selected?.id === t.id ? "rgba(245,158,11,0.07)" : "transparent",
                  borderLeft: selected?.id === t.id ? "3px solid #f59e0b" : "3px solid transparent",
                  transition: "all 0.15s",
                }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 5, lineHeight: 1.35 }}>
                  {t.title?.slice(0, 62)}…
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <span className={`badge badge-${t.category?.toLowerCase()}`}>{t.category}</span>
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}> ₹{t.budget_max} Cr</span>
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}> {t.experience_required}yr exp req</span>
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}> {t.state}</span>
                </div>
              </div>
            ))}
          </div>
          <div style={{ padding: 14, borderTop: "1px solid var(--border)" }}>
            <button
              className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}
              disabled={!selected || !company || loading}
              onClick={analyze}>
              {loading
                ? <><span className="spinner spinner-sm" />Analyzing 15 dimensions…</>
                : "Analyze Capability Gap"}
            </button>
          </div>
        </div>

        {/* Right — Results */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {!result && (
            <div className="card" style={{ textAlign: "center", minHeight: 300, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
              <div style={{ fontSize: 48 }}></div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>Select a tender and click Analyze</div>
              <div style={{ color: "var(--text-muted)", fontSize: 13, maxWidth: 300, lineHeight: 1.6 }}>AI checks 15 real-world criteria: GST, PAN, GeM, MSME, certifications, EMD, turnover, experience, DSC, BG capacity, and more
              </div>
            </div>
          )}

          {result && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {/* Score Hero */}
              <div className="card" style={{
                background: `linear-gradient(135deg, ${scoreColor(result.current_eligibility)}10, var(--bg-card))`,
                borderColor: `${scoreColor(result.current_eligibility)}25`,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.7 }}>Current Eligibility</div>
                    <div style={{ fontSize: 56, fontWeight: 900, color: scoreColor(result.current_eligibility), lineHeight: 1, letterSpacing: -2 }}>
                      {result.current_eligibility}%
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <span className={`badge ${result.verdict === "Eligible" ? "badge-success" : result.verdict === "Partially Eligible" ? "badge-warning" : "badge-error"}`} style={{ fontSize: 12, padding: "4px 12px" }}>
                        {result.verdict}
                      </span>
                    </div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.7 }}>After All Improvements</div>
                    <div style={{ fontSize: 42, fontWeight: 900, color: "#10b981", lineHeight: 1, letterSpacing: -1 }}>
                      {result.projected_eligibility}%
                    </div>
                    <div style={{ fontSize: 12, color: "#10b981", marginTop: 6, fontWeight: 700 }}>
                      +{result.eligibility_gain} points uplift
                    </div>
                  </div>
                </div>
                <div className="progress-bar" style={{ height: 8 }}>
                  <div className="progress-fill" style={{ width: `${result.current_eligibility}%`, background: scoreColor(result.current_eligibility), borderRadius: 4 }} />
                </div>
                {/* Quick Stats */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 14 }}>
                  <div style={{ textAlign: "center", padding: "8px 0" }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "#10b981" }}>{result.gaps.has_certifications.length}</div>
                    <div style={{ fontSize: 10, color: "var(--text-muted)" }}>Certs Met</div>
                  </div>
                  <div style={{ textAlign: "center", padding: "8px 0", borderLeft: "1px solid var(--border)", borderRight: "1px solid var(--border)" }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: result.gaps.missing_certifications.length> 0 ? "#f43f5e" : "#10b981" }}>
                      {result.gaps.missing_certifications.length}
                    </div>
                    <div style={{ fontSize: 10, color: "var(--text-muted)" }}>Certs Missing</div>
                  </div>
                  <div style={{ textAlign: "center", padding: "8px 0" }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "#6366f1" }}>{result.gaps.experience_gap_years}yr</div>
                    <div style={{ fontSize: 10, color: "var(--text-muted)" }}>Exp Gap</div>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="tabs">
                {["overview", "checklist", "roadmap", "tips"].map((t) => (
                  <button key={t} className={`tab ${activeTab === t ? "active" : ""}`} onClick={() => setActiveTab(t)}>
                    {t === "overview" ? " 15 Metrics" : t === "checklist" ? ` Compliance (${checklistDone}/${checklistTotal})` : t === "roadmap" ? ` Roadmap (${result.roadmap.length})` : "Win Tips"}
                  </button>
                ))}
              </div>

              {/* Overview — 15 Dimension Grid */}
              {activeTab === "overview" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {/* Radar */}
                  <div className="card">
                    <div style={{ fontWeight: 700, marginBottom: 4, fontSize: 13 }}>Capability Radar — 15 Dimensions</div>
                    <ResponsiveContainer width="100%" height={240}>
                      <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="72%">
                        <PolarGrid stroke="rgba(255,255,255,0.06)" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: "var(--text-muted)", fontSize: 8 }} />
                        <Radar name="Current" dataKey="score" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.15} strokeWidth={2} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Metric Cards */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    {dims.map(([key, dim]) => (
                      <div key={key} style={{
                        padding: "10px 12px", borderRadius: 10,
                        background: "rgba(255,255,255,0.03)",
                        border: `1px solid ${scoreColor(dim.score)}18`,
                      }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                            <span style={{ fontSize: 14 }}>{DIM_ICONS[key] || ""}</span>
                            <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-secondary)" }}>{DIM_LABELS[key] || key}</span>
                          </div>
                          <span style={{ fontSize: 13, fontWeight: 800, color: scoreColor(dim.score) }}>{dim.score}%</span>
                        </div>
                        <div className="progress-bar" style={{ height: 4 }}>
                          <div className="progress-fill" style={{ width: `${dim.score}%`, background: scoreColor(dim.score) }} />
                        </div>
                        <div style={{ fontSize: 9, color: "var(--text-muted)", marginTop: 3 }}>Weight: {dim.weight}%</div>
                      </div>
                    ))}
                  </div>

                  {/* EMD/BG Summary */}
                  <div className="card" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4 }}>EMD Required</div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: result.gaps.emd_affordable ? "#10b981" : "#f43f5e" }}>
                        ₹{result.gaps.emd_amount_cr} Cr
                      </div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                        {result.gaps.msme_exempt_from_emd ? "MSME EMD Exempt!" : result.gaps.emd_affordable ? "Within capacity" : "May need BG"}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4 }}>BG Required (5%)</div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: result.gaps.bg_capacity_cr>= result.gaps.bg_required_cr ? "#10b981" : "#f43f5e" }}>
                        ₹{result.gaps.bg_required_cr} Cr
                      </div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Your capacity: ₹{result.gaps.bg_capacity_cr} Cr
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Compliance Checklist */}
              {activeTab === "checklist" && (
                <div className="card">
                  <div style={{ fontWeight: 700, marginBottom: 14 }}>Pre-Bid Compliance Checklist
                    <span style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 400, marginLeft: 8 }}>
                      ({checklistDone}/{checklistTotal} done)
                    </span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {result.compliance_checklist.map((item, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                        style={{
                          padding: "11px 14px", borderRadius: 10,
                          background: item.status === "done" ? "rgba(16,185,129,0.06)" : item.status === "partial" ? "rgba(245,158,11,0.06)" : "rgba(244,63,94,0.06)",
                          border: `1px solid ${item.status === "done" ? "rgba(16,185,129,0.2)" : item.status === "partial" ? "rgba(245,158,11,0.2)" : "rgba(244,63,94,0.2)"}`,
                          display: "flex", alignItems: "flex-start", gap: 12,
                        }}>
                        <span style={{ fontSize: 18, flexShrink: 0, marginTop: 1 }}>
                          {item.status === "done" ? "" : item.status === "partial" ? "" : ""}
                        </span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 2 }}>{item.item}</div>
                          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{item.impact}</div>
                        </div>
                        {item.critical && (
                          <span className="badge badge-error" style={{ fontSize: 9, flexShrink: 0 }}>CRITICAL</span>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Roadmap */}
              {activeTab === "roadmap" && (
                <div className="card">
                  <div style={{ fontWeight: 700, marginBottom: 14 }}>Prioritized Action Roadmap</div>
                  {result.roadmap.length === 0 ? (
                    <div style={{ textAlign: "center", padding: 24, color: "var(--text-muted)" }}>
                      <div style={{ fontSize: 32, marginBottom: 8 }}></div>No major gaps found! Focus on competitive pricing.
                    </div>
                  ) : (
                    result.roadmap.map((step, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                        style={{ padding: "12px 14px", marginBottom: 10, borderRadius: 10, background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                          <div style={{ fontWeight: 700, fontSize: 13, flex: 1 }}>
                            <span style={{ color: "var(--accent-primary)", marginRight: 6 }}>Step {i + 1}.</span>
                            {step.action}
                          </div>
                          <span style={{ fontSize: 10, padding: "3px 8px", borderRadius: 999, background: `${priorityColor[step.priority]}20`, color: priorityColor[step.priority], border: `1px solid ${priorityColor[step.priority]}30`, flexShrink: 0, fontWeight: 700, marginLeft: 8 }}>
                            {step.priority}
                          </span>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                            <span style={{ display: "block", fontWeight: 600, color: "#10b981", marginBottom: 1 }}>Impact</span>
                            {step.impact}
                          </div>
                          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                            <span style={{ display: "block", fontWeight: 600, color: "#6366f1", marginBottom: 1 }}>⏱ Timeline</span>
                            {step.timeline}
                          </div>
                          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                            <span style={{ display: "block", fontWeight: 600, color: "#f59e0b", marginBottom: 1 }}>Cost</span>
                            {step.cost_estimate}
                          </div>
                        </div>
                        {step.category && (
                          <div style={{ marginTop: 6 }}>
                            <span className="badge badge-it" style={{ fontSize: 9 }}>{step.category}</span>
                          </div>
                        )}
                      </motion.div>
                    ))
                  )}
                </div>
              )}

              {/* Strategic Tips */}
              {activeTab === "tips" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div className="card" style={{ borderColor: "rgba(245,158,11,0.2)" }}>
                    <div style={{ fontWeight: 700, marginBottom: 14, color: "#f59e0b" }}>Strategic Win Tips</div>
                    {result.strategic_tips.map((tip, i) => (
                      <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                        style={{ padding: "11px 14px", marginBottom: 8, borderRadius: 10, background: "rgba(245,158,11,0.04)", border: "1px solid rgba(245,158,11,0.12)", fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                        {tip}
                      </motion.div>
                    ))}
                  </div>

                  {/* Company vs Tender Summary */}
                  <div className="card">
                    <div style={{ fontWeight: 700, marginBottom: 12 }}>Match Summary</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                      <div>
                        <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", marginBottom: 8 }}>Your Company</div>
                        {[
                          ["Turnover", `₹${result.company_summary.turnover_cr} Cr`],
                          ["Experience", `${result.company_summary.experience_yrs} yrs`],
                          ["Win Rate", `${result.company_summary.win_rate_pct}%`],
                          ["MSME", result.company_summary.msme ? "Yes" : "No"],
                          ["GeM Registered", result.company_summary.gem ? "Yes" : "No"],
                        ].map(([k, v]) => (
                          <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid var(--border)", fontSize: 12 }}>
                            <span style={{ color: "var(--text-muted)" }}>{k}</span>
                            <span style={{ fontWeight: 600 }}>{v}</span>
                          </div>
                        ))}
                      </div>
                      <div>
                        <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", marginBottom: 8 }}>Tender Requires</div>
                        {[
                          ["Budget", `₹${result.tender_summary.budget_cr} Cr`],
                          ["Experience", `${result.tender_summary.experience_required} yrs`],
                          ["EMD", `₹${result.tender_summary.emd_cr} Cr`],
                          ["Category", result.tender_summary.category],
                          ["State", result.tender_summary.state || "Pan India"],
                        ].map(([k, v]) => (
                          <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid var(--border)", fontSize: 12 }}>
                            <span style={{ color: "var(--text-muted)" }}>{k}</span>
                            <span style={{ fontWeight: 600, color: "var(--accent-primary)" }}>{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Missing Certs */}
                  {result.gaps.missing_certifications.length> 0 && (
                    <div className="card" style={{ borderColor: "rgba(244,63,94,0.2)" }}>
                      <div style={{ fontWeight: 700, marginBottom: 10, color: "#f87171" }}>Missing Certifications</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {result.gaps.missing_certifications.map((c) => (
                          <span key={c} className="badge badge-error" style={{ fontSize: 12 }}>{c}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {result.gaps.has_certifications.length> 0 && (
                    <div className="card" style={{ borderColor: "rgba(16,185,129,0.2)" }}>
                      <div style={{ fontWeight: 700, marginBottom: 10, color: "#34d399" }}>Certifications You Have</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {result.gaps.has_certifications.map((c) => (
                          <span key={c} className="badge badge-success" style={{ fontSize: 12 }}>{c}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
