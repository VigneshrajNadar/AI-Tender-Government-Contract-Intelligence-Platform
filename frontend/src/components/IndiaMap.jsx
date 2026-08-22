import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";
import { getStateMapData } from "../api/client";

const CATEGORY_COLORS = {
  IT: "#60a5fa", Construction: "#fbbf24", Healthcare: "#34d399",
  Energy: "#22d3ee", Electronics: "#f43f5e", Manufacturing: "#f97316",
  Defence: "#a855f7", Agriculture: "#4ade80", Transport: "#fb7185", Education: "#38bdf8",
};

function stateColor(stateData, stateName) {
  if (!stateData?.[stateName]) return "#d7e1eb";
  const d = stateData[stateName];
  const cat = d.top_category;
  const base = CATEGORY_COLORS[cat] || "#3b82f6";
  const maxTenders = 15;
  const pct = Math.min(d.active_tenders / maxTenders, 1);
  const alpha = 0.3 + pct * 0.7; // Ensure visibility
  
  // Quick HEX to RGBA converter
  const hex = base.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export default function IndiaMap({ height = 480 }) {
  const navigate = useNavigate();
  const [stateData, setStateData] = useState({});
  const [tooltip, setTooltip] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStateMapData()
      .then((r) => {
        const map = {};
        // Match state names carefully. e.g. "Jammu & Kashmir"vs "Jammu and Kashmir"
        (r.data?.states || []).forEach((s) => { 
          const cleanName = s.state.replace(/&/g, 'and');
          map[cleanName] = s;
          map[s.state] = s;
        });
        setStateData(map);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ position: "relative", width: "100%", height, userSelect: "none" }}>
      {loading && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2 }}>
          <div className="spinner" />
        </div>
      )}

      <ComposableMap
        projection="geoMercator" projectionConfig={{
          scale: 850,
          center: [78.9629, 22.5937] // Center of India
        }}
        style={{ width: "100%", height: "100%", display: "block" }}>
        <Geographies geography="/india_states.geojson">
          {({ geographies }) => geographies.map((geo) => {
              const stateName = geo.properties.NAME_1;
              const isHovered = tooltip?.name === stateName;
              const fill = stateColor(stateData, stateName);
              
              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  onMouseEnter={() => {
                    setTooltip({ name: stateName, data: stateData[stateName] });
                  }}
                  onMouseLeave={() => {
                    setTooltip(null);
                  }}
                  onClick={() => navigate(`/tenders?state=${encodeURIComponent(stateName)}`)}
                  style={{
                    default: {
                      fill: fill,
                      stroke: "rgba(15,23,42,0.22)",
                      strokeWidth: 0.55,
                      outline: "none",
                      transition: "all 250ms",
                    },
                    hover: {
                      fill: fill,
                      stroke: "rgba(15,23,42,0.82)",
                      strokeWidth: 1.15,
                      outline: "none",
                      filter: "brightness(1.08) saturate(1.18)",
                      cursor: "pointer",
                      transition: "all 250ms",
                    },
                    pressed: {
                      fill: fill,
                      outline: "none",
                    },
                  }} />
              );
            })
          }
        </Geographies>
      </ComposableMap>

      {/* Tooltip fixed to bottom left inside map */}
      {tooltip && (
        <div
          className="tooltip-box" style={{
            position: "absolute",
            right: 24,
            top: 24,
            pointerEvents: "none",
            minWidth: 170,
            zIndex: 10,
            background: "rgba(248, 251, 255, 0.94)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(15,23,42,0.12)",
            padding: "12px",
            borderRadius: "12px",
            boxShadow: "0 18px 45px rgba(15,23,42,0.18)"
          }}>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6, color: "var(--text-primary)" }}>
            {tooltip.name}
          </div>
          {tooltip.data ? (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }}>
                <span style={{ color: "var(--text-muted)" }}>Active Tenders</span>
                <strong style={{ color: "var(--accent-primary)" }}>{tooltip.data.active_tenders}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }}>
                <span style={{ color: "var(--text-muted)" }}>Total Budget</span>
                <strong style={{ color: "var(--accent-emerald)" }}>₹{tooltip.data.total_budget_cr?.toLocaleString("en-IN")} Cr</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span style={{ color: "var(--text-muted)" }}>Top Sector</span>
                <strong style={{ color: CATEGORY_COLORS[tooltip.data.top_category] || "#3b82f6" }}>
                  {tooltip.data.top_category}
                </strong>
              </div>
              <div style={{ marginTop: 7, fontSize: 10.5, color: "var(--accent-cyan)", fontWeight: 600 }}>Click to filter tenders →
              </div>
            </>
          ) : (
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>No active tenders</div>
          )}
        </div>
      )}

      {/* Legend */}
      <div style={{
        position: "absolute", bottom: 16, left: 16, display: "flex", flexWrap: "wrap", gap: 6,
            background: "rgba(248, 251, 255, 0.92)", padding: "10px 14px", borderRadius: 12,
        border: "1px solid rgba(15,23,42,0.1)", backdropFilter: "blur(12px)", maxWidth: 330,
      }}>
        <div style={{ width: "100%", fontSize: 10, color: "var(--text-primary)", textTransform: "uppercase", letterSpacing: 0.7, fontWeight: 800, marginBottom: 4 }}>Top Sector Heatmap
        </div>
        {Object.entries(CATEGORY_COLORS).slice(0, 6).map(([cat, color]) => (
          <div key={cat} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 10, height: 10, borderRadius: 3, background: color }} />
            <span style={{ fontSize: 11, color: "var(--text-primary)", fontWeight: 650 }}>{cat}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
