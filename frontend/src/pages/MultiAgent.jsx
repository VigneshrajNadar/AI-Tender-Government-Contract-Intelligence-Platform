import { useState } from "react";
import { runAgentAnalysis } from "../api/client";
import { useLocation } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { BrainCircuit, Activity } from "lucide-react";
import { motion } from "framer-motion";

const AGENT_INFO = [
  { name: "Tender Reader", emoji: "TR", color: "#6366f1", desc: "Parsing document structure & deliverables", role: "Extraction" },
  { name: "Eligibility Agent", emoji: "EA", color: "#10b981", desc: "Checking qualification requirements", role: "Validation" },
  { name: "Financial Agent", emoji: "FA", color: "#f43f5e", desc: "Analyzing economics & profitability", role: "Analysis" },
  { name: "Legal Agent", emoji: "LA", color: "#8b5cf6", desc: "Reviewing clauses & hidden obligations", role: "Compliance" },
  { name: "Competitor Agent", emoji: "CA", color: "#0ea5e9", desc: "Mapping competitive landscape", role: "Intelligence" },
  { name: "Proposal Writer", emoji: "PW", color: "#ec4899", desc: "Drafting proposal strategy", role: "Generation" },
  { name: "Risk Agent", emoji: "RA", color: "#f59e0b", desc: "Identifying risks & red flags", role: "Analysis" },
  { name: "Forecast Agent", emoji: "FO", color: "#14b8a6", desc: "Predicting timeline extensions", role: "Prediction" },
  { name: "Planner Agent", emoji: "PA", color: "#3b82f6", desc: "Capacity and resourcing", role: "Strategy" },
  { name: "Coordinator Agent", emoji: "CO", color: "#f97316", desc: "Synthesizing final recommendation", role: "Orchestrator" },
];

export default function MultiAgent() {
  const location = useLocation();
  const [tenderId, setTenderId] = useState(location.state?.tenderId || "");
  const [running, setRunning] = useState(false);
  const [agentStates, setAgentStates] = useState({});
  const [results, setResults] = useState(null);
  const [unified, setUnified] = useState("");
  const [expandedAgent, setExpandedAgent] = useState(null);
  const [selectedAgents, setSelectedAgents] = useState(AGENT_INFO.map((a) => a.name));
  const [logs, setLogs] = useState([]);

  const addLog = (msg) => setLogs(prev => [msg, ...prev].slice(0, 10));

  const runAnalysis = async () => {
    if (!tenderId) return;
    setRunning(true);
    setResults(null);
    setUnified("");
    setExpandedAgent(null);
    setLogs([]);

    const initialStates = {};
    selectedAgents.forEach((name) => { initialStates[name] = "running"; });
    setAgentStates(initialStates);
    addLog("🚀 Initializing 10-Agent Swarm Protocol...");
    addLog("📡 Connecting to Llama 3.1-70B backend...");

    try {
      const res = await runAgentAnalysis(tenderId, null, selectedAgents);
      const data = res.data;

      const completed = {};
      data.agent_results.forEach((r) => { completed[r.agent] = r.status || "completed"; });
      setAgentStates(completed);
      setResults(data.agent_results);
      setUnified(data.unified_report);
      addLog("✅ Swarm coordination complete. Final report generated.");
    } catch (err) {
      const errStates = {};
      AGENT_INFO.forEach((a) => { errStates[a.name] = "error"; });
      setAgentStates(errStates);
      addLog("❌ Swarm failure: " + err.message);
    } finally {
      setRunning(false);
    }
  };

  const getAgentResult = (name) => results?.find((r) => r.agent === name || r.agent.includes(name.split(' ')[0]));

  return (
    <div className="page-content">
      <div className="section-header">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <BrainCircuit size={32} color="var(--accent-primary)" />
          <div>
            <h1 className="section-title">10-Agent Autonomous Swarm</h1>
            <p className="section-sub">Deploy a LangGraph-style multi-agent system where 10 specialized LLM roles collaborate in real-time</p>
          </div>
        </div>
      </div>

      <div className="card glow" style={{ marginBottom: 32, background: "var(--gradient-hero)" }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Swarm Command Center</h3>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-end", flexWrap: "wrap" }}>
          <div className="form-group" style={{ flex: "1 1 300px" }}>
            <label className="form-label">Tender ID</label>
            <input className="form-input" placeholder="e.g. GEM/2026/B/4521001" value={tenderId} onChange={(e) => setTenderId(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={runAnalysis} disabled={running || !tenderId || selectedAgents.length === 0} style={{ minWidth: 200 }}>
            {running ? <><span className="pulse"></span>Swarm Active...</> : `Deploy ${selectedAgents.length} Agents`}
          </button>
        </div>
      </div>

      <h3 style={{ fontWeight: 800, fontSize: 18, marginBottom: 16 }}>Agent Network Topology</h3>
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", 
        gap: 16, 
        marginBottom: 32,
        padding: 24,
        background: "var(--bg-glass)",
        borderRadius: 16,
        border: "1px solid var(--border)",
      }}>
        {AGENT_INFO.map((agent) => {
          const state = agentStates[agent.name];
          const result = getAgentResult(agent.name);
          const isSelected = selectedAgents.includes(agent.name);
          return (
            <motion.div key={agent.name}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: isSelected || results ? 1 : 0.4, scale: 1 }}
              onClick={() => {
                if (results) {
                  setExpandedAgent(expandedAgent === agent.name ? null : agent.name);
                } else if (!running) {
                  setSelectedAgents(prev => prev.includes(agent.name) ? prev.filter(n => n !== agent.name) : [...prev, agent.name]);
                }
              }}
              style={{ 
                cursor: results || !running ? "pointer" : "default", 
                background: state === "running" ? `${agent.color}15` : "var(--bg-card)",
                border: state === "running" ? `1px solid ${agent.color}50` : "1px solid var(--border)",
                boxShadow: state === "running" ? `0 0 20px ${agent.color}20` : "none",
                borderRadius: 12, padding: 16, transition: "all 0.3s"
              }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ background: `linear-gradient(135deg, ${agent.color}, ${agent.color}dd)`, color: "#fff", width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, borderRadius: 10, boxShadow: `0 4px 10px ${agent.color}40`, fontWeight: 800 }}>
                    {agent.emoji}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{agent.name}</div>
                    <div style={{ fontSize: 10, color: agent.color, fontWeight: 800, textTransform: "uppercase", letterSpacing: 0.5 }}>{agent.role}</div>
                  </div>
                </div>
                <div>
                  {state === "running" && <div className="spinner-small" style={{ borderColor: `${agent.color} transparent transparent transparent` }} />}
                  {state === "completed" && <span style={{ color: "#10b981", fontSize: 18 }}>✓</span>}
                </div>
              </div>
              <div style={{ fontSize: 12, lineHeight: 1.4, color: "var(--text-secondary)" }}>{agent.desc}</div>
              {result && (
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--border)", fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}>
                  {expandedAgent === agent.name ? "Hide Report" : "View Report →"}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {running && (
        <div className="card" style={{ padding: 24, background: "#0a0a0a", color: "#00ffcc", fontFamily: "monospace", minHeight: 150, border: "1px solid var(--border-accent)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}><Activity size={16} /> Live Swarm Telemetry</div>
          {logs.map((l, i) => <div key={i} style={{ fontSize: 13, opacity: 1 - i*0.1 }}>&gt; {l}</div>)}
        </div>
      )}

      {results && (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {expandedAgent && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ borderColor: AGENT_INFO.find(a => a.name === expandedAgent)?.color }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: AGENT_INFO.find(a => a.name === expandedAgent)?.color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: 18 }}>
                  {AGENT_INFO.find(a => a.name === expandedAgent)?.emoji}
                </div>
                <h3 style={{ margin: 0 }}>{expandedAgent} Report</h3>
              </div>
              <div className="markdown-body">
                <ReactMarkdown>{getAgentResult(expandedAgent)?.content || "No detailed output."}</ReactMarkdown>
              </div>
            </motion.div>
          )}

          <div className="card glow">
            <h3 style={{ fontWeight: 800, marginBottom: 20, display: "flex", alignItems: "center", gap: 10 }}>
              <BrainCircuit size={24} color="var(--accent-primary)" />
              Unified Swarm Intelligence Briefing
            </h3>
            
            {typeof unified === 'object' && unified !== null ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <div className="card" style={{ background: "var(--bg-glass)" }}>
                    <div style={{ fontSize: 12, textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 8, fontWeight: 700 }}>Decision</div>
                    <div style={{ fontSize: 28, fontWeight: 900, color: unified.recommendation?.decision === 'GO' ? '#10b981' : unified.recommendation?.decision === 'NO-GO' ? '#f43f5e' : '#f59e0b' }}>
                      {unified.recommendation?.decision}
                    </div>
                    <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 8 }}>{unified.recommendation?.reasoning}</div>
                  </div>
                  <div className="card" style={{ background: "var(--bg-glass)" }}>
                    <div style={{ fontSize: 12, textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 8, fontWeight: 700 }}>Opportunity Score</div>
                    <div style={{ fontSize: 28, fontWeight: 900, color: "var(--accent-primary)" }}>{unified.recommendation?.opportunity_score}/100</div>
                    <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 8 }}>Confidence: {unified.recommendation?.confidence_level}</div>
                  </div>
                </div>

                <div>
                  <h4 style={{ fontWeight: 700, marginBottom: 12 }}>Top Strategies</h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {unified.strategies?.map((strat, i) => (
                      <div key={i} className="card" style={{ padding: 16, background: "var(--bg-glass)", borderLeft: "4px solid var(--accent-primary)" }}>
                        <div style={{ fontWeight: 700, marginBottom: 4 }}>{strat.title}</div>
                        <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{strat.description}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <div>
                    <h4 style={{ fontWeight: 700, marginBottom: 12 }}>Action Items (48h)</h4>
                    <ul style={{ paddingLeft: 20, margin: 0, fontSize: 13 }}>
                      {unified.action_items?.map((act, i) => (
                        <li key={i} style={{ marginBottom: 8 }}>
                          <span style={{ color: act.urgency === 'High' ? '#f43f5e' : act.urgency === 'Medium' ? '#f59e0b' : '#10b981', fontWeight: 600 }}>[{act.urgency}]</span> {act.task}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 style={{ fontWeight: 700, marginBottom: 12 }}>Risk Overview</h4>
                    <div className="card" style={{ background: "rgba(244, 63, 94, 0.05)", border: "1px solid rgba(244, 63, 94, 0.2)", padding: 16 }}>
                      <div style={{ fontWeight: 700, color: "#f43f5e", marginBottom: 4 }}>Severity: {unified.risk_overview?.severity}</div>
                      <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{unified.risk_overview?.key_risk}</div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="markdown-body">
                <ReactMarkdown>{String(unified)}</ReactMarkdown>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
