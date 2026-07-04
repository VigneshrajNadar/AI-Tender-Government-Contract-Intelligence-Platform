import { useState } from "react";
import { searchSimilarTenders } from "../api/client";
import { motion } from "framer-motion";

export default function SimilaritySearch() {
  const [tenderId, setTenderId] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const res = await searchSimilarTenders(tenderId);
      setResult(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Tender Similarity Search</h1>
        <p className="section-sub">Find historically similar tenders, previous winners, and pricing using semantic search</p>
      </div>

      <div className="grid-2" style={{ gap: 24, alignItems: "start" }}>
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Semantic Search</h3>
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Tender ID or Document Text</label>
            <textarea 
              className="form-input" 
              placeholder="e.g. GEM/2026/B/12345 or paste tender scope here..."
              rows={4}
              value={tenderId} 
              onChange={e => setTenderId(e.target.value)} 
            />
          </div>
          <button className="btn btn-primary" onClick={handleSearch} disabled={loading || !tenderId}>
            {loading ? "Searching Vector DB..." : "Find Similar Tenders"}
          </button>
        </div>

        {result && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Vector Matches</h3>
            
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {result.similar_tenders.map((match, i) => (
                <div key={i} style={{ 
                  padding: 16, 
                  borderRadius: 8, 
                  background: "rgba(255,255,255,0.02)", 
                  border: "1px solid var(--border)",
                  position: "relative",
                  overflow: "hidden"
                }}>
                  <div style={{ position: "absolute", top: 0, left: 0, bottom: 0, width: 4, background: "var(--accent-primary)" }} />
                  
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{match.id}</div>
                    <div style={{ 
                      fontSize: 12, 
                      fontWeight: 600, 
                      color: match.similarity_score > 0.9 ? "#10b981" : "#6366f1",
                      background: "rgba(255,255,255,0.05)",
                      padding: "4px 8px",
                      borderRadius: 99
                    }}>
                      {Math.round(match.similarity_score * 100)}% Match
                    </div>
                  </div>
                  
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--text-secondary)" }}>
                    <div>
                      <span style={{ color: "var(--text-muted)" }}>Winner: </span> 
                      <span style={{ fontWeight: 600, color: "var(--text)" }}>{match.winner}</span>
                    </div>
                    <div>
                      <span style={{ color: "var(--text-muted)" }}>Price: </span> 
                      <span style={{ fontWeight: 600, color: "var(--text)" }}>₹{match.price}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
