import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight, BarChart3, BellRing, Bot, Building2, CheckCircle2,
  CircleDollarSign, FilePenLine, Globe2, Landmark, LineChart,
  Network, Search, ShieldAlert, Sparkles, Target, Wand2, Languages,
} from "lucide-react";
import IndiaMap from "../components/IndiaMap";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const capabilities = [
  { icon: Search, title: "Tender Discovery", text: "Search and filter opportunities across GeM, CPP, NIC eTenders, and state portals." },
  { icon: Sparkles, title: "AI Recommendations", text: "Match tenders to company profile, sector, location, certifications, and budget capacity." },
  { icon: CheckCircle2, title: "Eligibility Intelligence", text: "Validate pre-qualification requirements before teams spend time on weak bids." },
  { icon: Target, title: "Win Prediction", text: "Estimate probability with budget, category, competition, and historical performance signals." },
  { icon: CircleDollarSign, title: "Bid Optimization", text: "Model price strategy, margin, L1 probability, and cost overrun risk." },
  { icon: ShieldAlert, title: "Fraud Detection", text: "Detect cartel patterns, single-bidder risk, PAC abuse, and suspicious procurement behavior." },
  { icon: Network, title: "Knowledge Graph", text: "Connect companies, tenders, departments, states, awards, and competition patterns." },
  { icon: FilePenLine, title: "Proposal Studio", text: "Generate proposal sections, compliance drafts, and bid-ready response material." },
];

const workflow = [
  { icon: Globe2, title: "Ingest", text: "Scraped tender data is cleaned, normalized, categorized, and enriched." },
  { icon: Bot, title: "Analyze", text: "LLM and ML agents summarize, score, rank, and explain every opportunity." },
  { icon: BarChart3, title: "Decide", text: "Teams compare risk, budget, competition, eligibility, and win probability." },
  { icon: Wand2, title: "Submit", text: "Proposal drafts, alerts, autofill data, and action plans move the bid forward." },
];

const productTour = [
  {
    key: "discover",
    icon: Search,
    label: "Discover",
    metric: "2,400+ tenders indexed",
    title: "Find the right opportunity before competitors do.",
    text: "Search by department, category, state, portal, budget, deadline, and eligibility signals. Every tender is normalized so teams can compare opportunities without reading raw portal dumps first.",
    bullets: ["GeM, CPP, state portals, NIC eTenders", "State and sector heatmaps", "Budget and deadline filters"],
  },
  {
    key: "qualify",
    icon: CheckCircle2,
    label: "Qualify",
    metric: "15 readiness checks",
    title: "Know whether your company can realistically bid.",
    text: "The company digital twin checks turnover, experience, certifications, registrations, EMD capacity, location fit, and past performance before your team invests time.",
    bullets: ["Capability gap analysis", "Company health score", "Compliance checklist"],
  },
  {
    key: "strategize",
    icon: Target,
    label: "Strategize",
    metric: "ML win scoring",
    title: "Turn tender data into a bid decision.",
    text: "Win prediction, competitor intelligence, risk analysis, and bid optimization work together so leadership can decide whether to pursue, partner, price, or pass.",
    bullets: ["Win probability model", "Monte Carlo bid optimizer", "Competitor and fraud intelligence"],
  },
  {
    key: "submit",
    icon: FilePenLine,
    label: "Submit",
    metric: "9-section proposal drafts",
    title: "Move from decision to proposal faster.",
    text: "Generate structured proposal content, reuse company profile fields, answer tender questions, translate regional text, and keep the submission workflow moving.",
    bullets: ["Proposal generator", "Tender Q&A", "Auto-fill profile extraction"],
  },
];

const personas = [
  { title: "Founders and CXOs", text: "See pipeline value, priority tenders, readiness score, market direction, and where the business should focus next." },
  { title: "Bid Managers", text: "Track tenders, deadlines, portal sources, eligibility, proposal progress, alerts, and go/no-go recommendations." },
  { title: "Proposal Teams", text: "Generate structured responses, summarize documents, collect requirements, and reuse company profile data." },
  { title: "Risk and Compliance", text: "Review EMD capacity, certifications, registrations, fraud flags, risk score, and missing compliance items." },
];

const proofPoints = [
  ["20+", "AI modules"],
  ["36", "States and UTs"],
  ["15", "Capability metrics"],
  ["9", "Proposal sections"],
];

const sourceSystems = [
  "GeM",
  "CPP Portal",
  "State eProcurement",
  "NIC eTenders",
  "Tender PDFs",
  "Company Profile",
  "Past Performance",
  "Bid History",
  "Alert Rules",
  "Knowledge Graph",
];

const comparisonRows = [
  ["Finding tenders", "Manual portal checks across multiple sites", "Unified tender browser with search, filters, map, and recommendations"],
  ["Reading documents", "Hours spent scanning PDFs and eligibility clauses", "AI summaries, Q&A, extracted requirements, and multilingual parsing"],
  ["Bid decision", "Gut-feel scoring in spreadsheets", "Win prediction, risk score, competitor signals, and capability gap analysis"],
  ["Submission prep", "Repeated company details and proposal formatting", "Profile autofill, proposal generator, checklist, and alert workflow"],
];

const architectureLayers = [
  { icon: Globe2, title: "Data ingestion", text: "Scrapers and API clients collect tender records, source portals, state data, budgets, deadlines, departments, and categories." },
  { icon: Network, title: "Intelligence graph", text: "Company, tender, department, state, competitor, and award signals connect into a relationship layer for richer context." },
  { icon: Bot, title: "AI agent layer", text: "Summarizer, eligibility, risk, recommendations, fraud detection, bid optimizer, and proposal agents convert data into decisions." },
  { icon: BarChart3, title: "Decision workspace", text: "Dashboard, tender browser, heatmap, alerts, company profile, and proposal tools make insights usable for teams." },
];

const trustItems = [
  { icon: ShieldAlert, title: "Risk-aware by design", text: "Flags deadlines, EMD capacity, single-bidder patterns, cartel risk, PAC concerns, and compliance gaps before teams commit." },
  { icon: CheckCircle2, title: "Explainable outputs", text: "Recommendations and readiness checks are tied back to tender data, company profile, and specific capability dimensions." },
  { icon: BellRing, title: "Operational reminders", text: "Alert rules and in-app notifications help teams avoid missing a closing date or high-fit opportunity." },
  { icon: Building2, title: "Company context first", text: "Every module becomes more useful after the company digital twin is configured with registrations, certifications, sector, and financial capacity." },
];

const faqs = [
  {
    q: "What is TenderAI Pro?",
    a: "TenderAI Pro is an AI-powered government contract intelligence platform. It helps teams discover tenders, check eligibility, predict win probability, optimize bids, detect risk, and generate proposal material.",
  },
  {
    q: "Which tender sources does it support?",
    a: "The project is designed around GeM, CPP, state procurement portals, and NIC eTenders-style sources. The tender browser normalizes data such as category, department, budget, state, deadline, EMD, and portal.",
  },
  {
    q: "How does the company profile help?",
    a: "The company profile works like a digital twin. It stores sector, turnover, certifications, registrations, experience, location, EMD capacity, employee strength, and past performance so AI modules can personalize recommendations and readiness checks.",
  },
  {
    q: "Does it only show tenders, or does it help with bidding?",
    a: "It goes beyond search. The platform includes eligibility checking, risk analysis, win prediction, competitor intelligence, bid optimization, proposal generation, tender Q&A, alerts, multilingual extraction, and fraud detection.",
  },
  {
    q: "Can this support Indian regional procurement workflows?",
    a: "Yes. The platform includes India map coverage, state-level tender filtering, multi-language extraction, portal-specific tender sources, and company readiness fields such as GeM, MSME, GST, PAN, and DSC.",
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [activeTour, setActiveTour] = useState(productTour[0]);
  const [openFaq, setOpenFaq] = useState(0);
  const [monthlyBids, setMonthlyBids] = useState(12);
  const [hoursPerBid, setHoursPerBid] = useState(9);

  const savedHours = monthlyBids * hoursPerBid;

  return (
    <main className="landing-page">
      <nav className="landing-nav">
        <button className="landing-brand" onClick={() => navigate("/")}>
          <span><Landmark size={18} /></span>
          TenderAI Pro
        </button>
        <div className="landing-nav-links">
          <a href="#platform">Platform</a>
          <a href="#tour">Tour</a>
          <a href="#features">Features</a>
          <a href="#faq">FAQ</a>
          <button onClick={() => navigate("/dashboard")}>Open Dashboard</button>
        </div>
      </nav>

      <section className="landing-hero landing-hero-cinematic">
        <div className="landing-cinema-bg" />
        <motion.div className="landing-hero-copy landing-hero-centered" initial="hidden" animate="visible" variants={stagger}>
          <motion.div className="landing-eyebrow" variants={fadeUp}>
            <Sparkles size={15} />
            AI Tender & Government Contract Intelligence Platform
          </motion.div>
          <motion.h1 variants={fadeUp}>
            From tender discovery to winning proposal, in one intelligent platform.
          </motion.h1>
          <motion.p variants={fadeUp}>
            TenderAI Pro helps Indian businesses track government opportunities, understand tender documents,
            evaluate readiness, predict win probability, optimize pricing, monitor fraud risk, and generate bid-ready material.
          </motion.p>
          <motion.div className="landing-actions centered" variants={fadeUp}>
            <button className="btn btn-primary btn-xl" onClick={() => navigate("/dashboard")}>
              Open product <ArrowRight size={18} />
            </button>
            <button className="btn btn-secondary btn-xl" onClick={() => navigate("/tenders")}>
              Explore tenders
            </button>
          </motion.div>
        </motion.div>

        <motion.div
          className="landing-stage"
          initial={{ opacity: 0, y: 34 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="landing-stage-orbit orbit-one" />
          <div className="landing-stage-orbit orbit-two" />
          <div className="landing-command-board">
            <div className="command-focus">
              <small>Command Center</small>
              <strong>247 active tenders analyzed</strong>
              <span>GeM, CPP, state portals, NIC eTenders, company profile, bid history, and AI agents working together.</span>
            </div>
            <div className="command-stack">
              {[
                ["Eligibility", "92%", CheckCircle2],
                ["Risk", "Low", ShieldAlert],
                ["Win score", "68%", Target],
                ["Proposal", "Drafting", FilePenLine],
              ].map(([label, value, Icon], index) => (
                <motion.div
                  key={label}
                  animate={{ y: [0, index % 2 ? 8 : -8, 0] }}
                  transition={{ duration: 4, delay: index * 0.2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                  <strong>{value}</strong>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      <section className="landing-story">
        <div className="story-copy">
          <span>What this project does</span>
          <h2>A complete AI layer for government procurement.</h2>
          <p>
            Most tender teams jump between portals, PDFs, spreadsheets, emails, compliance documents, and proposal drafts.
            This project turns that scattered process into a single operating system for bid decisions.
          </p>
        </div>
        <div className="story-grid">
          {[
            ["01", "Collect", "Live tender data, departments, states, budgets, deadlines, EMD, categories, and portal sources."],
            ["02", "Understand", "AI summarization, Q&A, multilingual extraction, eligibility parsing, and technical requirement analysis."],
            ["03", "Decide", "Win prediction, risk analysis, capability gap scoring, competitor intelligence, and bid simulation."],
            ["04", "Submit", "Proposal generation, company profile autofill, alerts, document readiness, and action roadmap."],
          ].map(([num, title, text]) => (
            <motion.article key={title} whileHover={{ y: -6 }}>
              <small>{num}</small>
              <strong>{title}</strong>
              <p>{text}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="landing-source-cloud">
        <div className="landing-section-head">
          <span>Connected intelligence</span>
          <h2>All tender signals move into one clean product experience.</h2>
          <p>
            The project combines public procurement sources, company readiness data, AI modules, alerts,
            proposal tooling, and relationship intelligence so users do not feel trapped inside raw portal pages.
          </p>
        </div>
        <div className="source-marquee" aria-label="Supported tender intelligence sources">
          {[0, 1].map((row) => (
            <motion.div
              key={row}
              className="source-track"
              animate={{ x: row === 0 ? ["0%", "-50%"] : ["-50%", "0%"] }}
              transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
            >
              {[...sourceSystems, ...sourceSystems].map((source, index) => (
                <span className="source-pill" key={`${row}-${source}-${index}`}>
                  {source}
                </span>
              ))}
            </motion.div>
          ))}
        </div>
      </section>

      <section id="tour" className="landing-product-tour">
        <div className="landing-section-head">
          <span>Interactive product tour</span>
          <h2>Four stages. One connected tender operating system.</h2>
          <p>Click through the workflow to see how each part of the project supports a real bid team.</p>
        </div>
        <div className="tour-shell">
          <div className="tour-tabs">
            {productTour.map((item) => {
              const Icon = item.icon;
              const active = activeTour.key === item.key;
              return (
                <button key={item.key} className={active ? "active" : ""} onClick={() => setActiveTour(item)}>
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTour.key}
              className="tour-panel"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.28 }}
            >
              <div>
                <span>{activeTour.metric}</span>
                <h3>{activeTour.title}</h3>
                <p>{activeTour.text}</p>
              </div>
              <div className="tour-checks">
                {activeTour.bullets.map((bullet) => (
                  <div key={bullet}>
                    <CheckCircle2 size={16} />
                    {bullet}
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <section className="landing-comparison">
        <div className="comparison-copy">
          <span>Before and after</span>
          <h2>Replace scattered tender work with one guided decision flow.</h2>
          <p>
            TenderAI Pro is designed to make the platform feel like a product company website because the product itself
            is not just a listing page. It is a full workflow for opportunity discovery, qualification, risk review, and proposal readiness.
          </p>
        </div>
        <div className="comparison-table" role="table" aria-label="Manual tender work compared with TenderAI Pro">
          <div className="comparison-header" role="row">
            <span>Workflow</span>
            <span>Manual process</span>
            <span>TenderAI Pro</span>
          </div>
          {comparisonRows.map(([workflowName, before, after], index) => (
            <motion.article
              key={workflowName}
              role="row"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ delay: index * 0.05 }}
            >
              <strong>{workflowName}</strong>
              <p>{before}</p>
              <p>{after}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section id="platform" className="landing-section">
        <motion.div className="landing-section-head" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          <motion.span variants={fadeUp}>Platform</motion.span>
          <motion.h2 variants={fadeUp}>Built around the real tender workflow.</motion.h2>
          <motion.p variants={fadeUp}>
            The product covers discovery, eligibility, summarization, risk, competitor intelligence,
            bid pricing, proposal generation, alerts, multilingual extraction, and company readiness.
          </motion.p>
        </motion.div>
        <div className="landing-workflow">
          {workflow.map((item) => {
            const Icon = item.icon;
            return (
              <motion.article key={item.title} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                <Icon size={24} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </motion.article>
            );
          })}
        </div>
      </section>

      <section className="landing-architecture">
        <div className="landing-section-head">
          <span>Product architecture</span>
          <h2>Data, graph intelligence, AI agents, and workflow in one system.</h2>
          <p>
            The landing page now explains the real structure behind the project, so users understand why it feels more useful than a simple tender directory.
          </p>
        </div>
        <div className="architecture-canvas">
          {architectureLayers.map((layer, index) => {
            const Icon = layer.icon;
            return (
              <motion.article
                key={layer.title}
                className="architecture-layer"
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ delay: index * 0.08 }}
                whileHover={{ y: -6 }}
              >
                <div className="architecture-step">{String(index + 1).padStart(2, "0")}</div>
                <Icon size={24} />
                <h3>{layer.title}</h3>
                <p>{layer.text}</p>
              </motion.article>
            );
          })}
        </div>
      </section>

      <section className="landing-personas">
        <div className="landing-section-head compact">
          <span>Who it is for</span>
          <h2>Built for teams that need to decide, not just search.</h2>
          <p>Government contracting is operationally heavy. The landing page now explains how the product helps different users in the organization.</p>
        </div>
        <div className="persona-grid">
          {personas.map((persona, index) => (
            <motion.article
              key={persona.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.06 }}
              whileHover={{ y: -6 }}
            >
              <small>{String(index + 1).padStart(2, "0")}</small>
              <h3>{persona.title}</h3>
              <p>{persona.text}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="landing-deep-details">
        <div className="landing-section-head">
          <span>Project modules</span>
          <h2>Designed for every role in a bid team.</h2>
          <p>Leadership gets portfolio visibility. Analysts get tender intelligence. Proposal teams get generated structure. Compliance teams get readiness checks.</p>
        </div>
        <div className="detail-bands">
          {[
            { icon: Building2, title: "Company Digital Twin", text: "Stores sector, certifications, turnover, GeM/MSME/GST/PAN/DSC readiness, experience, team strength, and financial capacity." },
            { icon: BarChart3, title: "AI Health Score", text: "Scores company readiness, highlights strengths, identifies gaps, and creates a consulting-style action plan." },
            { icon: Languages, title: "Multi-Language Tender NLP", text: "Translates and extracts structured fields from regional tender text for broader India coverage." },
            { icon: BellRing, title: "Alert Center", text: "Tracks new matching tenders and sends timely signals so teams do not miss submission windows." },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title}>
                <Icon size={24} />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="landing-proof">
        <div className="proof-copy">
          <span>Why it feels different</span>
          <h2>Not a portal clone. A decision layer over procurement data.</h2>
          <p>
            The product combines tender data, company readiness, language understanding, graph intelligence,
            pricing simulation, and generative proposal workflows into one premium operating surface.
          </p>
        </div>
        <div className="proof-metrics">
          {proofPoints.map(([value, label]) => (
            <motion.div key={label} whileHover={{ y: -5 }}>
              <strong>{value}</strong>
              <span>{label}</span>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="landing-calculator">
        <div className="calculator-copy">
          <span>Interactive estimate</span>
          <h2>See how much manual review time the workflow can remove.</h2>
          <p>Use the sliders to model how many hours your team spends screening tenders before deciding whether to bid.</p>
        </div>
        <div className="calculator-card">
          <label>
            Tenders reviewed per month
            <strong>{monthlyBids}</strong>
            <input type="range" min="4" max="40" value={monthlyBids} onChange={(e) => setMonthlyBids(Number(e.target.value))} />
          </label>
          <label>
            Manual review hours per tender
            <strong>{hoursPerBid}</strong>
            <input type="range" min="2" max="20" value={hoursPerBid} onChange={(e) => setHoursPerBid(Number(e.target.value))} />
          </label>
          <motion.div className="calculator-result" key={savedHours} initial={{ scale: 0.96 }} animate={{ scale: 1 }}>
            <span>Potential review capacity unlocked</span>
            <strong>{savedHours.toLocaleString("en-IN")} hrs/mo</strong>
            <p>Before AI-assisted summarization, eligibility checks, risk scoring, and recommendation filtering.</p>
          </motion.div>
        </div>
      </section>

      <section id="features" className="landing-section">
        <motion.div className="landing-section-head" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          <motion.span variants={fadeUp}>Features</motion.span>
          <motion.h2 variants={fadeUp}>Everything in the project, presented as one premium product.</motion.h2>
        </motion.div>
        <div className="landing-feature-grid">
          {capabilities.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.button
                key={feature.title}
                onClick={() => navigate(index === 0 ? "/tenders" : "/dashboard")}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ delay: index * 0.04 }}
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon size={22} />
                <strong>{feature.title}</strong>
                <p>{feature.text}</p>
              </motion.button>
            );
          })}
        </div>
      </section>

      <section className="landing-trust">
        <div className="trust-copy">
          <span>Built for confidence</span>
          <h2>Trust, explainability, and operations are part of the product.</h2>
          <p>
            Tender teams need more than beautiful charts. They need reasons, checks, reminders, and risk signals that make every recommendation feel accountable.
          </p>
        </div>
        <div className="trust-grid">
          {trustItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.06 }}
                whileHover={{ y: -5 }}
              >
                <Icon size={22} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </motion.article>
            );
          })}
        </div>
      </section>

      <section id="coverage" className="landing-section landing-coverage">
        <div className="landing-section-head compact">
          <span>India coverage</span>
          <h2>Interactive tender heatmap by state and sector.</h2>
          <p>Hover for active tenders, budget value, and top category. Click any state to open filtered tenders.</p>
        </div>
        <div className="landing-map-shell">
          <IndiaMap height={520} />
        </div>
      </section>

      <section id="faq" className="landing-faq">
        <div className="landing-section-head">
          <span>FAQs</span>
          <h2>Questions buyers ask before trusting a tender intelligence platform.</h2>
        </div>
        <div className="faq-list">
          {faqs.map((faq, index) => {
            const open = openFaq === index;
            return (
              <article key={faq.q} className={open ? "open" : ""}>
                <button onClick={() => setOpenFaq(open ? -1 : index)}>
                  <span>{faq.q}</span>
                  <ArrowRight size={18} />
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.p
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                    >
                      {faq.a}
                    </motion.p>
                  )}
                </AnimatePresence>
              </article>
            );
          })}
        </div>
      </section>

      <section className="landing-final">
        <LineChart size={34} />
        <h2>Move from searching tenders to running a bid command center.</h2>
        <button className="btn btn-primary btn-xl" onClick={() => navigate("/dashboard")}>
          Start with dashboard <ArrowRight size={18} />
        </button>
      </section>
    </main>
  );
}
