import { useState, useEffect, useMemo, useRef } from "react";
import { motion } from "framer-motion";
import axios from "axios";

// Using ForceGraph2D for "M.Tech level"graph analysis of cartels
import ForceGraph2D from "react-force-graph-2d";

const API = "http://localhost:8000/api/advanced";

export default function FraudDetection() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const graphRef = useRef();

  useEffect(() => {
    axios.get(`${API}/fraud-detect`).then((r) => {
      setData(r.data);
      setLoading(false);
    }).catch(console.error);
  }, []);

  const getSeverityColor = (sev) => {
    if (sev === "Critical") return "#ef4444"; // Red
    if (sev === "High") return "#f97316"; // Orange
    if (sev === "Medium") return "#eab308"; // Yellow
    return "#3b82f6";
  };

  const graphData = useMemo(() => {
    if (!data?.network) return { nodes: [], links: [] };
    const nodes = data.network.nodes.map(n => ({ ...n, val: n.type === "company" ? (n.wins * 2 + 5) : 3 }));
    const links = data.network.edges.map(e => ({ source: e.source, target: e.target, won: e.won }));
    return { nodes, links };
  }, [data]);

  return (
    <div className="page-content">
      <div className="section-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}></div>
            <div>
              <h1 className="section-title" style={{ marginBottom: 2 }}>Procurement Fraud Detection</h1>
              <p className="section-sub">Isolation Forest + Network Analytics for Cartel & PAC Abuse Detection</p>
            </div>
          </div>
          {data && (
            <div style={{ display: "flex", alignItems: "center", gap: 12, background: "rgba(0,0,0,0.3)", padding: "10px 16px", borderRadius: 12, border: "1px solid var(--border)" }}>
              <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Red Flag Index</div>
              <div style={{ fontSize: 24, fontWeight: 900, color: data.red_flag_index> 50 ? "#ef4444" : "#f59e0b" }}>
                {data.red_flag_index}/100
              </div>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: 100, gap: 16 }}>
          <div className="spinner" style={{ width: 32, height: 32, borderTopColor: "#ef4444" }} />
          <div style={{ fontWeight: 700 }}>Analyzing Bidding Cartels & Anomalies…</div>
          <div style={{ fontSize: 13, color: "var(--text-muted)" }}>Scanning recent tenders for EMD abuse, single-bidder pacs, and cover bids.</div>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          
          {/* Executive Risk Summary */}
          <div className="grid-4" style={{ gap: 16 }}>
            {[
              { label: "Analyzed Bids", val: data.total_bids_analyzed, icon: "AB", color: "#6366f1" },
              { label: "Cartel Suspects", val: data.risk_summary.cartel_suspects, icon: "CS", color: "#ef4444" },
              { label: "PAC / Single Bidder", val: data.risk_summary.single_bidder_tenders, icon: "PS", color: "#f97316" },
              { label: "Corrigendum Manipulation", val: data.risk_summary.corrigendum_manipulations, icon: "⏳", color: "#eab308" },
            ].map(s => (
              <div key={s.label} className="card" style={{ display: "flex", alignItems: "center", gap: 16, padding: "20px" }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: `${s.color}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>
                  {s.icon}
                </div>
                <div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: s.color, lineHeight: 1.2 }}>{s.val}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>{s.label}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid-2" style={{ gap: 24 }}>
            {/* Anomaly Ledger */}
            <div className="card" style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <div style={{ fontWeight: 800, fontSize: 15 }}>Critical AI Anomalies</div>
                <div className="badge" style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)" }}>
                  {data.anomalies_detected} Detected
                </div>
              </div>

              <div style={{ flex: 1, overflowY: "auto", maxHeight: 500, display: "flex", flexDirection: "column", gap: 12, paddingRight: 8 }}>
                {data.anomalies.map((a, i) => (
                  <div key={i} style={{
                    padding: 14, borderRadius: 10, background: "rgba(255,255,255,0.02)",
                    border: `1px solid ${getSeverityColor(a.severity)}30`,
                    borderLeft: `4px solid ${getSeverityColor(a.severity)}`
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                      <div style={{ fontWeight: 700 }}>{a.company}</div>
                      <div className="badge" style={{ background: `${getSeverityColor(a.severity)}15`, color: getSeverityColor(a.severity), fontSize: 10, border: `1px solid ${getSeverityColor(a.severity)}30` }}>Score: {a.anomaly_score}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Tender: {a.tender_id}</div>
                      <div style={{ width: 4, height: 4, borderRadius: 2, background: "var(--border)" }} />
                      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Bid: ₹{a.bid_amount} Cr</div>
                    </div>
                    <div style={{ fontSize: 12, color: "#fecdd3", background: "rgba(239,68,68,0.05)", padding: "6px 10px", borderRadius: 6, lineHeight: 1.4 }}>
                      <strong style={{ color: getSeverityColor(a.severity) }}>[{a.fraud_type}]</strong> {a.reason}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              {/* Cartel Concentration */}
              <div className="card">
                <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 16 }}>Win Concentration (Ring Bidding Suspects)</div>
                <table style={{ width: "100%", fontSize: 13, borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ color: "var(--text-muted)", borderBottom: "1px solid var(--border)" }}>
                      <th style={{ textAlign: "left", paddingBottom: 8, fontWeight: 600 }}>Vendor</th>
                      <th style={{ textAlign: "right", paddingBottom: 8, fontWeight: 600 }}>Wins / Bids</th>
                      <th style={{ textAlign: "right", paddingBottom: 8, fontWeight: 600 }}>Win Rate</th>
                      <th style={{ textAlign: "center", paddingBottom: 8, fontWeight: 600 }}>Flag</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.win_concentration.map((c, i) => (
                      <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                        <td style={{ padding: "10px 0", fontWeight: c.suspicious ? 700 : 500, color: c.suspicious ? "#ef4444" : "inherit" }}>
                          {c.company}
                        </td>
                        <td style={{ textAlign: "right" }}>{c.wins} / {c.total_bids}</td>
                        <td style={{ textAlign: "right", fontWeight: 700 }}>{c.win_rate}%</td>
                        <td style={{ textAlign: "center", fontSize: 16 }}>{c.suspicious ? "" : ""}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Force Directed Graph of Vendor Connections */}
              <div className="card" style={{ flex: 1, padding: 0, overflow: "hidden", position: "relative", minHeight: 300 }}>
                <div style={{ position: "absolute", top: 16, left: 16, fontWeight: 800, fontSize: 15, zIndex: 10, background: "rgba(15,15,20,0.8)", padding: "4px 12px", borderRadius: 8 }}>Bidder Network Graph
                </div>
                <div style={{ position: "absolute", bottom: 16, left: 16, zIndex: 10, display: "flex", gap: 12, fontSize: 11, background: "rgba(15,15,20,0.8)", padding: "6px 12px", borderRadius: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}><div style={{ width: 10, height: 10, borderRadius: 5, background: "#ef4444" }} />Suspect Vendor</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}><div style={{ width: 10, height: 10, borderRadius: 5, background: "#3b82f6" }} />Vendor</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}><div style={{ width: 10, height: 10, borderRadius: 0, background: "#10b981" }} />Tender</div>
                </div>
                
                <ForceGraph2D
                  ref={graphRef}
                  width={600}
                  height={350}
                  graphData={graphData}
                  nodeRelSize={4}
                  nodeColor={(node) => {
                    if (node.type === "tender") return "#10b981";
                    return node.suspicious ? "#ef4444" : "#3b82f6";
                  }}
                  nodeVal="val" linkColor={(link) => link.won ? "rgba(16,185,129,0.8)" : "rgba(255,255,255,0.1)"}
                  linkWidth={(link) => link.won ? 2 : 1}
                  linkDirectionalParticles={(link) => link.won ? 3 : 0}
                  linkDirectionalParticleWidth={2}
                  backgroundColor="transparent" onEngineStop={() => graphRef.current?.zoomToFit(400, 20)} />
              </div>
            </div>
          </div>

          {/* Detailed CVC Guidelines & Fraud Types */}
          <div className="grid-2" style={{ gap: 24, marginTop: 10 }}>
            {/* CVC Guidelines checklist */}
            {data.cvc_guidelines && (
              <div className="card">
                <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{width: 8, height: 8, borderRadius: 4, background: "#10b981"}}/> CVC Compliance & Prevention
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {data.cvc_guidelines.map((guide, i) => (
                    <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 14px", background: "rgba(16,185,129,0.05)", borderRadius: 10, border: "1px solid rgba(16,185,129,0.2)" }}>
                      <div style={{color: "#10b981", fontSize: 16, marginTop: -2}}>✓</div>
                      <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>{guide}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Fraud Type Distribution */}
            {data.fraud_type_distribution && (
              <div className="card">
                <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 16 }}>Anomaly Distribution Profile</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {Object.entries(data.fraud_type_distribution).map(([type, count]) => (
                    <div key={type}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{type}</div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "var(--accent-primary)" }}>{count} Incidents</div>
                      </div>
                      <div style={{ width: "100%", height: 6, background: "rgba(255,255,255,0.05)", borderRadius: 3, overflow: "hidden", display: "flex" }}>
                        <div style={{ height: "100%", width: `${Math.min(count * 5, 100)}%`, background: "var(--accent-primary)" }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </motion.div>
      )}
    </div>
  );
}
