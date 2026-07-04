import axios from "axios";

const API_BASE = "http://localhost:8000";

const client = axios.create({
  baseURL: API_BASE,
  timeout: 300000, // 5 minutes to allow for massive LLM generations without timing out
});

// Tenders
export const getForecast = (category, state) => client.get("/api/advanced/forecast", { params: { category, state } });
export const fraudDetection = (category, state) => client.get("/api/advanced/fraud-detect", { params: { category, state } });
export const bidOptimize = (data) => client.post("/api/advanced/bid-optimize", data);
export const knowledgeGraph = (category) => client.get("/api/advanced/knowledge-graph", { params: { category } });
export const xaiRecommend = (companyProfile) => client.post("/api/advanced/xai-recommend", { company_profile: companyProfile });
export const tenderQA = (tenderId, question, history) => client.post("/api/advanced/tender-qa", { tender_id: tenderId, question, conversation_history: history });
export const capabilityGap = (tenderId, companyProfile) => client.post("/api/advanced/capability-gap", { tender_id: tenderId, company_profile: companyProfile });

// Phase 1 Additions
export const tenderDifficulty = (tenderId) => client.post("/api/phase1/difficulty", { tender_id: tenderId });
export const vendorPartners = (tenderId, companyProfile) => client.post("/api/phase1/vendor-partners", { tender_id: tenderId, company_profile: companyProfile });
export const departmentIntel = (departmentName) => client.get("/api/phase1/department-intel", { params: { department_name: departmentName } });
export const growthPlan = (companyProfile) => client.post("/api/phase1/growth-plan", { company_profile: companyProfile });
export const bidReview = (tenderId, companyProfile) => client.post("/api/phase1/bid-review", { tender_id: tenderId, company_profile: companyProfile });

export const getTenders = (params) => client.get("/api/tenders", { params });
export const getTenderById = (id) => client.get(`/api/tenders/${id}`);
export const getTenderStats = () => client.get("/api/tenders/stats");
export const getStatsByState = () => client.get("/api/tenders/stats/by-state");
export const triggerScrape = () => client.post("/api/tenders/scrape");

// AI Analysis
export const summarizeTender = (tenderId) => client.post("/api/ai/summarize", { tender_id: tenderId });
export const checkEligibility = (tenderId, companyProfile) => client.post("/api/ai/eligibility", { tender_id: tenderId, company_profile: companyProfile });
export const analyzeRisk = (tenderId) => client.post("/api/ai/risk", { tender_id: tenderId });
export const uploadPDF = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return client.post("/api/ai/upload-pdf-summary", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

// Recommendations
export const getRecommendations = (profile) => client.post("/api/recommendations", profile);

// Analytics
export const getCompetitorIntel = (params) => client.get("/api/analytics/competitors", { params });
export const predictWinProbability = (params) => client.get("/api/analytics/win-probability", { params });
export const runMonteCarlo = (params) => client.get("/api/analytics/monte-carlo", { params });
export const getStateMapData = () => client.get("/api/analytics/state-map");

// Proposals
export const generateProposal = (tenderId, companyProfile) => client.post("/api/proposals/generate", {
    tender_id: tenderId,
    company_profile: companyProfile,
  });

// Multi-Agent
export const runAgentAnalysis = (tenderId, companyProfile, selectedAgents = null) => client.post("/api/agents/analyze", {
  tender_id: tenderId,
  company_profile: companyProfile,
  selected_agents: selectedAgents
});

export const getNotifications = () => client.get("/api/agents/notifications");
export const markNotificationRead = (id) => client.put(`/api/agents/notifications/${id}/read`);

// Company Profile
export const getCompanyProfile = () => client.get("/api/company/profile");
export const saveCompanyProfile = (data) => client.post("/api/company/profile", data);
export const getHealthScore = () => client.get("/api/company/health-score");
export const getKnowledgeGraph = () => client.get("/api/company/knowledge-graph");
export const getCompanyAnalytics = () => client.get("/api/company/analytics");

// ── Advanced AI Features (11-20) ────────────────────────────────
const ADV = "/api/advanced";

// Feature 11 — Fraud Detection
export const detectFraud = (params) => client.post(`${ADV}/fraud-detect`, null, { params });

// Feature 12 — Bid Optimizer
export const optimizeBid = (data) => client.post(`${ADV}/bid-optimize`, data);

// Feature 13 — Knowledge Graph
export const getAdvancedKnowledgeGraph = (category) => client.get(`${ADV}/knowledge-graph`, { params: { category } });

// Feature 14 — XAI Recommendations
export const getXAIRecommendations = (companyProfile) => client.post(`${ADV}/xai-recommend`, { company_profile: companyProfile });

// Feature 15 — Tender Q&A
export const askTenderQA = (tenderId, question, history = []) => client.post(`${ADV}/tender-qa`, {
    tender_id: tenderId, question, conversation_history: history,
  });

// Feature 16 — Capability Gap
export const analyzeCapabilityGap = (tenderId, companyProfile) => client.post(`${ADV}/capability-gap`, {
    tender_id: tenderId, company_profile: companyProfile,
  });

// Feature 17 — Market Forecast
export const getMarketForecast = () => client.get(`${ADV}/market-forecast`);

// Feature 18 — Translate Tender
export const translateTender = (text, sourceLang = "auto") => client.post(`${ADV}/translate-tender`, {
    text, source_language: sourceLang, target_language: "English",
  });

// Feature 19 — Auto-Fill from text
export const autofillProfile = (documentText, documentType = "registration") => client.post(`${ADV}/autofill-profile`, {
    document_text: documentText, document_type: documentType,
  });

// Feature 19b — Auto-Fill from PDF
export const autofillPDF = (file) => {
  const fd = new FormData();
  fd.append("file", file);
  return client.post(`${ADV}/autofill-pdf`, fd, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

// Feature 20 — AI Copilot
export const chatWithCopilot = (message, history = [], companyProfile = null) => client.post(`${ADV}/copilot`, {
    message, conversation_history: history, company_profile: companyProfile,
  });

// Phase 3 Features
export const checkProjectCapacity = (tenderId, companyProfile) => client.post(`${ADV}/project-capacity`, { tender_id: tenderId, company_profile: companyProfile });
export const searchSimilarTenders = (tenderId) => client.post(`${ADV}/similarity-search`, { tender_id: tenderId });
export const analyzeWinHistory = (companyProfile) => client.post(`${ADV}/win-analysis`, { company_profile: companyProfile });
export const analyzeContractRisk = (tenderId) => client.post(`${ADV}/contract-risk`, { tender_id: tenderId });

export default client;
