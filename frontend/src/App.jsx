import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CompanyProvider } from "./context/CompanyContext";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

// Existing pages
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import TenderBrowser from "./pages/TenderBrowser";
import TenderDetail from "./pages/TenderDetail";
import Recommendations from "./pages/Recommendations";
import AISummarizer from "./pages/AISummarizer";
import EligibilityChecker from "./pages/EligibilityChecker";
import RiskAnalysis from "./pages/RiskAnalysis";
import MultiAgent from "./pages/MultiAgent";
import WinPredictor from "./pages/WinPredictor";
import Simulator from "./pages/Simulator";
import CompetitorIntel from "./pages/CompetitorIntel";
import ProposalGenerator from "./pages/ProposalGenerator";
import AlertCenter from "./pages/AlertCenter";
import CompanyProfile from "./pages/CompanyProfile";
import CompanyHealthScore from "./pages/CompanyHealthScore";

// New AI Feature pages
import FraudDetection from "./pages/FraudDetection";
import BidOptimizer from "./pages/BidOptimizer";
import KnowledgeGraph from "./pages/KnowledgeGraph";
import TenderQA from "./pages/TenderQA";
import CapabilityGap from "./pages/CapabilityGap";
import MarketForecast from "./pages/MarketForecast";
import MultiLanguage from "./pages/MultiLanguage";
import AutoFill from "./pages/AutoFill";
import AICopilot from "./pages/AICopilot";
import PolicyAssistant from "./pages/PolicyAssistant";

// Phase 1 Additions
import TenderDifficulty from "./pages/TenderDifficulty";
import VendorPartners from "./pages/VendorPartners";
import DepartmentIntel from "./pages/DepartmentIntel";
import GrowthPlanner from "./pages/GrowthPlanner";
import BidReviewer from "./pages/BidReviewer";

// Phase 2
import LearningEngine from "./pages/LearningEngine";

// Phase 3
import ProjectCapacity from "./pages/ProjectCapacity";
import SimilaritySearch from "./pages/SimilaritySearch";
import WinAnalysis from "./pages/WinAnalysis";
import ContractRisk from "./pages/ContractRisk";

// ML System
import MLDashboard from "./pages/MLDashboard";

// Page transition wrapper
const pageVariants = {
  initial: { opacity: 0, y: 14, scale: 0.99 },
  in: { opacity: 1, y: 0, scale: 1 },
  out: { opacity: 0, y: -8, scale: 0.99 },
};
const pageTransition = { type: "spring", stiffness: 350, damping: 30, mass: 0.8 };

function AnimatedPage({ children }) {
  return (
    <motion.div
      initial="initial" animate="in" exit="out" variants={pageVariants}
      transition={pageTransition}
      style={{ willChange: "transform, opacity" }}>
      {children}
    </motion.div>
  );
}

function AppRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/dashboard" element={<AnimatedPage><Dashboard /></AnimatedPage>} />
        <Route path="/tenders" element={<AnimatedPage><TenderBrowser /></AnimatedPage>} />
        <Route path="/tenders/:id" element={<AnimatedPage><TenderDetail /></AnimatedPage>} />
        <Route path="/recommendations" element={<AnimatedPage><Recommendations /></AnimatedPage>} />
        <Route path="/summarizer" element={<AnimatedPage><AISummarizer /></AnimatedPage>} />
        <Route path="/eligibility" element={<AnimatedPage><EligibilityChecker /></AnimatedPage>} />
        <Route path="/risk" element={<AnimatedPage><RiskAnalysis /></AnimatedPage>} />
        <Route path="/agents" element={<AnimatedPage><MultiAgent /></AnimatedPage>} />
        <Route path="/predictor" element={<AnimatedPage><WinPredictor /></AnimatedPage>} />
        <Route path="/simulator" element={<AnimatedPage><Simulator /></AnimatedPage>} />
        <Route path="/competitors" element={<AnimatedPage><CompetitorIntel /></AnimatedPage>} />
        <Route path="/proposals" element={<AnimatedPage><ProposalGenerator /></AnimatedPage>} />
        <Route path="/alerts" element={<AnimatedPage><AlertCenter /></AnimatedPage>} />
        <Route path="/company" element={<AnimatedPage><CompanyProfile /></AnimatedPage>} />
        <Route path="/health-score" element={<AnimatedPage><CompanyHealthScore /></AnimatedPage>} />

        {/* New AI Features */}
        <Route path="/bid-optimizer" element={<AnimatedPage><BidOptimizer /></AnimatedPage>} />
        <Route path="/tender-qa" element={<AnimatedPage><TenderQA /></AnimatedPage>} />
        <Route path="/capability-gap" element={<AnimatedPage><CapabilityGap /></AnimatedPage>} />
        <Route path="/market-forecast" element={<AnimatedPage><MarketForecast /></AnimatedPage>} />
        <Route path="/autofill" element={<AnimatedPage><AutoFill /></AnimatedPage>} />
        <Route path="/copilot" element={<AnimatedPage><AICopilot /></AnimatedPage>} />
        <Route path="/policy-assistant" element={<AnimatedPage><PolicyAssistant /></AnimatedPage>} />

        {/* Phase 1 Routes */}
        <Route path="/tender-difficulty" element={<AnimatedPage><TenderDifficulty /></AnimatedPage>} />
        <Route path="/vendor-partners" element={<AnimatedPage><VendorPartners /></AnimatedPage>} />
        <Route path="/department-intel" element={<AnimatedPage><DepartmentIntel /></AnimatedPage>} />
        <Route path="/growth-plan" element={<AnimatedPage><GrowthPlanner /></AnimatedPage>} />
        <Route path="/bid-review" element={<AnimatedPage><BidReviewer /></AnimatedPage>} />
        
        {/* Phase 2 Routes */}
        <Route path="/learning-engine" element={<AnimatedPage><LearningEngine /></AnimatedPage>} />
        
        {/* Phase 3 Routes */}
        <Route path="/capacity" element={<AnimatedPage><ProjectCapacity /></AnimatedPage>} />
        <Route path="/similarity" element={<AnimatedPage><SimilaritySearch /></AnimatedPage>} />
        <Route path="/win-analysis" element={<AnimatedPage><WinAnalysis /></AnimatedPage>} />
        <Route path="/contract-risk" element={<AnimatedPage><ContractRisk /></AnimatedPage>} />

        {/* ML System */}
        <Route path="/ml-dashboard" element={<AnimatedPage><MLDashboard /></AnimatedPage>} />
      </Routes>
    </AnimatePresence>
  );
}

function AppShell() {
  const [copilotOpen, setCopilotOpen] = useState(false);
  const location = useLocation();

  // Global ⌘K shortcut
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCopilotOpen(true);
      }
      if (e.key === "Escape") setCopilotOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  if (location.pathname === "/") {
    return (
      <div className="public-layout">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<AnimatedPage><LandingPage /></AnimatedPage>} />
          </Routes>
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar onCopilotOpen={() => setCopilotOpen(true)} />
      <div className="main-content">
        <Navbar onCopilotOpen={() => setCopilotOpen(true)} />
        <AppRoutes />
      </div>
      {/* Global AI Copilot Overlay */}
      <AnimatePresence>
        {copilotOpen && (
          <AICopilot isModal onClose={() => setCopilotOpen(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <CompanyProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </CompanyProvider>
  );
}
