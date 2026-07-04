import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from "recharts";
import {
  ArrowRight, BellRing, Brain, Building2, CheckCircle2, FilePenLine,
  Globe2, Languages, LineChart, Network, Radar, Search, ShieldAlert,
  Sparkles, Target, Wand2, Zap,
} from "lucide-react";
import { useCompany } from "../context/CompanyContext";
import { getTenders } from "../api/client";
import IndiaMap from "../components/IndiaMap";

const API = "http://localhost:8000";

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.075 } },
};

const FEATURE_MODULES = [
  { icon: Sparkles, title: "AI Recommendations", text: "Personalized tender matches using company profile, sector, state, budget, and eligibility signals.", path: "/recommendations", tone: "blue" },
  { icon: CheckCircle2, title: "Eligibility Checker", text: "Pre-qualification validation across turnover, experience, certifications, geography, and deadlines.", path: "/eligibility", tone: "green" },
  { icon: Target, title: "Win Predictor", text: "ML scoring for bid probability with competitive, financial, category, and historical indicators.", path: "/predictor", tone: "violet" },
  { icon: FilePenLine, title: "Proposal Generator", text: "Structured 9-section proposal drafts with compliance, methodology, pricing, and risk coverage.", path: "/proposals", tone: "rose" },
  { icon: LineChart, title: "Bid Optimizer", text: "Monte Carlo pricing support, ALB analysis, and margin-aware bid strategy simulation.", path: "/bid-optimizer", tone: "amber" },
  { icon: ShieldAlert, title: "Fraud Detection", text: "Cartel patterns, PAC abuse, suspicious award concentration, and anomaly detection.", path: "/fraud-detection", tone: "red" },
  { icon: Network, title: "Knowledge Graph", text: "Vendor, department, tender, and award relationships mapped into an intelligence graph.", path: "/knowledge-graph", tone: "cyan" },
  { icon: Languages, title: "Multi-Language NLP", text: "Tender understanding and translation support for regional procurement documents.", path: "/multi-language", tone: "pink" },
];

const PRODUCT_LAYERS = [
  { icon: Search, title: "Live Tenders", text: "Scrape and normalize opportunities from GeM, CPP, state portals, and department sources." },
  { icon: Brain, title: "Eligibility AI", text: "Extract requirements, validate pre-qualification rules, summarize documents, and flag risks." },
  { icon: Radar, title: "Bid Strategy", text: "Forecast demand, benchmark competitors, predict win rates, and optimize bid pricing." },
  { icon: Wand2, title: "Proposal Studio", text: "Create proposal drafts, autofill forms, send alerts, and keep your team moving." },
];

const KPI_META = [
  { label: "Active Tenders", fallback: 247, suffix: "+", icon: Globe2 },
  { label: "Total Budget", fallback: 4820, prefix: "₹", suffix: "Cr", icon: Building2 },
  { label: "AI Matches Today", fallback: 34, suffix: "", icon: Sparkles },
  { label: "Average Win Rate", fallback: 23, suffix: "%", icon: Target },
];

function CountUp({ value, prefix = "", suffix = "" }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const end = Number(value) || 0;
    let frame = 0;
    const total = 42;
    const timer = setInterval(() => {
      frame += 1;
      const eased = 1 - Math.pow(1 - frame / total, 3);
      setDisplay(Math.round(end * eased));
      if (frame>= total) clearInterval(timer);
    }, 24);
    return () => clearInterval(timer);
  }, [value]);

  return <>{prefix}{display.toLocaleString("en-IN")}{suffix}</>;
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="product-tooltip">
      <strong>{label} pipeline</strong>
      {payload.map((p) => (
        <span key={p.name} style={{ color: p.color }}>
          {p.name === "budget" ? `Budget value: ₹${p.value} Cr` : `Active opportunities: ${p.value}`}
        </span>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { company, hasProfile } = useCompany();
  const [tenders, setTenders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getTenders({ limit: 6, status: "active" }),
      axios.get(`${API}/api/analytics/dashboard`),
    ]).then(([tendersRes, statsRes]) => {
      setTenders(tendersRes.data?.tenders || tendersRes.data || []);
      setStats(statsRes.data);
    }).catch((err) => {
      console.error("Dashboard data fetch failed:", err);
    }).finally(() => setLoading(false));
  }, []);

  const chartData = stats?.monthly_trends || [
    { month: "Jan", tenders: 48, budget: 320 },
    { month: "Feb", tenders: 62, budget: 410 },
    { month: "Mar", tenders: 55, budget: 380 },
    { month: "Apr", tenders: 78, budget: 520 },
    { month: "May", tenders: 91, budget: 640 },
    { month: "Jun", tenders: 103, budget: 720 },
  ];

  const categoryData = stats?.category_breakdown || [
    { category: "IT", count: 42, budget: 280 },
    { category: "Construction", count: 38, budget: 950 },
    { category: "Healthcare", count: 24, budget: 320 },
    { category: "Energy", count: 19, budget: 480 },
    { category: "Defence", count: 12, budget: 620 },
  ];

  const kpis = [
    stats?.active_tenders ?? KPI_META[0].fallback,
    stats?.total_budget_cr ?? KPI_META[1].fallback,
    stats?.ai_matches ?? KPI_META[2].fallback,
    stats?.avg_win_rate ?? KPI_META[3].fallback,
  ];

  return (
    <div className="page-content product-home">
      <section className="product-hero">
        <div className="hero-grid-sheen" />
        <motion.div
          className="hero-copy" initial="hidden" animate="visible" variants={stagger}>
          <motion.div className="product-eyebrow" variants={fadeUp}>
            <Sparkles size={15} />AI Tender & Government Contract Intelligence Platform
          </motion.div>
          <motion.h1 variants={fadeUp}>TenderAI Pro
          </motion.h1>
          <motion.p className="hero-lede" variants={fadeUp}>A complete procurement intelligence workspace for discovering tenders, checking eligibility,
            predicting win probability, optimizing bids, detecting fraud, and generating proposal-ready outputs.
          </motion.p>
          <motion.div className="hero-actions" variants={fadeUp}>
            <button className="btn btn-primary btn-xl" onClick={() => navigate("/tenders")}>Browse live tenders <ArrowRight size={17} />
            </button>
            <button className="btn btn-secondary btn-xl" onClick={() => navigate(hasProfile ? "/recommendations" : "/company")}>
              {hasProfile ? "Open AI matches" : "Set up company profile"}
            </button>
          </motion.div>
          <motion.div className="hero-trust-row" variants={fadeUp}>
            <span><Zap size={14} />Real-time scraping</span>
            <span><Brain size={14} />LLM + ML analysis</span>
            <span><BellRing size={14} />Tender alerts</span>
          </motion.div>
        </motion.div>

        <motion.div
          className="hero-product-visual" initial={{ opacity: 0, scale: 0.96, y: 22 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
          <div className="visual-toolbar">
            <span />
            <span />
            <span />
            <strong>AI command center</strong>
          </div>
          <div className="visual-score">
            <div>
              <small>Procurement intelligence brief</small>
              <strong>AI tender command center</strong>
              <span>Track matches, eligibility, risks, bid strategy, and proposal readiness from one intelligent workspace.</span>
            </div>
            <div className="score-ring">Live</div>
          </div>
          <div className="visual-flow">
            {PRODUCT_LAYERS.map((layer, index) => {
              const Icon = layer.icon;
              return (
                <motion.div
                  key={layer.title}
                  className="visual-flow-step" animate={{ y: [0, -5, 0] }}
                  transition={{ delay: index * 0.15, duration: 3, repeat: Infinity, ease: "easeInOut" }}>
                  <Icon size={17} />
                  <span>{layer.title}</span>
                </motion.div>
              );
            })}
          </div>
          <ResponsiveContainer width="100%" height={132}>
            <AreaChart data={chartData} margin={{ top: 8, right: 12, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="heroTender" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1d4ed8" stopOpacity={0.24} />
                  <stop offset="100%" stopColor="#1d4ed8" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(15,23,42,0.07)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="tenders" stroke="#1d4ed8" strokeWidth={3} fill="url(#heroTender)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      </section>

      <motion.section
        className="product-kpis" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }}
        variants={stagger}>
        {KPI_META.map((item, index) => {
          const Icon = item.icon;
          return (
            <motion.div className="product-kpi" key={item.label} variants={fadeUp}>
              <Icon size={20} />
              <strong><CountUp value={kpis[index]} prefix={item.prefix} suffix={item.suffix} /></strong>
              <span>{item.label}</span>
            </motion.div>
          );
        })}
      </motion.section>

      <section className="product-section">
        <motion.div
          className="product-section-head" initial="hidden" whileInView="visible" viewport={{ once: true }}
          variants={stagger}>
          <motion.span variants={fadeUp}>Complete intelligence suite</motion.span>
          <motion.h2 variants={fadeUp}>Every module in the project, redesigned as one product.</motion.h2>
          <motion.p variants={fadeUp}>From tender discovery to proposal generation, each page in the platform supports a real procurement workflow.
          </motion.p>
        </motion.div>
        <motion.div
          className="module-grid" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }}
          variants={stagger}>
          {FEATURE_MODULES.map((feature) => {
            const Icon = feature.icon;
            return (
              <motion.button
                key={feature.title}
                variants={fadeUp}
                className={`module-card tone-${feature.tone}`}
                onClick={() => navigate(feature.path)}
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.985 }}>
                <span className="module-icon"><Icon size={22} /></span>
                <strong>{feature.title}</strong>
                <p>{feature.text}</p>
                <span className="module-link">Open module <ArrowRight size={14} /></span>
              </motion.button>
            );
          })}
        </motion.div>
      </section>

      <section className="product-split">
        <motion.div
          className="insight-panel" initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}>
          <div className="product-section-head compact">
            <span>Market visibility</span>
            <h2>Track demand across sectors, budgets, and regions.</h2>
            <p>The platform combines analytics, forecasting, state-level tender heatmaps, competitor intelligence,
              and category budget movement into one procurement cockpit.
            </p>
          </div>
          <div className="chart-frame">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={categoryData} margin={{ top: 8, right: 10, bottom: 0, left: -22 }}>
                <CartesianGrid stroke="rgba(15,23,42,0.07)" vertical={false} />
                <XAxis dataKey="category" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="budget" fill="#0f766e" radius={[8, 8, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          className="map-panel" initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}>
          <div className="map-head">
            <strong>India tender coverage</strong>
            <span>GeM · CPP · State portals</span>
          </div>
          <div className="map-canvas">
            <IndiaMap height="100%" />
          </div>
        </motion.div>
      </section>

      <section className="product-section">
        <motion.div
          className="product-section-head" initial="hidden" whileInView="visible" viewport={{ once: true }}
          variants={stagger}>
          <motion.span variants={fadeUp}>Operating model</motion.span>
          <motion.h2 variants={fadeUp}>A procurement workflow that moves from signal to submission.</motion.h2>
        </motion.div>
        <motion.div
          className="workflow-row" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }}
          variants={stagger}>
          {PRODUCT_LAYERS.map((layer) => {
            const Icon = layer.icon;
            return (
              <motion.div className="workflow-step" key={layer.title} variants={fadeUp}>
                <Icon size={22} />
                <strong>{layer.title}</strong>
                <p>{layer.text}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      <section className="live-strip">
        <div className="live-strip-head">
          <div>
            <span>Live opportunity feed</span>
            <strong>Recent tenders</strong>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => navigate("/tenders")}>Browse all <ArrowRight size={14} />
          </button>
        </div>
        {loading ? (
          <div className="live-list">
            {[1, 2, 3].map((i) => <div key={i} className="skeleton live-skeleton" />)}
          </div>
        ) : (
          <div className="live-list">
            {(tenders.length ? tenders : [
              { title: "AI-enabled procurement analytics platform", department: "Digital India", state: "Delhi", category: "IT", budget_max: 12 },
              { title: "Hospital equipment and maintenance tender", department: "Health Department", state: "Maharashtra", category: "Healthcare", budget_max: 8 },
              { title: "Solar operations and monitoring contract", department: "Energy Department", state: "Gujarat", category: "Energy", budget_max: 18 },
            ]).slice(0, 4).map((t, index) => (
              <motion.button
                key={t.id || t.tender_id || `${t.title}-${index}`}
                className="live-tender" onClick={() => (t.id || t.tender_id) && navigate(`/tenders/${t.id || t.tender_id}`)}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.06 }}>
                <span>{t.category || "Tender"}</span>
                <strong>{t.title}</strong>
                <small>{t.department} · {t.state} · {t.budget_max ? `₹${t.budget_max} Cr` : "Budget N/A"}</small>
              </motion.button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
