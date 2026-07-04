import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BrainCircuit, Database, RefreshCw, BarChart, Server, CheckCircle2, AlertTriangle, Play, ChevronRight, Activity } from "lucide-react";

const API_BASE_URL = "http://localhost:8000";

export default function MLDashboard() {
  const [stats, setStats] = useState(null);
  const [models, setModels] = useState(null);
  const [retrain, setRetrain] = useState(null);
  const [loading, setLoading] = useState(true);
  const [training, setTraining] = useState(false);
  const [trainStatus, setTrainStatus] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, modelsRes, retrainRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/ml/dataset-stats`),
        fetch(`${API_BASE_URL}/api/ml/models`),
        fetch(`${API_BASE_URL}/api/ml/retrain-status`),
      ]);
      setStats(await statsRes.json());
      setModels(await modelsRes.json());
      setRetrain(await retrainRes.json());
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleTrainAll = async () => {
    setTraining(true);
    setTrainStatus("Training models in background...");
    try {
      const res = await fetch(`${API_BASE_URL}/api/ml/train-all`, { method: "POST" });
      const data = await res.json();
      setTrainStatus(`Successfully trained ${data.models_trained} models. Failed: ${data.models_failed}`);
      fetchData();
    } catch (e) {
      setTrainStatus("Training failed.");
    }
    setTraining(false);
  };

  if (loading) {
    return (
      <div className="page-container" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title-wrap">
          <BrainCircuit className="page-icon" />
          <div>
            <h1 className="page-title">ML Pipeline Dashboard</h1>
            <p className="page-subtitle">Manage, monitor, and retrain predictive models</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-secondary" onClick={fetchData}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={handleTrainAll} disabled={training}>
            {training ? <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : <Play size={16} />}
            {training ? "Training..." : "Train All Models"}
          </button>
        </div>
      </div>

      {trainStatus && (
        <div style={{ padding: 15, background: "rgba(16, 185, 129, 0.1)", color: "#10b981", borderRadius: 8, marginBottom: 20, border: "1px solid rgba(16, 185, 129, 0.2)" }}>
          {trainStatus}
        </div>
      )}

      {/* Dataset Stats */}
      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", marginBottom: 30 }}>
        <div className="card stat-card">
          <div className="stat-icon"><Database size={20} /></div>
          <div className="stat-label">Total Scraped Tenders</div>
          <div className="stat-value">{stats?.dataset_summary?.total_tenders?.toLocaleString()}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon"><CheckCircle2 size={20} /></div>
          <div className="stat-label">Awarded Tenders</div>
          <div className="stat-value">{stats?.dataset_summary?.awarded_tenders_collected?.toLocaleString()}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon"><BarChart size={20} /></div>
          <div className="stat-label">Generated Bid History</div>
          <div className="stat-value">{stats?.dataset_summary?.total_bid_records?.toLocaleString()}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon"><Server size={20} /></div>
          <div className="stat-label">Time-Series Months</div>
          <div className="stat-value">{stats?.dataset_summary?.timeseries_months?.toLocaleString()}</div>
        </div>
      </div>

      <div className="grid">
        {/* Model Registry */}
        <div className="card" style={{ gridColumn: "span 2" }}>
          <h2 className="section-title">Model Registry</h2>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Model Name</th>
                  <th>Algorithm</th>
                  <th>Status</th>
                  <th>Trained On</th>
                  <th>Metrics</th>
                </tr>
              </thead>
              <tbody>
                {models?.models?.map(m => (
                  <tr key={m.model_name}>
                    <td><strong>{m.model_name}</strong><br/><span style={{fontSize: 11, color: "var(--text-muted)"}}>{m.description?.substring(0, 50)}...</span></td>
                    <td>{m.algorithm}</td>
                    <td>
                      {m.available ? (
                        <span className="badge badge-success">Available</span>
                      ) : (
                        <span className="badge badge-warning">Pending</span>
                      )}
                    </td>
                    <td>{m.available ? `${m.training_samples?.toLocaleString()} records` : "N/A"}</td>
                    <td>
                      {m.accuracy && `Acc: ${(m.accuracy * 100).toFixed(1)}% `}
                      {m.f1_score && `F1: ${(m.f1_score * 100).toFixed(1)}% `}
                      {m.r2_score && `R2: ${m.r2_score} `}
                      {m.silhouette_score && `Silhouette: ${m.silhouette_score}`}
                      {!m.available && "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Retrain Status */}
        <div className="card">
          <h2 className="section-title">Auto-Retrain Recommendations</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
            {retrain?.recommendations?.map(r => (
              <div key={r.model} style={{ padding: 15, background: "var(--surface)", borderRadius: 8, border: "1px solid var(--border)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
                  <strong style={{ fontSize: 14 }}>{r.model}</strong>
                  <span className={`badge ${r.action === "TRAIN" ? "badge-danger" : r.action === "RETRAIN" ? "badge-warning" : "badge-success"}`}>
                    {r.action}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{r.reason}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
