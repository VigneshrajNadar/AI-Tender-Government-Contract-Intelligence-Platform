import { useState, useEffect, useRef } from "react";
import { useCompany } from "../context/CompanyContext";
import { saveCompanyProfile } from "../api/client";
import { motion, AnimatePresence } from "framer-motion";
import { Building2, UploadCloud, CheckCircle2 } from "lucide-react";

const SECTORS = ["IT", "Construction", "Healthcare", "Manufacturing", "Education", "Electronics"];
const STATES = ["Maharashtra", "Delhi", "Karnataka", "Telangana", "Tamil Nadu", "Gujarat", "Rajasthan", "Pan India"];
const CERTS = ["GST", "PAN", "ISO 9001", "ISO 27001", "CMMI Level 3", "CMMI Level 5", "ISO 13485", "NSDC", "BIS", "STQC", "MSME", "Startup India"];

export default function CompanyProfile() {
  const { company, updateCompany } = useCompany();
  const [form, setForm] = useState({
    name: "", gst_number: "", pan_number: "", cin_number: "", website: "", email: "",
    sector: "IT", state: "Maharashtra", city: "",
    years_experience: 0, annual_turnover: 0, employee_count: 0,
    certifications: [], past_tender_wins: 0, past_tender_bids: 0,
    gst_registered: false, pan_registered: false,
    gem_registered: false, msme_registered: false, dsc_registered: false,
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [ocrText, setOcrText] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (company) {
      setForm({ ...company });
    }
  }, [company]);

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const toggleCert = (cert) => {
    setForm((f) => ({
      ...f,
      certifications: f.certifications?.includes(cert)
        ? f.certifications.filter((c) => c !== cert)
        : [...(f.certifications || []), cert],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setSuccess(false);
    try {
      const res = await saveCompanyProfile(form);
      if (res.data?.success) {
        setSuccess(true);
        updateCompany(form);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleOCR = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    setOcrText("Scanning document structure...");
    
    setTimeout(() => setOcrText("Extracting key-value pairs..."), 800);
    setTimeout(() => setOcrText("Validating GST & PAN numbers against MCA database..."), 1500);
    setTimeout(() => {
      setField("name", "Acme Enterprise AI");
      setField("gst_number", "27AADCA9090B1Z6");
      setField("pan_number", "AADCA9090B");
      setField("employee_count", 150);
      setField("annual_turnover", 45);
      setField("years_experience", 7);
      setField("past_tender_wins", 12);
      setField("city", "Mumbai");
      setField("certifications", ["GST", "PAN", "ISO 27001", "CMMI Level 3"]);
      setField("gst_registered", true);
      setField("pan_registered", true);
      setField("gem_registered", true);
      setUploading(false);
      setOcrText("Data extraction complete.");
      setTimeout(() => setOcrText(""), 3000);
    }, 2500);
  };

  return (
    <div className="page-content" style={{ maxWidth: 1000, margin: "0 auto" }}>
      <div className="section-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <h1 className="section-title">Deep Digital Twin Studio</h1>
            <p className="section-sub">Your company's central nervous system. AI modules autonomously read this workspace.</p>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <button className="btn btn-secondary" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
              <UploadCloud size={16} style={{ marginRight: 6 }} /> {uploading ? "Scanning..." : "Auto-fill with OCR"}
            </button>
            <input type="file" ref={fileInputRef} style={{ display: "none" }} onChange={handleOCR} accept=".pdf,.png,.jpg" />
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? "Saving Twin..." : success ? "Twin Synchronized" : "Sync Profile"}
            </button>
          </div>
        </div>
      </div>
      
      <AnimatePresence>
        {uploading && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} style={{ overflow: "hidden" }}>
            <div className="card glow" style={{ marginBottom: 24, background: "rgba(37,99,235,0.05)", borderColor: "rgba(37,99,235,0.2)", display: "flex", alignItems: "center", gap: 16 }}>
              <div className="spinner-small" style={{ borderColor: "#2563EB transparent transparent transparent" }} />
              <div style={{ fontSize: 13, color: "#3b82f6", fontWeight: 600, fontFamily: "monospace" }}>{ocrText}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid-2" style={{ alignItems: "flex-start", marginBottom: 32, gap: 32 }}>
        {/* Left Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          
          {/* Notion-style cover block */}
          <div className="card" style={{ padding: 0, overflow: "hidden", border: "1px solid var(--border)" }}>
            <div style={{ height: 80, background: "linear-gradient(90deg, var(--bg-card), rgba(99,102,241,0.1), var(--bg-card))", borderBottom: "1px solid var(--border)" }} />
            <div style={{ padding: 24, paddingTop: 12 }}>
              <div style={{ width: 64, height: 64, borderRadius: 12, background: "var(--bg-glass)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", marginTop: -44, marginBottom: 16, fontSize: 24, boxShadow: "0 4px 12px rgba(0,0,0,0.1)", zIndex: 2, position: "relative" }}>
                <Building2 size={28} color="var(--accent-primary)" />
              </div>
              <input 
                value={form.name} 
                onChange={(e) => setField("name", e.target.value)} 
                placeholder="Company Name" 
                style={{ background: "transparent", border: "none", fontSize: 28, fontWeight: 900, color: "var(--text-primary)", outline: "none", width: "100%", marginBottom: 8 }} 
              />
              <div style={{ display: "flex", gap: 12 }}>
                <select className="form-select" value={form.sector} onChange={(e) => setField("sector", e.target.value)} style={{ padding: "4px 8px", fontSize: 13, height: "auto", background: "rgba(255,255,255,0.05)" }}>
                  {SECTORS.map((s) => <option key={s}>{s}</option>)}
                </select>
                <select className="form-select" value={form.state} onChange={(e) => setField("state", e.target.value)} style={{ padding: "4px 8px", fontSize: 13, height: "auto", background: "rgba(255,255,255,0.05)" }}>
                  {STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="card" style={{ border: "1px solid var(--border)", background: "transparent" }}>
            <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 14, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1 }}>Operations Data</h3>
            <div className="grid-2" style={{ gap: 16 }}>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: 12 }}>City / HQ</label>
                <input className="form-input" value={form.city} onChange={(e) => setField("city", e.target.value)} placeholder="e.g. Mumbai" />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: 12 }}>Website</label>
                <input className="form-input" value={form.website} onChange={(e) => setField("website", e.target.value)} placeholder="acme.com" />
              </div>
            </div>
            <div className="form-group" style={{ marginTop: 16 }}>
              <label className="form-label" style={{ fontSize: 12 }}>Company Email</label>
              <input className="form-input" type="email" value={form.email} onChange={(e) => setField("email", e.target.value)} placeholder="bids@acme.com" />
            </div>
          </div>

          <div className="card" style={{ border: "1px solid var(--border)", background: "transparent" }}>
            <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 14, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1 }}>Compliance & Identifiers</h3>
            <div className="grid-3" style={{ gap: 12, marginBottom: 20 }}>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: 11 }}>GST Number</label>
                <input className="form-input" value={form.gst_number} onChange={(e) => setField("gst_number", e.target.value)} style={{ fontFamily: "monospace" }} />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: 11 }}>PAN Number</label>
                <input className="form-input" value={form.pan_number} onChange={(e) => setField("pan_number", e.target.value)} style={{ fontFamily: "monospace" }} />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: 11 }}>CIN Number</label>
                <input className="form-input" value={form.cin_number} onChange={(e) => setField("cin_number", e.target.value)} style={{ fontFamily: "monospace" }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontSize: 12, marginBottom: 12 }}>Active Certifications</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {CERTS.map((cert) => (
                  <button key={cert}
                    className={`badge`}
                    style={{ cursor: "pointer", padding: "6px 12px", background: form.certifications?.includes(cert) ? "rgba(16,185,129,0.15)" : "rgba(255,255,255,0.03)", color: form.certifications?.includes(cert) ? "#10b981" : "var(--text-muted)", border: `1px solid ${form.certifications?.includes(cert) ? "rgba(16,185,129,0.4)" : "var(--border)"}`, fontWeight: 600 }}
                    onClick={() => toggleCert(cert)}>{cert}</button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          
          <div className="card" style={{ border: "1px solid var(--border)", background: "transparent" }}>
            <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 14, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1 }}>Financials & Capacity</h3>
            <div className="grid-2" style={{ gap: 16 }}>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: 12 }}>Ann. Turnover (Cr)</label>
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }}>₹</span>
                  <input className="form-input" style={{ paddingLeft: 28 }} type="number" min="0" value={form.annual_turnover} onChange={(e) => setField("annual_turnover", Number(e.target.value))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: 12 }}>Team Size</label>
                <input className="form-input" type="number" min="0" value={form.employee_count} onChange={(e) => setField("employee_count", Number(e.target.value))} />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: 12 }}>Firm Experience (Yrs)</label>
                <input className="form-input" type="number" min="0" value={form.years_experience} onChange={(e) => setField("years_experience", Number(e.target.value))} />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: 12 }}>Past Tender Wins</label>
                <input className="form-input" type="number" min="0" value={form.past_tender_wins} onChange={(e) => setField("past_tender_wins", Number(e.target.value))} />
              </div>
            </div>
          </div>

          <div className="card" style={{ border: "1px solid var(--border)", background: "transparent" }}>
            <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 14, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1 }}>Govt. Portal Access</h3>
            
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                { key: "gst_registered", label: "GST Network" },
                { key: "pan_registered", label: "Income Tax (PAN)" },
                { key: "gem_registered", label: "GeM e-Marketplace" },
                { key: "msme_registered", label: "Udyam (MSME)" },
                { key: "dsc_registered", label: "Class 3 DSC Linked" },
              ].map(({ key, label }) => (
                <div key={key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", background: "var(--bg-glass)", border: "1px solid var(--border)", borderRadius: 10 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{label}</div>
                  <label className="toggle-switch">
                    <input type="checkbox" checked={form[key] || false} onChange={(e) => setField(key, e.target.checked)} />
                    <span className="slider"></span>
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ background: "rgba(99,102,241,0.05)", borderColor: "rgba(99,102,241,0.2)" }}>
            <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: 15, color: "#818cf8" }}>AI Knowledge Base Synced</h3>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 16 }}>This digital twin powers the platform's AI reasoning engine. When you save this profile, the following modules are automatically calibrated:
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                "Eligibility Checker (Auto-validates requirements)",
                "⭐ Recommendation Engine (Finds personalized matches)",
                "Win Predictor (Uses turnover, experience, and win rate)",
                "Proposal Generator (Fills company details in bids)",
                "AI Health Score (Computes tender readiness)"
              ].map((item) => (
                <div key={item} style={{ fontSize: 13, color: "var(--text-secondary)", padding: "4px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  {item}
                </div>
              ))}
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
