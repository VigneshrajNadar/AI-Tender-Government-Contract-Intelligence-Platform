import { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Banknote, Building2, Clock3, MapPin, Search, ShieldCheck } from "lucide-react";
import { getTenders } from "../api/client";

const CATEGORIES = ["All", "IT", "Construction", "Healthcare", "Manufacturing", "Education", "Electronics", "Defence", "Agriculture", "Transport", "Energy"];
const PORTALS = ["All", "GEM", "CPPP", "State Portal", "NIC eTenders"];
const STATES = [
  "All", "Pan India",
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Jammu & Kashmir", "Karnataka", "Kerala", "Ladakh", "Madhya Pradesh",
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha",
  "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

function cleanTenderText(value) {
  return String(value || "Not specified")
    .replace(/\|/g, " · ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/(Budget|EMD|Experience|Deadline|Tenders|Corrigendum|Results|Downloads|Announcements|Awards|Status)/g, " $1")
    .replace(/\s+/g, " ")
    .trim();
}

function TenderCard({ tender, onClick }) {
  const daysLeft = tender.days_left;
  const urgentColor = daysLeft !== null && daysLeft < 15 ? "var(--accent-rose)" : daysLeft < 30 ? "var(--accent-amber)" : "var(--accent-emerald)";
  const catClass = `badge-${tender.category?.toLowerCase()}`;
  const title = cleanTenderText(tender.title);
  const department = cleanTenderText(tender.department);

  return (
    <motion.button
      className="tender-card tender-card-pro"
      onClick={onClick}
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.985 }}
    >
      <div className="tender-card-topline">
        <span className={`badge ${catClass}`}>{tender.category}</span>
        <span className={`badge badge-${tender.source_portal?.toLowerCase().replace(" ", "")}`}>
          {tender.source_portal}
        </span>
      </div>
      <div className="tender-card-title">{title}</div>
      <div className="tender-card-dept"><Building2 size={14} />{department}</div>

      <div className="tender-card-meta">
        <div className="meta-item">
          <Banknote size={15} />
          <span className="meta-label">Budget</span>
          <span className="meta-value">{tender.budget_max ? `₹${Number(tender.budget_max).toLocaleString("en-IN")} Cr` : "N/A"}</span>
        </div>
        <div className="meta-item">
          <ShieldCheck size={15} />
          <span className="meta-label">EMD</span>
          <span className="meta-value">{tender.emd_amount ? `₹${Number(tender.emd_amount).toLocaleString("en-IN")}` : "N/A"}</span>
        </div>
        <div className="meta-item">
          <Clock3 size={15} />
          <span className="meta-label">Experience</span>
          <span className="meta-value">{tender.experience_required}+ yrs</span>
        </div>
        <div className="meta-item">
          <Clock3 size={15} />
          <span className="meta-label">Deadline</span>
          <span className="meta-value" style={{ color: urgentColor }}>
            {daysLeft !== null ? `${daysLeft}d left` : "TBD"}
          </span>
        </div>
      </div>

      <div className="tender-card-footer">
        <div className="tender-location"><MapPin size={14} />{tender.location || tender.state || "Pan India"}</div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <span className={`badge badge-${tender.competition_level?.toLowerCase()}`} style={{ fontSize: 10 }}>
            {tender.competition_level} Competition
          </span>
        </div>
      </div>

      {tender.tags && (
        <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 4 }}>
          {(tender.tags || []).slice(0, 4).map((tag) => (
            <span key={tag} style={{ fontSize: 10, padding: "2px 8px", background: "rgba(255,255,255,0.05)", borderRadius: 20, color: "var(--text-muted)" }}>
              #{tag}
            </span>
          ))}
        </div>
      )}
      <span className="tender-open-link">View tender <ArrowRight size={14} /></span>
    </motion.button>
  );
}

export default function TenderBrowser() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [tenders, setTenders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    category: "All",
    state: searchParams.get("state") || "All",
    portal: "All",
    budget_min: "", budget_max: "",
    search: searchParams.get("search") || "",
    sort_by: "deadline"
  });

  // Sync filter if URL param changes (e.g. clicking map state)
  useEffect(() => {
    const stateParam = searchParams.get("state");
    if (stateParam) setFilters(f => ({ ...f, state: stateParam }));
  }, [searchParams]);

  const fetchTenders = useCallback(() => {
    setLoading(true);
    const params = { page, limit: 18 };
    if (filters.category !== "All") params.category = filters.category;
    if (filters.state !== "All") params.state = filters.state;
    if (filters.portal !== "All") params.portal = filters.portal;
    if (filters.budget_min) params.budget_min = parseFloat(filters.budget_min);
    if (filters.budget_max) params.budget_max = parseFloat(filters.budget_max);
    if (filters.search) params.search = filters.search;
    params.sort_by = filters.sort_by;

    getTenders(params)
      .then((r) => { setTenders(r.data.tenders); setTotal(r.data.total); })
      .finally(() => setLoading(false));
  }, [filters, page]);

  useEffect(() => { fetchTenders(); }, [fetchTenders]);

  const setFilter = (key, val) => { setFilters((f) => ({ ...f, [key]: val })); setPage(1); };

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Tender Browser</h1>
        <p className="section-sub">{total} tenders found — Filter, search, and analyze opportunities</p>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
          <div className="search-bar" style={{ flex: "1 1 280px" }}>
            <Search size={16} />
            <input
              placeholder="Search by title, department, location..." value={filters.search}
              onChange={(e) => setFilter("search", e.target.value)} />
          </div>
          <div className="form-group" style={{ minWidth: 130 }}>
            <label className="form-label">Category</label>
            <select className="form-select" value={filters.category} onChange={(e) => setFilter("category", e.target.value)}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ minWidth: 120 }}>
            <label className="form-label">State</label>
            <select className="form-select" value={filters.state} onChange={(e) => setFilter("state", e.target.value)}>
              {STATES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ minWidth: 110 }}>
            <label className="form-label">Portal</label>
            <select className="form-select" value={filters.portal} onChange={(e) => setFilter("portal", e.target.value)}>
              {PORTALS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ minWidth: 120 }}>
            <label className="form-label">Sort By</label>
            <select className="form-select" value={filters.sort_by} onChange={(e) => setFilter("sort_by", e.target.value)}>
              <option value="deadline">Deadline</option>
              <option value="budget">Budget</option>
              <option value="published">Recent</option>
            </select>
          </div>
          <div className="form-group" style={{ minWidth: 100 }}>
            <label className="form-label">Budget Min (Cr)</label>
            <input className="form-input" type="number" placeholder="e.g. 10" value={filters.budget_min} onChange={(e) => setFilter("budget_min", e.target.value)} />
          </div>
          <div className="form-group" style={{ minWidth: 100 }}>
            <label className="form-label">Budget Max (Cr)</label>
            <input className="form-input" type="number" placeholder="e.g. 500" value={filters.budget_max} onChange={(e) => setFilter("budget_max", e.target.value)} />
          </div>
        </div>

        {/* Category Chips */}
        <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
          {CATEGORIES.map((cat) => (
            <button key={cat}
              className={`badge ${filters.category === cat ? `badge-${cat.toLowerCase()}` : ""}`}
              style={{ cursor: "pointer", padding: "5px 14px", fontSize: 12, background: filters.category === cat ? undefined : "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
              onClick={() => setFilter("category", cat)}>{cat}</button>
          ))}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="loading-center"><div className="spinner" /><span>Loading tenders...</span></div>
      ) : tenders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"></div>
          <div className="empty-state-title">No tenders found</div>
          <div className="empty-state-sub">Try adjusting your filters</div>
        </div>
      ) : (
        <>
          <div className="tender-results-grid">
            {tenders.map((t) => (
              <TenderCard key={t.id} tender={t} onClick={() => navigate(`/tenders/${t.id}`)} />
            ))}
          </div>

          {/* Pagination */}
          <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 32 }}>
            <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p =>p - 1)}>← Prev</button>
            <span style={{ padding: "6px 16px", fontSize: 13, color: "var(--text-secondary)" }}>Page {page}</span>
            <button className="btn btn-secondary btn-sm" disabled={tenders.length < 18} onClick={() => setPage(p =>p + 1)}>Next →</button>
          </div>
        </>
      )}
    </div>
  );
}
