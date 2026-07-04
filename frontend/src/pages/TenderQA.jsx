import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import { getTenders } from "../api/client";

const API = "http://localhost:8000/api/advanced";

export default function TenderQA() {
  const [searchParams] = useSearchParams();
  const [tenders, setTenders] = useState([]);
  const [selectedTender, setSelectedTender] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    getTenders({ limit: 30 }).then((r) => {
      const ts = r.data.tenders || [];
      setTenders(ts);
      const tid = searchParams.get("tender");
      if (tid) {
        const found = ts.find((t) => String(t.id) === tid || t.tender_id === tid);
        if (found) selectTender(found);
      }
    });
  }, []);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const selectTender = (t) => {
    setSelectedTender(t);
    setMessages([{
      role: "ai",
      content: ` I've loaded **${t.title?.slice(0, 60)}…**\n\nAsk me anything about this tender — eligibility criteria, required certifications, deadlines, budget, technical requirements, or how to bid.`,
    }]);
    setHistory([]);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const send = async (q) => {
    const question = q || input.trim();
    if (!question || !selectedTender) return;
    setInput("");
    const userMsg = { role: "user", content: question };
    setMessages((p) => [...p, userMsg]);
    setLoading(true);

    try {
      const res = await axios.post(`${API}/tender-qa`, {
        tender_id: String(selectedTender.id || selectedTender.tender_id),
        question,
        conversation_history: history.slice(-6),
      });

      const aiMsg = { role: "ai", content: res.data.answer, sources: res.data.sources };
      setMessages((p) => [...p, aiMsg]);
      setHistory((h) => [...h, { role: "user", content: question }, { role: "assistant", content: res.data.answer }]);
    } catch {
      setMessages((p) => [...p, { role: "ai", content: "Unable to connect to AI. Please ensure the backend is running." }]);
    } finally {
      setLoading(false);
    }
  };

  const QUICK_QUESTIONS = [
    "Do I need ISO certification?",
    "What is the EMD amount?",
    "What is the deadline?",
    "What experience is required?",
    "What certifications do I need?",
    "Summarize the key requirements",
  ];

  return (
    <div className="page-content">
      <div className="section-header">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: "var(--purple-soft)", border: "1px solid var(--purple)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}></div>
          <div>
            <h1 className="section-title" style={{ marginBottom: 2 }}>Tender Q&A Assistant</h1>
            <p className="section-sub">RAG-powered AI answers any question about any tender document</p>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 20, height: "calc(100vh - 220px)" }}>
        {/* Tender Selector */}
        <div className="card" style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--border)", fontWeight: 700, fontSize: 13 }}>Select Tender
          </div>
          <div style={{ flex: 1, overflowY: "auto" }}>
            {tenders.map((t) => (
              <div
                key={t.id}
                onClick={() => selectTender(t)}
                style={{
                  padding: "12px 16px", cursor: "pointer",
                  borderBottom: "1px solid var(--border)",
                  background: selectedTender?.id === t.id ? "var(--purple-soft)" : "transparent",
                  borderLeft: selectedTender?.id === t.id ? "3px solid var(--accent-secondary)" : "3px solid transparent",
                  transition: "all 0.15s",
                }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text-primary)", marginBottom: 4, lineHeight: 1.4 }}>
                  {t.title?.slice(0, 55)}…
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <span className={`badge badge-${t.category?.toLowerCase()}`} style={{ fontSize: 9.5 }}>{t.category}</span>
                  <span style={{ fontSize: 10, color: "var(--text-muted)" }}>₹{t.budget_max} Cr</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="card" style={{ padding: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {!selectedTender ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, color: "var(--text-muted)" }}>
              <div style={{ fontSize: 48 }}></div>
              <div style={{ fontWeight: 700, fontSize: 16, color: "var(--text-primary)" }}>Select a tender to start</div>
              <div style={{ fontSize: 13 }}>Ask any question — eligibility, requirements, deadlines, budget</div>
            </div>
          ) : (
            <>
              {/* Header */}
              <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border)", background: "var(--purple-soft)" }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 2 }}>{selectedTender.title?.slice(0, 70)}…</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <span className={`badge badge-${selectedTender.category?.toLowerCase()}`}>{selectedTender.category}</span>
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}> {selectedTender.state} · ₹{selectedTender.budget_max} Cr</span>
                </div>
              </div>

              {/* Messages */}
              <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
                <AnimatePresence>
                  {messages.map((m, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
                      <div className={`chat-message ${m.role === "ai" ? "ai" : "user"}`} style={{ maxWidth: "85%", whiteSpace: "pre-wrap" }}>
                        {m.content.split(/\*\*(.*?)\*\*/g).map((part, idx) => idx % 2 === 1
                            ? <strong key={idx} style={{ color: m.role === "ai" ? "var(--accent-secondary)" : "rgba(255,255,255,0.9)" }}>{part}</strong>
                            : part
                        )}
                        {m.sources?.length> 0 && (
                          <div style={{ marginTop: 10, paddingTop: 8, borderTop: "1px solid var(--border)" }}>
                            <div style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Sources</div>
                            {m.sources.filter(s =>s.excerpt).map((s, si) => (
                              <div key={si} style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 3 }}>
                                <strong style={{ color: "var(--text-secondary)" }}>{s.field}:</strong> {s.excerpt.slice(0, 80)}…
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {loading && (
                  <div className="chat-message ai" style={{ alignSelf: "flex-start", display: "flex", gap: 4 }}>
                    <span className="typing-dot" /> <span className="typing-dot" /> <span className="typing-dot" />
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Questions */}
              <div style={{ padding: "8px 16px", borderTop: "1px solid var(--border)", display: "flex", gap: 6, overflowX: "auto" }}>
                {QUICK_QUESTIONS.map((q) => (
                  <button key={q} onClick={() => send(q)} style={{
                    padding: "5px 11px", borderRadius: 999, whiteSpace: "nowrap",
                    background: "var(--purple-soft)", border: "1px solid var(--purple)",
                    color: "var(--text-accent)", fontSize: 11.5, cursor: "pointer",
                    fontFamily: "inherit", fontWeight: 500, flexShrink: 0,
                  }}>{q}</button>
                ))}
              </div>

              {/* Input */}
              <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)", display: "flex", gap: 10 }}>
                <input
                  ref={inputRef}
                  className="form-input" style={{ flex: 1, borderRadius: 999 }}
                  placeholder={`Ask anything about "${selectedTender.title?.slice(0, 40)}…"`}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
                  disabled={loading} />
                <button className="btn btn-primary" style={{ borderRadius: 999 }} onClick={() => send()} disabled={loading || !input.trim()}>
                  {loading ? <span className="spinner spinner-sm" /> : "Ask →"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
