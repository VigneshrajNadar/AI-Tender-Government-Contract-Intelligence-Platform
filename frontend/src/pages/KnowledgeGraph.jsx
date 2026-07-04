import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import axios from "axios";

const API = "http://localhost:8000/api/advanced";
const CATEGORIES = ["All", "IT", "Construction", "Healthcare", "Energy", "Electronics", "Manufacturing"];

const NODE_COLORS = {
  company: "#6366f1", tender: "#f59e0b", tender_hist: "#f97316",
  department: "#10b981", state: "#06b6d4",
};

export default function KnowledgeGraph() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState(null);
  const canvasRef = useRef(null);
  const positionsRef = useRef({});
  const frameRef = useRef(null);
  const isDragging = useRef(null);

  useEffect(() => {
    setLoading(true);
    axios.get(`${API}/knowledge-graph`, { params: { category: category !== "All" ? category : undefined } })
      .then((r) => {
        setData(r.data);
        initPositions(r.data.nodes);
      })
      .finally(() => setLoading(false));
  }, [category]);

  const initPositions = (nodes) => {
    const positions = {};
    nodes.forEach((n, i) => {
      const angle = (i / nodes.length) * 2 * Math.PI;
      const typeRadius = { company: 140, department: 90, tender: 200, tender_hist: 230, state: 70 };
      const r = typeRadius[n.type] || 160;
      positions[n.id] = {
        x: 400 + r * Math.cos(angle) * (0.7 + Math.random() * 0.6),
        y: 280 + r * Math.sin(angle) * (0.7 + Math.random() * 0.6),
        vx: 0, vy: 0,
      };
    });
    positionsRef.current = positions;
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const pos = positionsRef.current;

    // Force simulation step
    data.nodes.forEach((n) => {
      const p = pos[n.id];
      if (!p) return;
      // Repulsion
      data.nodes.forEach((m) => {
        if (m.id === n.id) return;
        const q = pos[m.id];
        if (!q) return;
        const dx = p.x - q.x, dy = p.y - q.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        if (dist < 100) {
          const force = 40 / (dist * dist);
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
      });
      // Center attraction
      p.vx += (w / 2 - p.x) * 0.002;
      p.vy += (h / 2 - p.y) * 0.002;
      // Damping
      p.vx *= 0.85; p.vy *= 0.85;
      p.x += p.vx; p.y += p.vy;
      // Bounds
      p.x = Math.max(30, Math.min(w - 30, p.x));
      p.y = Math.max(30, Math.min(h - 30, p.y));
    });

    // Draw edges
    data.edges.forEach((e) => {
      const s = pos[e.source], t = pos[e.target];
      if (!s || !t) return;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(t.x, t.y);
      ctx.strokeStyle = e.relation === "won" ? "rgba(16,185,129,0.5)" :
        e.relation === "published" ? "rgba(6,182,212,0.3)" : "rgba(99,102,241,0.2)";
      ctx.lineWidth = e.relation === "won" ? 1.5 : 0.7;
      ctx.stroke();
    });

    // Draw nodes
    data.nodes.forEach((n) => {
      const p = pos[n.id];
      if (!p) return;
      const color = NODE_COLORS[n.type] || "#6366f1";
      const r = n.type === "company" ? 8 : n.type === "department" ? 7 : n.type === "state" ? 6 : 5;
      const isSelected = selected?.id === n.id;

      // Glow on selected
      if (isSelected) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, r + 5, 0, 2 * Math.PI);
        ctx.fillStyle = color + "30";
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();

      if (isSelected) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, 2 * Math.PI);
        ctx.strokeStyle = "white";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Label for company/department
      if (n.type === "company" || n.type === "department" || n.type === "state") {
        ctx.font = `${n.type === "company" ? 9 : 8}px Inter, sans-serif`;
        ctx.fillStyle = "rgba(148,163,184,0.8)";
        ctx.textAlign = "center";
        ctx.fillText((n.label || "").slice(0, 16), p.x, p.y + r + 11);
      }
    });

    frameRef.current = requestAnimationFrame(draw);
  }, [data, selected]);

  useEffect(() => {
    if (!data) return;
    frameRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frameRef.current);
  }, [draw]);

  const handleCanvasClick = (e) => {
    if (!data) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    const pos = positionsRef.current;
    let hit = null;
    for (const n of data.nodes) {
      const p = pos[n.id];
      if (!p) continue;
      const dx = mx - p.x, dy = my - p.y;
      if (Math.sqrt(dx * dx + dy * dy) < 12) { hit = n; break; }
    }
    setSelected(hit);
  };

  return (
    <div className="page-content">
      <div className="section-header">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(6,182,212,0.15)", border: "1px solid rgba(6,182,212,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}></div>
          <div>
            <h1 className="section-title" style={{ marginBottom: 2 }}>Knowledge Graph</h1>
            <p className="section-sub">Companies ↔ Tenders ↔ Departments ↔ States — live force-directed graph</p>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
        {CATEGORIES.map((c) => (
          <button key={c} className={`btn btn-sm ${category === c ? "btn-primary" : "btn-ghost"}`} onClick={() => setCategory(c)}>{c}</button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 20 }}>
        {/* Graph Canvas */}
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          {loading ? (
            <div className="loading-center" style={{ height: 560 }}><div className="spinner" /><span>Building knowledge graph…</span></div>
          ) : (
            <>
              <canvas
                ref={canvasRef}
                width={800} height={560}
                style={{ width: "100%", height: 560, cursor: "crosshair", background: "var(--bg-secondary)" }}
                onClick={handleCanvasClick} />
              {/* Legend */}
              <div style={{ padding: "10px 16px", borderTop: "1px solid var(--border)", display: "flex", gap: 16, flexWrap: "wrap" }}>
                {Object.entries(NODE_COLORS).map(([type, color]) => (
                  <div key={type} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11 }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: color }} />
                    <span style={{ color: "var(--text-muted)", textTransform: "capitalize" }}>{type.replace("_", " ")}</span>
                  </div>
                ))}
                <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11 }}>
                  <div style={{ width: 20, height: 2, background: "rgba(16,185,129,0.6)" }} />
                  <span style={{ color: "var(--text-muted)" }}>Won</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Side Panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Stats */}
          {data && (
            <div className="card">
              <div style={{ fontWeight: 700, marginBottom: 12 }}>Graph Statistics</div>
              {[
                ["Total Nodes", data.stats.total_nodes, "#6366f1"],
                ["Companies", data.stats.companies, "#6366f1"],
                ["Tenders", data.stats.tenders, "#f59e0b"],
                ["Departments", data.stats.departments, "#10b981"],
                ["Connections", data.stats.total_edges, "#06b6d4"],
              ].map(([label, val, color]) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: "1px solid var(--border)" }}>
                  <span style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>{label}</span>
                  <span style={{ fontWeight: 700, fontSize: 14, color }}>{val}</span>
                </div>
              ))}
            </div>
          )}

          {/* Selected Node Detail */}
          {selected ? (
            <motion.div className="card card-glow" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <div style={{ fontWeight: 700, marginBottom: 10, display: "flex", align: "center", gap: 8 }}>
                <span style={{ color: NODE_COLORS[selected.type] }}>●</span> {selected.label}
              </div>
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 6 }}>Type: <strong style={{ color: "var(--text-secondary)", textTransform: "capitalize" }}>{selected.type.replace("_", " ")}</strong>
              </div>
              {selected.wins !== undefined && (
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>Total Wins: <strong style={{ color: "#10b981" }}>{selected.wins}</strong>
                </div>
              )}
              {selected.category && (
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>Category: <span className={`badge badge-${selected.category?.toLowerCase()}`}>{selected.category}</span>
                </div>
              )}
              {selected.budget && (
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>Budget: <strong style={{ color: "#f59e0b" }}>₹{selected.budget} Cr</strong>
                </div>
              )}
              {selected.state && (
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>State: <strong style={{ color: "#06b6d4" }}>{selected.state}</strong>
                </div>
              )}
            </motion.div>
          ) : (
            <div className="card" style={{ textAlign: "center", padding: 24, color: "var(--text-muted)", fontSize: 13 }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}></div>Click any node to see details
            </div>
          )}

          <div className="card">
            <div style={{ fontWeight: 700, marginBottom: 8, fontSize: 13 }}>How to use</div>
            <div style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.7 }}>
              • Click nodes to inspect details<br />
              • <span style={{ color: "#10b981" }}>Green edges</span> = won tenders<br />
              • <span style={{ color: "#06b6d4" }}>Blue edges</span> = published by dept<br />
              • Filter by category to focus<br />
              • Graph auto-organizes via force
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
