import { useState } from "react";
import { Send, FileText, Scale } from "lucide-react";

export default function PolicyAssistant() {
  const [question, setQuestion] = useState("");
  const [state, setState] = useState("");
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hello! I am the Smart Policy Assistant. I can answer questions grounded in real government rules like GFR 2017, MSME Policies, CVC Guidelines, and State Procurement Acts. What would you like to know?" }
  ]);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!question.trim()) return;
    
    const userMsg = question;
    setMessages(prev => [...prev, { role: "user", content: userMsg }]);
    setQuestion("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8000/api/advanced/policy-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userMsg, state: state || null })
      });
      const data = await response.json();
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: null,
        parsedData: data,
        sources: data.sources 
      }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: "assistant", content: "Error connecting to Policy Assistant." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content" style={{ height: "calc(100vh - 60px)", display: "flex", flexDirection: "column" }}>
      <div className="section-header" style={{ flexShrink: 0 }}>
        <h1 className="section-title"><Scale className="icon" /> Policy Assistant (GFR 2017 & More)</h1>
        <p className="section-sub">Ask anything about Indian government procurement and get answers grounded in real government documents.</p>
      </div>

      <div className="card" style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ padding: "15px", borderBottom: "1px solid var(--border)", display: "flex", gap: "10px", alignItems: "center" }}>
          <label style={{ color: "var(--text-sec)", fontSize: "14px" }}>Filter by State (Optional):</label>
          <select className="input-field" value={state} onChange={e => setState(e.target.value)} style={{ width: "250px" }}>
            <option value="">All (Central + States)</option>
            <optgroup label="States">
              <option value="andhra pradesh">Andhra Pradesh</option>
              <option value="arunachal pradesh">Arunachal Pradesh</option>
              <option value="assam">Assam</option>
              <option value="bihar">Bihar</option>
              <option value="chhattisgarh">Chhattisgarh</option>
              <option value="goa">Goa</option>
              <option value="gujarat">Gujarat</option>
              <option value="haryana">Haryana</option>
              <option value="himachal pradesh">Himachal Pradesh</option>
              <option value="jharkhand">Jharkhand</option>
              <option value="karnataka">Karnataka</option>
              <option value="kerala">Kerala</option>
              <option value="madhya pradesh">Madhya Pradesh</option>
              <option value="maharashtra">Maharashtra</option>
              <option value="manipur">Manipur</option>
              <option value="meghalaya">Meghalaya</option>
              <option value="mizoram">Mizoram</option>
              <option value="nagaland">Nagaland</option>
              <option value="odisha">Odisha</option>
              <option value="punjab">Punjab</option>
              <option value="rajasthan">Rajasthan</option>
              <option value="sikkim">Sikkim</option>
              <option value="tamil nadu">Tamil Nadu</option>
              <option value="telangana">Telangana</option>
              <option value="tripura">Tripura</option>
              <option value="uttar pradesh">Uttar Pradesh</option>
              <option value="uttarakhand">Uttarakhand</option>
              <option value="west bengal">West Bengal</option>
            </optgroup>
            <optgroup label="Union Territories">
              <option value="andaman and nicobar islands">Andaman and Nicobar Islands</option>
              <option value="chandigarh">Chandigarh</option>
              <option value="dadra and nagar haveli and daman and diu">Dadra and Nagar Haveli and Daman and Diu</option>
              <option value="delhi">Delhi</option>
              <option value="jammu and kashmir">Jammu and Kashmir</option>
              <option value="ladakh">Ladakh</option>
              <option value="lakshadweep">Lakshadweep</option>
              <option value="puducherry">Puducherry</option>
            </optgroup>
          </select>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: "20px" }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ 
              alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
              maxWidth: msg.role === "user" ? "80%" : "95%",
              backgroundColor: msg.role === "user" ? "var(--primary)" : "var(--bg-sec)",
              color: msg.role === "user" ? "white" : "var(--text-main)",
              padding: "15px",
              borderRadius: "12px",
              border: msg.role === "user" ? "none" : "1px solid var(--border)"
            }}>
              {msg.role === "user" ? (
                <p style={{ margin: 0, lineHeight: "1.5" }}>{msg.content}</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {msg.content && <p style={{ margin: 0, lineHeight: "1.5" }}>{msg.content}</p>}
                  
                  {msg.parsedData && msg.parsedData.executive_summary && (
                    <div style={{ padding: 12, background: "rgba(99,102,241,0.05)", borderRadius: 8, border: "1px solid rgba(99,102,241,0.2)" }}>
                      <h4 style={{ margin: "0 0 8px 0", color: "#818cf8", fontSize: 14 }}>Executive Summary</h4>
                      <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.5 }}>{msg.parsedData.executive_summary}</p>
                    </div>
                  )}

                  {msg.parsedData && msg.parsedData.citations && msg.parsedData.citations.length > 0 && (
                    <div>
                      <h4 style={{ margin: "0 0 8px 0", fontSize: 14 }}>Legal Citations</h4>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {msg.parsedData.citations.map((cit, idx) => (
                          <div key={idx} style={{ padding: 10, background: "var(--bg-card)", borderRadius: 6, border: "1px solid var(--border)", borderLeft: "3px solid #10b981" }}>
                            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>{cit.rule_name}</div>
                            <div style={{ fontStyle: "italic", fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>"{cit.clause}"</div>
                            <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{cit.relevance}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {msg.parsedData && msg.parsedData.compliance_steps && msg.parsedData.compliance_steps.length > 0 && (
                    <div>
                      <h4 style={{ margin: "0 0 8px 0", fontSize: 14 }}>Actionable Compliance Steps</h4>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {msg.parsedData.compliance_steps.map((step, idx) => (
                          <div key={idx} style={{ padding: 10, background: "var(--bg-card)", borderRadius: 6, border: "1px solid var(--border)", display: "flex", gap: 12, alignItems: "flex-start" }}>
                            <div style={{ width: 24, height: 24, borderRadius: "50%", background: "rgba(99,102,241,0.1)", color: "#818cf8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                              {idx + 1}
                            </div>
                            <div>
                              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                                <span style={{ fontWeight: 700, fontSize: 13 }}>{step.step}</span>
                                <span style={{ fontSize: 11, padding: "2px 6px", background: step.criticality === "High" ? "rgba(239,68,68,0.1)" : "rgba(245,158,11,0.1)", color: step.criticality === "High" ? "#ef4444" : "#f59e0b", borderRadius: 4 }}>{step.criticality}</span>
                              </div>
                              <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{step.description}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {msg.parsedData && msg.parsedData.risk_level && msg.parsedData.risk_level !== "Unknown" && (
                    <div style={{ padding: 12, background: msg.parsedData.risk_level === "High" ? "rgba(239,68,68,0.05)" : "rgba(245,158,11,0.05)", borderRadius: 8, border: `1px solid ${msg.parsedData.risk_level === "High" ? "rgba(239,68,68,0.2)" : "rgba(245,158,11,0.2)"}` }}>
                      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                        <span style={{ fontSize: 16 }}>{msg.parsedData.risk_level === "High" ? "🚨" : "⚠️"}</span>
                        <h4 style={{ margin: 0, fontSize: 14, color: msg.parsedData.risk_level === "High" ? "#ef4444" : "#d97706" }}>{msg.parsedData.risk_level} Risk</h4>
                      </div>
                      <p style={{ margin: 0, fontSize: 13, color: "var(--text-secondary)" }}>{msg.parsedData.risk_explanation}</p>
                    </div>
                  )}

                  {msg.sources && (
                    <div style={{ padding: "10px", backgroundColor: "var(--bg-main)", borderRadius: "8px", fontSize: "12px", color: "var(--text-sec)", border: "1px solid var(--border)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "5px", marginBottom: "5px", color: "var(--accent)" }}>
                        <FileText size={14} /> Retrieved Context:
                      </div>
                      {msg.sources.substring(0, 300)}...
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
          {loading && <div style={{ color: "var(--text-sec)" }}>Assistant is searching rulebooks...</div>}
        </div>

        <div style={{ padding: "20px", borderTop: "1px solid var(--border)", display: "flex", gap: "10px" }}>
          <input 
            type="text" 
            className="input-field" 
            style={{ flex: 1 }} 
            placeholder="e.g., What is the EMD exemption limit for MSMEs?" 
            value={question}
            onChange={e => setQuestion(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSend()}
          />
          <button className="btn btn-primary" onClick={handleSend} disabled={loading}>
            <Send size={18} /> Ask
          </button>
        </div>
      </div>
    </div>
  );
}
