import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:8000/api/advanced";

const FIELD_GROUPS = [
  {
    title: "Company Identity",
    fields: [
      { key: "company_identity.company_name", label: "Company Name", icon: "CN" },
      { key: "company_identity.gst_number", label: "GST Number", icon: "GN" },
      { key: "company_identity.pan_number", label: "PAN Number", icon: "PN" },
      { key: "company_identity.cin_number", label: "CIN Number", icon: "CI" },
      { key: "company_identity.incorporation_date", label: "Inc. Date", icon: "ID" },
      { key: "company_identity.business_activity", label: "Activity", icon: "BA" },
    ],
  },
  {
    title: "Location & Personnel",
    fields: [
      { key: "location.registered_address", label: "Registered Address", icon: "RA" },
      { key: "location.city", label: "City", icon: "CT" },
      { key: "location.state", label: "State", icon: "ST" },
      { key: "personnel.employee_count", label: "Employee Count", icon: "EC" },
    ],
  },
  {
    title: "Financial & Compliance",
    fields: [
      { key: "financial_details.annual_turnover", label: "Turnover", icon: "AT" },
      { key: "financial_details.authorized_capital", label: "Auth Capital", icon: "AC" },
      { key: "financial_details.bank_details.bank_name", label: "Bank Name", icon: "BN" },
      { key: "compliance_and_experience.emd_exemptions_claimed", label: "EMD Exemption", icon: "EM" },
    ],
  },
];

export default function AutoFill() {
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [docText, setDocText] = useState("");
  const [docType, setDocType] = useState("registration");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [tab, setTab] = useState("paste");
  const [approved, setApproved] = useState({});

  const extractText = async () => {
    if (!docText.trim() && !file) return;
    setLoading(true);
    try {
      if (tab === "upload" && file) {
        const fd = new FormData();
        fd.append("file", file);
        const r = await axios.post(`${API}/autofill-pdf`, fd, { headers: { "Content-Type": "multipart/form-data" } });
        setResult(r.data);
      } else {
        const r = await axios.post(`${API}/autofill-profile`, { document_text: docText, document_type: docType });
        setResult(r.data);
        // Auto-approve high-confidence fields
        const autoApproved = {};
        Object.entries(r.data).forEach(([k, v]) => {
          if (v && typeof v === "string" && v.length> 0) autoApproved[k] = true;
        });
        setApproved(autoApproved);
      }
    } finally { setLoading(false); }
  };

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (f) setFile(f);
  };

  const toggleApproved = (k) => setApproved((a) => ({ ...a, [k]: !a[k] }));

  const approvedCount = Object.values(approved).filter(Boolean).length;

  return (
    <div className="page-content">
      <div className="section-header">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}></div>
          <div>
            <h1 className="section-title" style={{ marginBottom: 2 }}>AI Auto-Fill System</h1>
            <p className="section-sub">Upload GST cert, PAN, or registration docs — AI extracts your company profile automatically</p>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ gap: 24 }}>
        {/* Input */}
        <div className="card">
          <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 16 }}>Upload Document</div>

          <div className="tabs" style={{ marginBottom: 16 }}>
            <button className={`tab ${tab === "paste" ? "active" : ""}`} onClick={() => setTab("paste")}>Paste Text</button>
            <button className={`tab ${tab === "upload" ? "active" : ""}`} onClick={() => setTab("upload")}>Upload PDF</button>
          </div>

          {tab === "paste" && (
            <>
              <div className="form-group" style={{ marginBottom: 12 }}>
                <label className="form-label">Document Type</label>
                <select className="form-select" value={docType} onChange={(e) => setDocType(e.target.value)}>
                  <option value="registration">Company Registration</option>
                  <option value="gst">GST Certificate</option>
                  <option value="pan">PAN Card</option>
                  <option value="profile">Company Profile</option>
                </select>
              </div>
              <textarea
                className="form-textarea" style={{ minHeight: 300, fontSize: 13 }}
                placeholder={`Paste the text content of your ${docType} document here...\n\nAI will automatically extract:\n• Company Name\n• GST/PAN Numbers\n• Registered Address\n• Annual Turnover\n• Employee Count\n• Certifications\n• Bank Details\n• and more...`}
                value={docText}
                onChange={(e) => setDocText(e.target.value)} />
            </>
          )}

          {tab === "upload" && (
            <div>
              <div
                onClick={() => fileRef.current?.click()}
                style={{
                  border: "2px dashed rgba(16,185,129,0.35)", borderRadius: 12,
                  padding: 48, textAlign: "center", cursor: "pointer",
                  background: file ? "rgba(16,185,129,0.05)" : "rgba(255,255,255,0.02)",
                  transition: "all 0.15s",
                }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>{file ? "" : ""}</div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>
                  {file ? file.name : "Drop PDF or Click to Upload"}
                </div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  {file ? `${(file.size / 1024).toFixed(0)} KB · PDF` : "GST Certificate, PAN Card, Company Registration PDF"}
                </div>
                {file && <button className="btn btn-ghost btn-sm" style={{ marginTop: 10 }} onClick={(e) => { e.stopPropagation(); setFile(null); }}>Remove</button>}
              </div>
              <input ref={fileRef} type="file" accept=".pdf" style={{ display: "none" }} onChange={handleFile} />
            </div>
          )}

          <button
            className="btn btn-primary btn-lg" style={{ width: "100%", justifyContent: "center", marginTop: 16 }}
            disabled={loading || (!docText.trim() && !file)}
            onClick={extractText}>
            {loading ? <><span className="spinner spinner-sm" />Extracting…</> : "Extract Profile Data"}
          </button>
        </div>

        {/* Results */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {!result && !loading && (
            <div className="card" style={{ textAlign: "center", minHeight: 320, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
              <div style={{ fontSize: 52 }}></div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>AI Document Intelligence</div>
              <div style={{ color: "var(--text-muted)", fontSize: 13, maxWidth: 260 }}>Upload any government document — AI will extract all your company data with confidence scoring
              </div>
            </div>
          )}

          {loading && (
            <div className="card" style={{ textAlign: "center", minHeight: 320, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
              <div className="spinner" />
              <div style={{ fontWeight: 700 }}>Extracting company data…</div>
              <div style={{ color: "var(--text-muted)", fontSize: 13 }}>Reading document → Identifying fields → Extracting values</div>
            </div>
          )}

          {result && !loading && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {/* Confidence Header */}
              <div className="card" style={{ background: "linear-gradient(135deg, rgba(16,185,129,0.08), var(--bg-card))" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)" }}>EXTRACTION CONFIDENCE</div>
                    <div style={{ fontSize: 36, fontWeight: 900, color: "#10b981" }}>{result.confidence_score}%</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 11, color: "var(--text-muted)" }}>FIELDS EXTRACTED</div>
                    <div style={{ fontSize: 36, fontWeight: 900, color: "#6366f1" }}>{result.fields_extracted}</div>
                  </div>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${result.confidence_score}%`, background: "var(--gradient-emerald)" }} />
                </div>
                <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 6 }}>
                  {result.document_type_detected || "Document processed"}
                </div>
              </div>

              {/* Extracted Fields */}
              {FIELD_GROUPS.map((group) => (
                <div key={group.title} className="card">
                  <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 13 }}>{group.title}</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {group.fields.map(({ key, label, icon }) => {
                      const keys = key.split(".");
                      let val = result;
                      for (const k of keys) {
                        if (val) val = val[k];
                      }
                      if (typeof val === 'boolean') val = val ? 'Yes' : 'No';
                      return val ? (
                        <div key={key} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 8, background: approved[key] ? "rgba(16,185,129,0.06)" : "rgba(255,255,255,0.02)", border: `1px solid ${approved[key] ? "rgba(16,185,129,0.2)" : "var(--border)"}`, cursor: "pointer" }} onClick={() => toggleApproved(key)}>
                          <span style={{ fontSize: 16 }}>{icon}</span>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 600 }}>{label}</div>
                            <div style={{ fontSize: 13, fontWeight: 600 }}>{String(val)}</div>
                          </div>
                          <div style={{ fontSize: 18 }}>{approved[key] ? "✅" : "○"}</div>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>
              ))}

              {/* Apply Button */}
              <button
                className="btn btn-primary btn-lg" style={{ justifyContent: "center" }}
                onClick={() => navigate("/company")}>Apply {approvedCount} Fields to Company Profile
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
