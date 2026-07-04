import { useState } from "react";

export default function AlertCenter() {
  const [alerts, setAlerts] = useState([
    { id: 1, name: "IT Tenders Maharashtra", category: "IT", state: "Maharashtra", budget_min: 10, budget_max: 200, email: "admin@company.com", active: true },
    { id: 2, name: "Healthcare Pan India", category: "Healthcare", state: "Pan India", budget_min: 50, budget_max: 1000, email: "bids@company.com", active: true },
  ]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", category: "IT", state: "All", budget_min: "", budget_max: "", email: "", telegram_chat_id: "" });

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const addAlert = () => {
    setAlerts((a) => [...a, { ...form, id: Date.now(), active: true }]);
    setShowForm(false);
    setForm({ name: "", category: "IT", state: "All", budget_min: "", budget_max: "", email: "", telegram_chat_id: "" });
  };

  const toggleAlert = (id) => setAlerts((a) => a.map((alert) => alert.id === id ? { ...alert, active: !alert.active } : alert));
  const deleteAlert = (id) => setAlerts((a) => a.filter((alert) => alert.id !== id));

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Alert Center</h1>
        <p className="section-sub">Configure automated alerts for new tenders — Email, Telegram, and in-app notifications</p>
      </div>

      {/* Alert channels */}
      <div className="grid-3" style={{ marginBottom: 32 }}>
        {[
          { icon: "EA", name: "Email Alerts", desc: "Instant email when matching tenders are published", status: "Configurable", color: "#6366f1" },
          { icon: "TB", name: "Telegram Bot", desc: "Telegram bot notifications to your chat/group", status: "Configurable", color: "#06b6d4" },
          { icon: "IA", name: "In-App Notifications", desc: "Real-time dashboard notifications", status: "Active", color: "#10b981" },
        ].map((channel) => (
          <div key={channel.name} className="card">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <span style={{ fontSize: 28 }}>{channel.icon}</span>
              <span className={`badge ${channel.status === "Active" ? "badge-active" : "badge-medium"}`}>{channel.status}</span>
            </div>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>{channel.name}</div>
            <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.5 }}>{channel.desc}</p>
          </div>
        ))}
      </div>

      {/* Alert Rules */}
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ fontWeight: 700, fontSize: 15 }}>Alert Rules ({alerts.length})</h3>
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Cancel" : "+ New Alert"}
          </button>
        </div>

        {showForm && (
          <div style={{ background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", padding: 20, marginBottom: 20, border: "1px solid var(--border-accent)" }}>
            <h4 style={{ fontWeight: 700, marginBottom: 16, fontSize: 14 }}>Create Alert Rule</h4>
            <div className="grid-3" style={{ marginBottom: 12 }}>
              <div className="form-group">
                <label className="form-label">Alert Name</label>
                <input className="form-input" placeholder="e.g. IT Tenders Delhi" value={form.name} onChange={(e) => setField("name", e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-select" value={form.category} onChange={(e) => setField("category", e.target.value)}>
                  {["IT","Construction","Healthcare","Manufacturing","Education","Electronics"].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">State</label>
                <select className="form-select" value={form.state} onChange={(e) => setField("state", e.target.value)}>
                  {["All","Maharashtra","Delhi","Karnataka","Telangana","Tamil Nadu","Gujarat","Pan India"].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Budget Min (₹ Cr)</label>
                <input className="form-input" type="number" placeholder="e.g. 10" value={form.budget_min} onChange={(e) => setField("budget_min", e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Budget Max (₹ Cr)</label>
                <input className="form-input" type="number" placeholder="e.g. 500" value={form.budget_max} onChange={(e) => setField("budget_max", e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input className="form-input" type="email" placeholder="you@company.com" value={form.email} onChange={(e) => setField("email", e.target.value)} />
              </div>
            </div>
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label">Telegram Chat ID (optional)</label>
              <input className="form-input" placeholder="e.g. @your_channel or chat_id" value={form.telegram_chat_id} onChange={(e) => setField("telegram_chat_id", e.target.value)} />
            </div>
            <button className="btn btn-primary btn-sm" onClick={addAlert} disabled={!form.name || !form.email}>Create Alert Rule
            </button>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {alerts.map((alert) => (
            <div key={alert.id} style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 16px", background: alert.active ? "var(--bg-secondary)" : "rgba(255,255,255,0.02)", borderRadius: "var(--radius-md)", border: `1px solid ${alert.active ? "var(--border-accent)" : "var(--border)"}`, transition: "all 0.2s" }}>
              <div style={{ width: 12, height: 12, borderRadius: "50%", background: alert.active ? "#10b981" : "#475569", flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 2 }}>{alert.name}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  {alert.category} • {alert.state} • ₹{alert.budget_min}–{alert.budget_max} Cr • {alert.email}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => toggleAlert(alert.id)}>
                  {alert.active ? "⏸ Pause" : "▶ Resume"}
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => deleteAlert(alert.id)} style={{ color: "#f43f5e" }}>
                  
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Setup Guide */}
      <div className="card" style={{ marginTop: 24, background: "rgba(6,182,212,0.05)", borderColor: "rgba(6,182,212,0.2)" }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 15, color: "#22d3ee" }}>Alert Setup Guide</h3>
        <div className="grid-2">
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 700, marginBottom: 8, color: "#22d3ee" }}>Email Setup</h4>
            <div style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.7, fontFamily: "JetBrains Mono" }}>Set in backend/.env:<br/>SMTP_HOST=smtp.gmail.com<br/>SMTP_USER=your@email.com<br/>SMTP_PASSWORD=app-password
            </div>
          </div>
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 700, marginBottom: 8, color: "#22d3ee" }}>Telegram Setup</h4>
            <div style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.7, fontFamily: "JetBrains Mono" }}>
              1. Create bot via @BotFather<br/>
              2. Get bot token<br/>
              3. Set TELEGRAM_BOT_TOKEN in .env<br/>
              4. Add chat_id to alert rule
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
