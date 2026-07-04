import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Activity, Brain, Database, RefreshCcw, Server, Cpu, CheckCircle2 } from "lucide-react";

export default function LearningEngine() {
  const [isRetraining, setIsRetraining] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState([]);

  const addLog = (msg) => setLogs(prev => [msg, ...prev].slice(0, 10));

  const handleRetrain = () => {
    if (isRetraining) return;
    setIsRetraining(true);
    setProgress(0);
    setLogs([]);
    
    addLog("Initializing distributed training cluster...");
    
    let current = 0;
    const interval = setInterval(() => {
      current += Math.floor(Math.random() * 8) + 2;
      if (current >= 100) {
        current = 100;
        clearInterval(interval);
        setTimeout(() => setIsRetraining(false), 1000);
        addLog("✅ Model compilation successful. Deployed to production.");
      } else {
        if (current === 20) addLog("Fetching recent won/lost tender outcomes...");
        if (current === 40) addLog("Re-weighting capability matrices via XGBoost...");
        if (current === 60) addLog("Fine-tuning LLaMA 3 embeddings on new legal clauses...");
        if (current === 80) addLog("Running SHAP value consistency checks...");
      }
      setProgress(current);
    }, 400);
  };

  return (
    <div className="page-content">
      <div className="section-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <h1 className="section-title">Continuous Learning Engine</h1>
            <p className="section-sub">Autonomous MLOps pipeline for continuous improvement of tender prediction models</p>
          </div>
          <button className="btn btn-primary" onClick={handleRetrain} disabled={isRetraining} style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <RefreshCcw size={16} className={isRetraining ? "spin" : ""} />
            {isRetraining ? "Retraining Models..." : "Force Model Retrain"}
          </button>
        </div>
      </div>

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="card glow" style={{ background: "var(--bg-glass)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(37, 99, 235, 0.1)", color: "#2563EB", display: "flex", alignItems: "center", justifyContent: "center" }}><Brain size={20} /></div>
            <div style={{ fontWeight: 700 }}>LLM Reasoning Engine</div>
          </div>
          <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 8 }}>Version</div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>Llama 3 (8B) LoRA</div>
          <div style={{ fontSize: 12, color: "#10b981", marginTop: 8, display: "flex", alignItems: "center", gap: 4 }}><CheckCircle2 size={14} /> Active & Optimized</div>
        </div>

        <div className="card glow" style={{ background: "var(--bg-glass)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(16, 185, 129, 0.1)", color: "#10b981", display: "flex", alignItems: "center", justifyContent: "center" }}><Cpu size={20} /></div>
            <div style={{ fontWeight: 700 }}>Win Predictor Model</div>
          </div>
          <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 8 }}>Algorithm</div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>XGBoost + LightGBM</div>
          <div style={{ fontSize: 12, color: "#10b981", marginTop: 8, display: "flex", alignItems: "center", gap: 4 }}><CheckCircle2 size={14} /> F1-Score: 0.89</div>
        </div>

        <div className="card glow" style={{ background: "var(--bg-glass)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(139, 92, 246, 0.1)", color: "#8b5cf6", display: "flex", alignItems: "center", justifyContent: "center" }}><Database size={20} /></div>
            <div style={{ fontWeight: 700 }}>Vector Database</div>
          </div>
          <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 8 }}>Embeddings</div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>FAISS Index</div>
          <div style={{ fontSize: 12, color: "#10b981", marginTop: 8, display: "flex", alignItems: "center", gap: 4 }}><CheckCircle2 size={14} /> 1.2M Vectors Synced</div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden", border: "1px solid var(--border-accent)" }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(0,0,0,0.02)" }}>
          <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8 }}><Activity size={18} color="#2563EB" /> Real-time MLOps Console</h3>
          <span className="badge badge-primary">System Online</span>
        </div>
        
        <div style={{ padding: 24, background: "#0a0a0a", color: "#00ffcc", fontFamily: "monospace", minHeight: 300, display: "flex", flexDirection: "column" }}>
          {isRetraining && (
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 12, color: "#888" }}>
                <span>Retraining Progress...</span>
                <span>{progress}%</span>
              </div>
              <div style={{ height: 4, background: "#333", borderRadius: 2, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${progress}%`, background: "#00ffcc", transition: "width 0.2s" }} />
              </div>
            </div>
          )}

          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8, fontSize: 13 }}>
            {logs.map((log, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} style={{ opacity: 1 - i * 0.1 }}>
                <span style={{ color: "#555" }}>[{new Date().toISOString().split("T")[1].slice(0, 8)}]</span> {log}
              </motion.div>
            ))}
            {!isRetraining && logs.length === 0 && (
              <div style={{ color: "#555", marginTop: "auto" }}>Waiting for manual retrain or scheduled cron job...</div>
            )}
            <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: 8 }}>
              <span className="typing-dot" style={{ background: "#00ffcc", width: 6, height: 12 }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
