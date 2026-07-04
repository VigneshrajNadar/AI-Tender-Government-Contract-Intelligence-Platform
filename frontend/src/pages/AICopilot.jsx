import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useCompany } from "../context/CompanyContext";
import axios from "axios";

const API_BASE = "http://localhost:8000";

const SUGGESTIONS = [
  "Show me high-value IT tenders in Maharashtra",
  "Find healthcare tenders with low competition",
  "What are the best energy tenders this month?",
  "Analyze my eligibility for construction tenders",
  "Which tenders have deadlines in the next 30 days?",
  "Find tenders above ₹500 Cr budget",
];

function TenderCard({ tender }) {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate(`/tenders/${tender.id}`)}
      style={{
        background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.2)",
        borderRadius: 10, padding: "10px 14px", cursor: "pointer",
        transition: "all 0.15s", marginBottom: 6,
      }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>{tender.title?.slice(0, 70)}…</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <span className={`badge badge-${tender.category?.toLowerCase()}`}>{tender.category}</span>
        <span style={{ fontSize: 10.5, color: "var(--text-muted)" }}> {tender.state}</span>
        <span style={{ fontSize: 10.5, color: "#10b981", fontWeight: 700 }}>₹{tender.budget_max} Cr</span>
        {tender.days_left !== null && (
          <span style={{ fontSize: 10.5, color: tender.days_left < 15 ? "#f43f5e" : "var(--text-muted)" }}>
            ⏰ {tender.days_left}d left
          </span>
        )}
        <span className={`badge badge-${tender.competition_level?.toLowerCase()}`}>{tender.competition_level}</span>
      </div>
    </div>
  );
}

export default function AICopilot({ isModal, onClose }) {
  const { company } = useCompany();
  const [messages, setMessages] = useState([
    {
      role: "ai",
      content: "Hi! I'm your **AI Tender Copilot**. I can help you find tenders, analyze eligibility, optimize bids, detect fraud, and generate proposals.\n\nTry asking me anything about Indian government tenders!",
      suggestions: SUGGESTIONS.slice(0, 3),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isModal) inputRef.current?.focus();
  }, [isModal]);

  const sendMessage = async (text) => {
    const userMsg = text || input.trim();
    if (!userMsg) return;
    setInput("");

    const history = messages
      .filter((m) => m.role !== "ai" || !m.suggestions)
      .slice(-8)
      .map((m) => ({ role: m.role === "ai" ? "assistant" : "user", content: m.content }));

    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE}/api/advanced/copilot`, {
        message: userMsg,
        conversation_history: history,
        company_profile: company || null,
      });

      const { response, structured_data, suggestions } = res.data;
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          content: response,
          structured_data,
          suggestions: suggestions?.slice(0, 3),
        },
      ]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          content: "I'm having trouble connecting to the backend. Please ensure the backend is running on port 8000.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const content = (
    <>
      {/* Header */}
      <div style={{
        padding: "16px 20px", borderBottom: "1px solid var(--border)",
        display: "flex", alignItems: "center", gap: 12,
        background: "var(--bg-glass)",
        borderRadius: isModal ? "var(--radius-lg) var(--radius-lg) 0 0" : 0,
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: "var(--gradient-primary)",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
        }}></div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 15, color: "var(--text-primary)" }}>AI Tender Copilot</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Powered by OpenRouter LLM · Real tender database</div>
        </div>
        {isModal && (
          <button
            onClick={onClose}
            style={{ marginLeft: "auto", background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: 18, padding: "4px 8px" }}></button>
        )}
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{
              display: "flex",
              justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
            }}>
              <div
                className={`chat-message ${msg.role === "ai" ? "ai" : "user"}`}
                style={{
                  maxWidth: "88%",
                  whiteSpace: "pre-wrap",
                  lineHeight: 1.65,
                  fontSize: 13.5,
                }}>
                {msg.content.split(/\*\*(.*?)\*\*/g).map((part, idx) => idx % 2 === 1
                    ? <strong key={idx} style={{ color: "var(--accent-primary)" }}>{part}</strong>
                    : part
                )}
              </div>
            </div>

            {/* Tender results */}
            {msg.structured_data?.type === "tender_list" && (
              <div style={{ paddingLeft: 4 }}>
                <div style={{ fontSize: 10.5, color: "var(--text-muted)", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.8 }}>MATCHING TENDERS
                </div>
                {msg.structured_data.tenders.map((t) => <TenderCard key={t.id} tender={t} />)}
              </div>
            )}

            {/* Quick suggestions */}
            {msg.suggestions && msg.suggestions.length> 0 && (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", paddingLeft: 4 }}>
                {msg.suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    style={{
                      padding: "5px 12px", borderRadius: 999,
                      background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)",
                      color: "var(--text-accent)", fontSize: 11.5, cursor: "pointer",
                      fontFamily: "inherit", fontWeight: 500,
                      transition: "all 0.15s",
                    }}>
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="chat-message ai" style={{ alignSelf: "flex-start" }}>
            <span className="typing-dot" /> <span className="typing-dot" /> <span className="typing-dot" />
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)", display: "flex", gap: 10 }}>
        <input
          ref={inputRef}
          className="form-input" style={{ flex: 1, borderRadius: 999 }}
          placeholder="Ask anything about government tenders..." value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
          disabled={loading} />
        <button
          className="btn btn-primary btn-sm" style={{ borderRadius: 999, padding: "10px 18px" }}
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}>
          {loading ? <span className="spinner spinner-sm" /> : "→"}
        </button>
      </div>
    </>
  );

  if (isModal) {
    return (
      <motion.div
        className="copilot-overlay" initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => e.target === e.currentTarget && onClose()}>
        <motion.div
          className="copilot-modal" initial={{ scale: 0.94, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 350 }}
          style={{ 
            display: "flex", flexDirection: "column", height: "70vh", width: 800, maxWidth: "90%", 
            background: "var(--bg-card)", borderRadius: "var(--radius-lg)", 
            boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)", border: "1px solid var(--border)"
          }}>
          {content}
        </motion.div>
      </motion.div>
    );
  }

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">AI Tender Copilot</h1>
        <p className="section-sub">Your complete AI agent — find, analyze, bid, and win government tenders</p>
      </div>
      <div className="card" style={{ display: "flex", flexDirection: "column", height: "72vh", padding: 0 }}>
        {content}
      </div>
    </div>
  );
}
