import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";

const API = "http://localhost:8000/api/advanced";

const SAMPLE_TEXTS = {
  hindi: `निविदा सूचना
केंद्रीय लोक निर्माण विभाग (CPWD) की ओर से दिल्ली में 50 MLD जल उपचार संयंत्र के निर्माण हेतु निविदाएं आमंत्रित की जाती हैं।
परियोजना बजट: ₹125 करोड़
अनुभव आवश्यक: 7 वर्ष
आवेदन की अंतिम तिथि: 15 अगस्त 2026
योग्यता: ISO 9001 प्रमाण पत्र, GST पंजीकृत, वार्षिक कारोबार ₹250 करोड़ से अधिक।`,
  marathi: `निविदा जाहिरात
महाराष्ट्र राज्य रस्ते विकास महामंडळ (MSRDC) कडून मुंबई-पुणे द्रुतगती महामार्गावर 15 किमी सहा पदरी रस्त्याच्या बांधकामासाठी निविदा मागविण्यात येत आहेत.
प्रकल्प अंदाजपत्रक: ₹850 कोटी
अनुभव: किमान 10 वर्षे महामार्ग बांधकाम
ईएमडी: ₹85 लाख
अर्ज अंतिम तारीख: 30 जुलै 2026`,
  tamil: `ஏலம் அறிவிப்பு
தமிழ்நாடு மின் உற்பத்தி மற்றும் விநியோக கார்பொரேஷன் (TANGEDCO) சார்பில் சென்னையில் 100 MW சூரிய ஆற்றல் திட்டம் அமைக்க ஏலம் வரவழைக்கப்படுகிறது.
திட்ட மதிப்பீடு: ₹600 கோடி
அனுபவம்: குறைந்தது 5 ஆண்டுகள் சூரிய ஆற்றல்
EMD: ₹60 லட்சம்
கடைசி தேதி: 1 செப்டம்பர் 2026`,
};

export default function MultiLanguage() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("translate");

  const translate = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const r = await axios.post(`${API}/translate-tender`, {
        text: input,
        target_language: "English",
      });
      setResult(r.data);
    } finally { setLoading(false); }
  };

  const LANG_FLAGS = { Hindi: "", Marathi: "", Tamil: "", Telugu: "", English: "", Kannada: "" };

  return (
    <div className="page-content">
      <div className="section-header">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(236,72,153,0.15)", border: "1px solid rgba(236,72,153,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}></div>
          <div>
            <h1 className="section-title" style={{ marginBottom: 2 }}>Multi-Language Tender Intelligence</h1>
            <p className="section-sub">Translate Hindi · Marathi · Tamil · Telugu tenders instantly using AI</p>
          </div>
        </div>
      </div>

      {/* Supported Languages */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {["Hindi", "Marathi", "Tamil", "Telugu", "Kannada", "Bengali", "Gujarati", "English"].map((lang) => (
          <div key={lang} style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 12px", borderRadius: 999, background: "rgba(255,255,255,0.04)", border: "1px solid var(--border)", fontSize: 12 }}>
            <span>{LANG_FLAGS[lang] || ""}</span>
            <span style={{ color: "var(--text-secondary)" }}>{lang}</span>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ gap: 24 }}>
        {/* Input Panel */}
        <div className="card">
          <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 16 }}>Paste Tender Text</div>

          {/* Sample texts */}
          <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>
            <span style={{ fontSize: 11, color: "var(--text-muted)", alignSelf: "center" }}>Try sample:</span>
            {Object.entries(SAMPLE_TEXTS).map(([lang, text]) => (
              <button
                key={lang}
                className="btn btn-ghost btn-sm" onClick={() => setInput(text)}
                style={{ textTransform: "capitalize", fontSize: 11 }}>
                {lang === "hindi" ? "Hindi" : lang === "marathi" ? "Marathi" : "Tamil"}
              </button>
            ))}
          </div>

          <textarea
            className="form-textarea" style={{ minHeight: 260, fontFamily: "'Noto Sans', 'Inter', sans-serif", fontSize: 13.5, lineHeight: 1.7 }}
            placeholder="Paste your tender text here in any Indian language (Hindi, Marathi, Tamil, Telugu, Kannada, etc.) or in English…" value={input}
            onChange={(e) => setInput(e.target.value)} />

          {input && (
            <div style={{ marginTop: 10, fontSize: 12, color: "var(--text-muted)" }}>
              {input.length} characters · ~{Math.ceil(input.split(" ").length / 150)} pages
            </div>
          )}

          <button
            className="btn btn-primary btn-lg" style={{ width: "100%", justifyContent: "center", marginTop: 14 }}
            onClick={translate}
            disabled={loading || !input.trim()}>
            {loading ? <><span className="spinner spinner-sm" />Translating & Extracting…</> : "Translate & Extract"}
          </button>
        </div>

        {/* Results Panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {!result && !loading && (
            <div className="card" style={{ textAlign: "center", minHeight: 300, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
              <div style={{ fontSize: 52 }}></div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>Paste any Indian language tender</div>
              <div style={{ color: "var(--text-muted)", fontSize: 13, maxWidth: 260 }}>AI will detect language, translate to English, and extract all key requirements
              </div>
            </div>
          )}

          {loading && (
            <div className="card" style={{ textAlign: "center", minHeight: 300, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
              <div className="spinner" />
              <div style={{ fontWeight: 700 }}>Translating…</div>
              <div style={{ color: "var(--text-muted)", fontSize: 13 }}>Detecting language → Translating → Extracting</div>
            </div>
          )}

          {result && !loading && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {/* Language Detection */}
              <div className="card" style={{ background: "linear-gradient(135deg, rgba(236,72,153,0.08), var(--bg-card))" }}>
                <div style={{ display: "flex", align: "center", gap: 10, marginBottom: 8 }}>
                  <div style={{ fontSize: 28 }}></div>
                  <div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.8 }}>Detected Language</div>
                    <div style={{ fontSize: 22, fontWeight: 900, color: "#ec4899" }}>{result.detected_language}</div>
                  </div>
                </div>
                {result.department && (
                  <div style={{ fontSize: 13, color: "var(--text-secondary)" }}> {result.department}</div>
                )}
              </div>

              {/* Translation */}
              <div className="card">
                <div style={{ fontWeight: 700, marginBottom: 10, display: "flex", justifyContent: "space-between" }}>English Translation
                  <button
                    className="btn btn-ghost btn-sm" onClick={() => navigator.clipboard.writeText(result.english_translation)}>Copy</button>
                </div>
                <div style={{ fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.7, background: "rgba(255,255,255,0.02)", borderRadius: 8, padding: "12px 14px" }}>
                  {result.english_translation}
                </div>
              </div>

              {/* Extracted Info */}
              <div className="card">
                <div style={{ fontWeight: 700, marginBottom: 12 }}>Extracted Tender Data</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {result.budget_info && (
                    <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                      <span style={{ fontSize: 12.5, color: "var(--text-muted)" }}>Budget</span>
                      <span style={{ fontWeight: 700, color: "#10b981" }}>{result.budget_info}</span>
                    </div>
                  )}
                  {result.deadline_info && (
                    <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                      <span style={{ fontSize: 12.5, color: "var(--text-muted)" }}>Deadline</span>
                      <span style={{ fontWeight: 700, color: "#f43f5e" }}>{result.deadline_info}</span>
                    </div>
                  )}
                  {result.eligibility_criteria && (
                    <div style={{ padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                      <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginBottom: 4 }}>Eligibility</div>
                      <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{result.eligibility_criteria}</div>
                    </div>
                  )}
                  {result.key_requirements?.length> 0 && (
                    <div style={{ padding: "8px 0" }}>
                      <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginBottom: 8 }}>Key Requirements</div>
                      {result.key_requirements.map((req, i) => (
                        <div key={i} style={{ display: "flex", gap: 8, fontSize: 13, color: "var(--text-secondary)", marginBottom: 4 }}>
                          <span style={{ color: "#6366f1", flexShrink: 0 }}>•</span> {req}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Summary */}
              {result.summary && (
                <div className="card" style={{ borderColor: "rgba(236,72,153,0.2)" }}>
                  <div style={{ fontWeight: 700, marginBottom: 8 }}>AI Summary</div>
                  <div style={{ fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.7 }}>{result.summary}</div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
