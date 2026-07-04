import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Inbox, Sparkles } from "lucide-react";
import { getNotifications, markNotificationRead } from "../api/client";

const PAGE_TITLES = {
  "/dashboard": "Dashboard",
  "/tenders": "Tender Browser",
  "/recommendations": "AI Recommendations",
  "/summarizer": "AI Summarizer",
  "/eligibility": "Eligibility Checker",
  "/risk": "Risk Analysis",
  "/agents": "Multi-Agent AI",
  "/predictor": "Win Predictor",
  "/simulator": "Strategy Simulator",
  "/competitors": "Competitor Intel",
  "/proposals": "Proposal Generator",
  "/alerts": "Alert Center",
  "/company": "Company Profile",
  "/health-score": "Health Score",
  "/fraud-detection": "Fraud Detection",
  "/bid-optimizer": "Bid Optimizer",
  "/knowledge-graph": "Knowledge Graph",
  "/tender-qa": "Tender Q&A",
  "/capability-gap": "Capability Gap",
  "/market-forecast": "Market Forecast",
  "/multi-language": "Multi-Language",
  "/autofill": "Auto-Fill System",
  "/copilot": "AI Copilot",
};

const PAGE_TAGS = {
  "/fraud-detection": { label: "ML", color: "#E11D48", bg: "#FFE4E6" },
  "/bid-optimizer": { label: "AI", color: "#059669", bg: "#D1FAE5" },
  "/knowledge-graph": { label: "Graph", color: "#0891B2", bg: "#E0F2FE" },
  "/tender-qa": { label: "RAG", color: "#7C3AED", bg: "#EDE9FE" },
  "/capability-gap": { label: "AI", color: "#D97706", bg: "#FEF3C7" },
  "/market-forecast": { label: "Forecast", color: "#2563EB", bg: "#EFF6FF" },
  "/multi-language": { label: "NLP", color: "#DB2777", bg: "#FCE7F3" },
  "/autofill": { label: "OCR", color: "#059669", bg: "#D1FAE5" },
  "/copilot": { label: "LLM", color: "#EA580C", bg: "#FFEDD5" },
};

export default function Navbar({ onCopilotOpen }) {
  const location = useLocation();
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    getNotifications()
      .then((r) => {
        setNotifications(r.data);
        setUnread(r.data.filter((n) => !n.read).length);
      })
      .catch(() => {});
  }, []);

  const handleRead = async (id) => {
    await markNotificationRead(id).catch(() => {});
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
    setUnread((u) => Math.max(0, u - 1));
  };

  const pageTitle = PAGE_TITLES[location.pathname] || "TenderAI Pro";
  const pageTag = PAGE_TAGS[location.pathname];

  return (
    <header className="navbar">
      {/* Page Title */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
        <div style={{ fontSize: 16, fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.3px" }}>
          {pageTitle}
        </div>
        {pageTag && (
          <span style={{
            fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 999,
            background: pageTag.bg, color: pageTag.color, letterSpacing: 0.4,
            border: `1px solid ${pageTag.color}30`,
          }}>
            {pageTag.label}
          </span>
        )}
      </div>

      {/* Right controls */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>

        {/* Date */}
        <div style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 500 }}>
          {new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
        </div>

        {/* Ask AI pill */}
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={onCopilotOpen}
          style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "7px 14px", borderRadius: 999,
            background: "linear-gradient(135deg, #EFF6FF, #EDE9FE)",
            border: "1px solid rgba(37,99,235,0.2)",
            color: "#2563EB", fontSize: 12.5, cursor: "pointer",
            fontFamily: "inherit", fontWeight: 600, letterSpacing: "-0.1px",
          }}>
          <Sparkles size={14} />
          <span>Ask AI</span>
          <kbd style={{
            fontSize: 10, background: "rgba(37,99,235,0.12)", padding: "1px 6px",
            borderRadius: 5, fontFamily: "inherit", color: "#2563EB", fontWeight: 700,
          }}>⌘K</kbd>
        </motion.button>

        {/* Notification Bell */}
        <div style={{ position: "relative" }}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowNotifs(!showNotifs)}
            style={{
              width: 36, height: 36, borderRadius: 10,
              background: showNotifs ? "#EFF6FF" : "var(--bg-secondary)",
              border: `1px solid ${showNotifs ? "rgba(37,99,235,0.3)" : "var(--border)"}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", fontSize: 15, transition: "all 0.2s",
              position: "relative",
            }}>
            <Bell size={16} />
            {unread> 0 && (
              <span style={{
                position: "absolute", top: -4, right: -4, width: 18, height: 18,
                background: "#E11D48", borderRadius: "50%", fontSize: 10,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 800, color: "white", border: "2px solid white",
              }}>{unread}</span>
            )}
          </motion.button>

          <AnimatePresence>
            {showNotifs && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.15 }}
                style={{
                  position: "absolute", right: 0, top: "calc(100% + 10px)",
                  width: 370, background: "var(--bg-card-hover)", border: "1px solid var(--border)",
                  borderRadius: 18, boxShadow: "var(--shadow-modal)",
                  zIndex: 200, overflow: "hidden",
                }}>
                <div style={{ padding: "16px 18px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontWeight: 800, fontSize: 14, color: "var(--text-primary)" }}>Notifications</span>
                  {unread> 0 && (
                    <span className="badge badge-rose">{unread} new</span>
                  )}
                </div>
                <div style={{ maxHeight: 380, overflowY: "auto" }}>
                  {notifications.length === 0 ? (
                    <div style={{ padding: 36, textAlign: "center", color: "var(--text-muted)" }}>
                      <Inbox size={34} style={{ marginBottom: 10, color: "var(--text-hint)" }} />
                      <div style={{ fontSize: 13, fontWeight: 600 }}>No notifications yet</div>
                    </div>
                  ) : notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => handleRead(n.id)}
                      style={{
                        padding: "13px 18px", borderBottom: "1px solid var(--border)",
                        cursor: "pointer", background: n.read ? "transparent" : "#EFF6FF",
                        borderLeft: `3px solid ${n.read ? "transparent" : "#2563EB"}`,
                        transition: "all 0.15s",
                      }}>
                      <div style={{ fontSize: 13.5, fontWeight: n.read ? 500 : 700, color: "var(--text-primary)", marginBottom: 3 }}>{n.title}</div>
                      <div style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>{n.message}</div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 5 }}>
                        {new Date(n.created_at).toLocaleString("en-IN")}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Avatar */}
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: "linear-gradient(135deg, #2563EB, #7C3AED)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 14, fontWeight: 800, color: "white",
          boxShadow: "0 4px 12px rgba(37,99,235,0.3)",
          cursor: "pointer",
        }}>U</div>
      </div>
    </header>
  );
}
