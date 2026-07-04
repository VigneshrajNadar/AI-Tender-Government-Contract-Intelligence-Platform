import { useState } from "react";
import { generateProposal } from "../api/client";
import { useLocation } from "react-router-dom";
import { useCompany } from "../context/CompanyContext";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion, AnimatePresence } from "framer-motion";

const SECTIONS = [
  { num: "01", title: "Executive Summary", icon: "ES" },
  { num: "02", title: "Understanding of Requirements", icon: "UR" },
  { num: "03", title: "Technical Approach & Methodology", icon: "TA" },
  { num: "04", title: "Project Plan & Timeline", icon: "PP" },
  { num: "05", title: "Team Composition & CVs", icon: "TC" },
  { num: "06", title: "Past Experience & References", icon: "PE" },
  { num: "07", title: "Quality Assurance Plan", icon: "QA" },
  { num: "08", title: "Commercial Summary", icon: "CS" },
  { num: "09", title: "Cover Letter", icon: "CL" },
];

import { FileText, CheckCircle2 } from "lucide-react";

export default function ProposalGenerator() {
  const location = useLocation();
  const { company, hasProfile, getAIProfile } = useCompany();
  const [tenderId, setTenderId] = useState(location.state?.tenderId || "");
  const [loading, setLoading] = useState(false);
  const [proposalText, setProposalText] = useState(null);
  const [tenderTitle, setTenderTitle] = useState(null);
  const [error, setError] = useState(null);

  const handleGenerate = async () => {
    if (!hasProfile || !tenderId.trim()) return;
    setLoading(true);
    setProposalText(null);
    setTenderTitle(null);
    setError(null);

    try {
      const r = await generateProposal(tenderId.trim(), getAIProfile());
      const data = r.data;

      // Handle both shapes: {proposal, tender_title} OR plain string
      if (data && typeof data === "object") {
        const text = data.proposal || data.content || data.text || JSON.stringify(data);
        setProposalText(text);
        setTenderTitle(data.tender_title || null);
      } else if (typeof data === "string") {
        setProposalText(data);
      } else {
        setError("Received an unexpected response from the server. Please try again.");
      }
    } catch (e) {
      const msg = e?.response?.data?.detail || e?.message || "Unknown error";
      setError(`Failed to generate proposal: ${msg}`);
      console.error("Proposal generation error:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!proposalText) return;
    const blob = new Blob([proposalText], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `proposal_${tenderId}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div className="page-content" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <div className="section-header">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)", display: "flex", alignItems: "center", justifyContent: "center", color: "#8b5cf6" }}>
            <FileText size={22} />
          </div>
          <div>
            <h1 className="section-title" style={{ marginBottom: 2 }}>AI Proposal Generator</h1>
            <p className="section-sub">Generate complete 9-section technical proposals using LLM — ready to submit</p>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: "flex-start", marginBottom: 32 }}>
        {/* Config Card */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 15 }}>Configuration</h3>

          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Tender ID</label>
            <input
              className="form-input" placeholder="e.g. GEM/2026/B/4521001" value={tenderId}
              onChange={(e) => setTenderId(e.target.value)} />
          </div>

          <div style={{
            background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.2)",
            borderRadius: "var(--radius-md)", padding: 16, marginBottom: 20,
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--accent-primary)" }}>Digital Profile Synced</div>
              {hasProfile && <span style={{ fontSize: 16 }}></span>}
            </div>
            {hasProfile ? (
              <p style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.5 }}>Your company profile <strong>({company?.name})</strong>is linked. AI will inject your team size, certifications, and past project portfolio.
              </p>
            ) : (
              <p style={{ fontSize: 12, color: "#f59e0b", lineHeight: 1.5 }}>Setup your Company Profile first to automatically inject your details into the proposal.
              </p>
            )}
          </div>

          <button
            className="btn btn-primary" onClick={handleGenerate}
            disabled={loading || !tenderId.trim() || !hasProfile}
            style={{ width: "100%", height: 48 }}>
            {loading
              ? <><span className="spinner spinner-sm" style={{ marginRight: 8 }} />Writing Proposal (30–60s)…</>
              : "Generate Full Proposal"}
          </button>

          {error && (
            <div style={{ marginTop: 16, padding: "12px 16px", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 10, fontSize: 13, color: "#fca5a5", lineHeight: 1.5 }}>
               {error}
            </div>
          )}
        </div>

        {/* Sections Overview Card */}
        <div className="card" style={{ background: "rgba(139,92,246,0.05)", borderColor: "rgba(139,92,246,0.2)" }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 15, color: "#8b5cf6" }}>Sections Generated</h3>
          {SECTIONS.map((s, i) => (
            <div key={s.num} style={{
              display: "flex", alignItems: "center", gap: 10, padding: "9px 0",
              borderBottom: i < SECTIONS.length - 1 ? "1px solid var(--border)" : "none",
              fontSize: 13, color: "var(--text-secondary)",
            }}>
              <span style={{ color: "#10b981", fontWeight: 700, fontSize: 12, minWidth: 22 }}>{s.num}</span>
              <span>{s.icon}</span>
              <span>{s.title}</span>
              {proposalText && <span style={{ marginLeft: "auto", color: "#10b981" }}></span>}
            </div>
          ))}
          <div style={{ marginTop: 12, fontSize: 11, color: "var(--text-muted)" }}>Powered by Llama 3.1-70B via OpenRouter API
          </div>
        </div>
      </div>

      {/* Loading State */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="card" style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: 60, gap: 16, background: "rgba(139,92,246,0.04)" }}>
            <div className="spinner" style={{ width: 36, height: 36, borderTopColor: "#8b5cf6" }} />
            <div style={{ fontWeight: 700, fontSize: 16 }}>Llama 3.1-70B is writing your proposal…</div>
            <div style={{ color: "var(--text-muted)", fontSize: 13 }}>Generating 9 sections — Executive Summary, Methodology, Timeline, Team CVs, and more</div>
            <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
              {SECTIONS.map((s, i) => (
                <motion.div
                  key={s.num}
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.18 }}
                  style={{ width: 8, height: 8, borderRadius: 4, background: "#8b5cf6" }} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result */}
      <AnimatePresence>
        {proposalText && !loading && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
              <div>
                <h3 style={{ fontWeight: 800, marginBottom: 4 }}>Generated Proposal</h3>
                {tenderTitle && <div style={{ fontSize: 13, color: "var(--text-muted)" }}>For: {tenderTitle}</div>}
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn btn-primary btn-sm" onClick={handleDownload}>⬇ Download .md</button>
                <button className="btn btn-secondary btn-sm" onClick={() => navigator.clipboard.writeText(proposalText)}>Copy</button>
                <button className="btn btn-secondary btn-sm" onClick={() => { setProposalText(null); setTenderTitle(null); }}>Clear</button>
              </div>
            </div>
            <div className="prose" style={{
              maxHeight: 700, overflowY: "auto", paddingRight: 8,
              lineHeight: 1.75, fontSize: 14, color: "var(--text-primary)"
            }}>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{proposalText}</ReactMarkdown>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
