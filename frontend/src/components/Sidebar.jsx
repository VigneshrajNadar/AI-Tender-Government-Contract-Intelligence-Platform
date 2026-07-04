import { useLocation, useNavigate } from "react-router-dom";
import { useCompany } from "../context/CompanyContext";
import { motion } from "framer-motion";
import {
  AlertTriangle, BarChart3, Bell, Bot, Building2, CheckCircle2,
  CircleDollarSign, ClipboardList, Eye, FolderOpen, Globe2, Landmark,
  LayoutDashboard, Lightbulb, LineChart, MessageCircle, Network, PenLine,
  Search, ShieldAlert, SlidersHorizontal, Sparkles, Star, TrendingUp,
  BrainCircuit, Users, Building, Target, FileCheck, Server, Scale, Activity, Layers, Trophy, Database
} from "lucide-react";

const NAV = [
  {
    section: "Overview",
    items: [
      { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    ],
  },
  {
    section: "Company",
    items: [
      { icon: Building2, label: "Digital Twin Studio", path: "/company", badge: "Setup" },
      { icon: Lightbulb, label: "Health Score", path: "/health-score" },
      { icon: BarChart3, label: "Capability Gap", path: "/capability-gap", badge: "AI" },
    ],
  },
  {
    section: "Tender Intelligence",
    items: [
      { icon: ClipboardList, label: "Browse Tenders", path: "/tenders" },
      { icon: Layers, label: "Similarity Search", path: "/similarity" },
      { icon: Building, label: "Department Intel", path: "/department-intel", badge: "New" },
      { icon: Star, label: "AI Recommendations", path: "/recommendations" },
      { icon: Search, label: "AI Summarizer", path: "/summarizer" },
    ],
  },
  {
    section: "Analysis",
    items: [
      { icon: CheckCircle2, label: "Eligibility Checker", path: "/eligibility" },
      { icon: Activity, label: "Project Capacity", path: "/capacity" },
      { icon: BrainCircuit, label: "Difficulty Score", path: "/tender-difficulty", badge: "New" },
      { icon: AlertTriangle, label: "Risk Analysis", path: "/risk" },
      { icon: Scale, label: "Contract Risk", path: "/contract-risk" },
      { icon: Users, label: "Vendor Partners", path: "/vendor-partners", badge: "New" },
      { icon: Bot, label: "Multi-Agent AI", path: "/agents" },
      { icon: MessageCircle, label: "Tender Q&A", path: "/tender-qa", badge: "RAG" },
    ],
  },
  {
    section: "Strategy",
    items: [
      { icon: Target, label: "Growth Planner", path: "/growth-plan", badge: "New" },
      { icon: TrendingUp, label: "Win Predictor", path: "/predictor" },
      { icon: Trophy, label: "Win Analysis", path: "/win-analysis" },
      { icon: SlidersHorizontal, label: "Simulator", path: "/simulator" },
      { icon: Eye, label: "Competitor Intel", path: "/competitors" },
      { icon: CircleDollarSign, label: "Bid Optimizer", path: "/bid-optimizer", badge: "AI" },
    ],
  },
  {
    section: "Research",
    items: [
      { icon: Database, label: "ML Pipeline", path: "/ml-dashboard", badge: "Live" },
      { icon: Server, label: "Learning Engine", path: "/learning-engine", badge: "MLOps" },
      { icon: LineChart, label: "Market Forecast", path: "/market-forecast", badge: "New" },
    ],
  },
  {
    section: "Generate",
    items: [
      { icon: PenLine, label: "Proposal Generator", path: "/proposals" },
      { icon: FileCheck, label: "AI Bid Review", path: "/bid-review", badge: "New" },
      { icon: FolderOpen, label: "Auto-Fill System", path: "/autofill" },
      { icon: Scale, label: "Policy Assistant", path: "/policy-assistant" },
      { icon: Bell, label: "Alert Center", path: "/alerts" },
    ],
  },
];

export default function Sidebar({ onCopilotOpen }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { company, hasProfile } = useCompany();

  return (
    <nav className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 10,
            background: "linear-gradient(135deg, #2563EB, #7C3AED)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 17, flexShrink: 0,
            boxShadow: "0 4px 14px rgba(37,99,235,0.35)",
          }}><Landmark size={18} /></div>
          <div>
            <div className="sidebar-logo-title">TenderAI Pro</div>
            <div className="sidebar-logo-sub">Intelligence Platform</div>
          </div>
          <div style={{ marginLeft: "auto" }}>
            <span className="status-dot status-online" title="Live" />
          </div>
        </div>
      </div>

      {/* AI Copilot CTA */}
      <div style={{ padding: "12px 12px 8px" }}>
        <motion.button
          whileHover={{ scale: 1.01, y: -1 }}
          whileTap={{ scale: 0.99 }}
          className="btn btn-primary" style={{ width: "100%", justifyContent: "center", fontSize: 13, padding: "10px 14px", borderRadius: 12 }}
          onClick={() => onCopilotOpen?.()}>
          <Sparkles size={15} />AI Copilot
          <span style={{ marginLeft: "auto", fontSize: 10.5, opacity: 0.75, background: "rgba(255,255,255,0.2)", padding: "2px 6px", borderRadius: 5 }}>⌘K</span>
        </motion.button>
      </div>

      {/* Company Card */}
      <div style={{ padding: "0 12px 10px" }}>
        <motion.div
          whileHover={{ scale: 1.01 }}
          onClick={() => navigate("/company")}
          style={{
            padding: "14px 16px", borderRadius: 14, cursor: "pointer",
            background: hasProfile ? "rgba(59, 130, 246, 0.1)" : "rgba(245, 158, 11, 0.1)",
            border: "1px solid rgba(255,255,255,0.05)",
            transition: "all 0.2s",
          }}>
          {hasProfile ? (
            <>
              <div style={{ fontSize: 9.5, color: "var(--accent-primary)", fontWeight: 700, letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 3 }}>Active Company</div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{company?.name}</div>
              <div style={{ fontSize: 11.5, color: "var(--text-muted)", marginTop: 2 }}>{company?.sector} · {company?.state}</div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 12, color: "#b45309", fontWeight: 700, display: "flex", alignItems: "center", gap: 5 }}><AlertTriangle size={13} />Setup Profile</div>
              <div style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 2 }}>Enable AI analysis</div>
            </>
          )}
        </motion.div>
      </div>

      {/* Navigation */}
      <div className="sidebar-nav">
        {NAV.map((section) => (
          <div key={section.section}>
            <div className="nav-section-label">{section.section}</div>
            {section.items.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.path}
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  className={`nav-item ${isActive ? "active" : ""}`}
                  onClick={() => navigate(item.path)}>
                  <div className="nav-icon-wrap"><Icon size={16} strokeWidth={2.1} /></div>
                  <span style={{ flex: 1, fontSize: 13.5 }}>{item.label}</span>
                  {item.badge && (
                    <span className="nav-badge">{item.badge}</span>
                  )}
                </motion.div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div style={{ padding: "14px 16px", borderTop: "1px solid var(--border)", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "#94A3B8" }}>
          <span className="status-dot status-online" />
          <span>API Connected · v3.0</span>
        </div>
        <div style={{ fontSize: 10.5, color: "#CBD5E1", marginTop: 3 }}>M.Tech Research Edition</div>
      </div>
    </nav>
  );
}
