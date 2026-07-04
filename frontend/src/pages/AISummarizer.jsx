import { useState } from "react";
import { uploadPDF, summarizeTender } from "../api/client";
import ReactMarkdown from "react-markdown";

export default function AISummarizer() {
  const [mode, setMode] = useState("id"); // "id" | "pdf"
  const [tenderId, setTenderId] = useState("");
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleIdSummarize = async () => {
    setLoading(true); setResult(null);
    summarizeTender(tenderId).then((r) => setResult(r.data)).finally(() => setLoading(false));
  };

  const handlePDFUpload = async () => {
    if (!file) return;
    setLoading(true); setResult(null);
    uploadPDF(file).then((r) => setResult(r.data)).finally(() => setLoading(false));
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped?.name.endsWith(".pdf")) setFile(dropped);
  };

  const SUMMARY_ICONS = { project:"📋", department:"🏢", budget:"💰", deadline:"⏳", experience_required:"📅", emd:"💵", location:"📍", category:"🏷️", key_requirements:"✅", eligibility_summary:"⚖️", risk_level:"🚨", tech_complexity:"⚙️", estimated_competitors:"👥", recommended_action:"🎯", compliance_overhead:"📋", summary:"📝" };

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">AI Tender Summarizer</h1>
        <p className="section-sub">Upload a 100-page PDF or enter a Tender ID — get a structured summary in seconds</p>
      </div>

      {/* Mode Toggle */}
      <div className="tabs" style={{ marginBottom: 24 }}>
        <button className={`tab ${mode === "id" ? "active" : ""}`} onClick={() => setMode("id")}>By Tender ID</button>
        <button className={`tab ${mode === "pdf" ? "active" : ""}`} onClick={() => setMode("pdf")}>Upload PDF</button>
      </div>

      <div className="grid-2" style={{ alignItems: "flex-start" }}>
        <div className="card">
          {mode === "id" ? (
            <>
              <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 15 }}>Summarize by Tender ID</h3>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="form-label">Tender ID</label>
                <input className="form-input" placeholder="e.g. GEM/2026/B/4521001" value={tenderId} onChange={(e) => setTenderId(e.target.value)} />
              </div>
              <button className="btn btn-primary" onClick={handleIdSummarize} disabled={loading || !tenderId} style={{ width: "100%" }}>
                {loading ? "Summarizing..." : "Generate AI Summary"}
              </button>
            </>
          ) : (
            <>
              <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 15 }}>Upload Tender PDF</h3>
              <div
                onDrop={handleDrop}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                style={{
                  border: `2px dashed ${dragOver ? "var(--accent-primary)" : "var(--border)"}`,
                  borderRadius: "var(--radius-lg)", padding: 40, textAlign: "center",
                  cursor: "pointer", transition: "all 0.2s", marginBottom: 16,
                  background: dragOver ? "rgba(99,102,241,0.05)" : "transparent",
                }}
                onClick={() => document.getElementById("pdf-input").click()}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>{file ? "" : ""}</div>
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>
                  {file ? file.name : "Drop PDF here or click to upload"}
                </div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "Supports: PDF up to 100 pages"}
                </div>
                <input id="pdf-input" type="file" accept=".pdf"hidden onChange={(e) => setFile(e.target.files[0])} />
              </div>
              {file && <button className="btn btn-primary" onClick={handlePDFUpload} disabled={loading} style={{ width: "100%" }}>
                {loading ? "Extracting & Summarizing..." : "Extract & Summarize"}
              </button>}
            </>
          )}
        </div>

        <div className="card" style={{ background: "var(--cyan-soft)", borderColor: "var(--cyan)" }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 15, color: "var(--cyan)" }}>What Gets Extracted</h3>
          {[
            ["📋", "Project full name and scope"],
            ["💰", "Min-max budget in ₹ Crore"],
            ["⏳", "Last date for submission"],
            ["👥", "Estimated Competitors count"],
            ["⚙️", "Technical Complexity & Risk"],
            ["🎯", "Recommended Strategy (Bid/Avoid)"],
            ["⚖️", "Key eligibility summary"],
          ].map(([icon, desc]) => (
            <div key={desc} style={{ display: "flex", gap: 10, padding: "7px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
              <span>{icon}</span>
              <span style={{ color: "var(--text-secondary)" }}>{desc}</span>
            </div>
          ))}
        </div>
      </div>

      {loading && (
        <div className="loading-center" style={{ marginTop: 32 }}>
          <div className="spinner" />
          <span>AI is reading the tender document with OCR + LLM...</span>
        </div>
      )}

      {result && !loading && (
        <div style={{ marginTop: 32 }}>
          <h2 style={{ fontWeight: 800, fontSize: 18, marginBottom: 20 }}>AI-Generated Summary</h2>
          {result.error && (
            <div className="card" style={{ background: "rgba(244,63,94,0.05)", borderColor: "rgba(244,63,94,0.2)", marginBottom: 16 }}>
              <p style={{ color: "#f43f5e", fontSize: 13 }}>Partial result: {result.error}</p>
            </div>
          )}
          <div className="grid-3" style={{ marginBottom: 24 }}>
            {Object.entries(result).filter(([k]) => k !== "error" && k !== "swot_analysis" && k !== "execution_roadmap" && k !== "budget_breakdown").map(([key, value]) => (
              <div key={key} className="card card-sm">
                <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
                  {SUMMARY_ICONS[key] || ""} {key.replace(/_/g, " ")}
                </div>
                <div style={{ fontSize: 14, color: "var(--text-primary)", fontWeight: Array.isArray(value) ? 400 : 600, lineHeight: 1.5 }}>
                  {Array.isArray(value)
                    ? value.slice(0,5).map((v, i) => <div key={i} style={{ color: "var(--text-secondary)", fontSize: 13, padding: "2px 0" }}>• {v}</div>)
                    : String(value)}
                </div>
              </div>
            ))}
          </div>

          {/* Deep Analytics Sections */}
          <div className="grid-2" style={{ alignItems: "start" }}>
            {/* SWOT Analysis */}
            {result.swot_analysis && (
              <div className="card">
                <h3 style={{ fontWeight: 800, fontSize: 15, marginBottom: 16 }}>SWOT Analysis</h3>
                <div className="grid-2" style={{ gap: 12 }}>
                  <div style={{ padding: 12, background: "rgba(16,185,129,0.05)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: "#10b981", marginBottom: 8 }}>Strengths</div>
                    <ul style={{ paddingLeft: 16, margin: 0, fontSize: 12, color: "var(--text-secondary)" }}>
                      {result.swot_analysis.strengths?.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                  <div style={{ padding: 12, background: "rgba(244,63,94,0.05)", border: "1px solid rgba(244,63,94,0.2)", borderRadius: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: "#f43f5e", marginBottom: 8 }}>Weaknesses</div>
                    <ul style={{ paddingLeft: 16, margin: 0, fontSize: 12, color: "var(--text-secondary)" }}>
                      {result.swot_analysis.weaknesses?.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                  <div style={{ padding: 12, background: "rgba(59,130,246,0.05)", border: "1px solid rgba(59,130,246,0.2)", borderRadius: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: "#3b82f6", marginBottom: 8 }}>Opportunities</div>
                    <ul style={{ paddingLeft: 16, margin: 0, fontSize: 12, color: "var(--text-secondary)" }}>
                      {result.swot_analysis.opportunities?.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                  <div style={{ padding: 12, background: "rgba(245,158,11,0.05)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: "#f59e0b", marginBottom: 8 }}>Threats</div>
                    <ul style={{ paddingLeft: 16, margin: 0, fontSize: 12, color: "var(--text-secondary)" }}>
                      {result.swot_analysis.threats?.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              {/* Budget Breakdown */}
              {result.budget_breakdown && (
                <div className="card">
                  <h3 style={{ fontWeight: 800, fontSize: 15, marginBottom: 16 }}>Budget Estimation Breakdown</h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {result.budget_breakdown.map((b, i) => (
                      <div key={i}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                          <span style={{ fontWeight: 600 }}>{b.component}</span>
                          <span style={{ color: "var(--text-muted)" }}>{b.estimated_pct}%</span>
                        </div>
                        <div style={{ width: "100%", height: 6, background: "rgba(255,255,255,0.05)", borderRadius: 3, overflow: "hidden" }}>
                          <div style={{ width: `${b.estimated_pct}%`, height: "100%", background: "var(--accent-primary)" }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Execution Roadmap */}
              {result.execution_roadmap && (
                <div className="card">
                  <h3 style={{ fontWeight: 800, fontSize: 15, marginBottom: 16 }}>Execution Roadmap</h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: 16, position: "relative" }}>
                    <div style={{ position: "absolute", left: 11, top: 10, bottom: 10, width: 2, background: "var(--border)" }} />
                    {result.execution_roadmap.map((step, i) => (
                      <div key={i} style={{ display: "flex", gap: 16, position: "relative" }}>
                        <div style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--bg-card)", border: "2px solid var(--accent-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 800, color: "var(--accent-primary)", zIndex: 1 }}>
                          {i + 1}
                        </div>
                        <div style={{ flex: 1, paddingBottom: 16 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
                            <div style={{ fontWeight: 700, fontSize: 14 }}>{step.phase}</div>
                            <div style={{ fontSize: 11, color: "#818cf8", fontWeight: 600 }}>{step.duration}</div>
                          </div>
                          <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{step.key_deliverables}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
