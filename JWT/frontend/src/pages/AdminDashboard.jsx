import { useEffect, useState } from "react";
import api from "../api/axios";
import Layout from "../components/Layout";

const SEVERITY_CONFIG = {
  CRITICAL: { color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe", dot: "#7c3aed" },
  HIGH:     { color: "#dc2626", bg: "#fef2f2", border: "#fecaca", dot: "#dc2626" },
  MEDIUM:   { color: "#d97706", bg: "#fffbeb", border: "#fde68a", dot: "#d97706" },
  LOW:      { color: "#0891b2", bg: "#ecfeff", border: "#a5f3fc", dot: "#0891b2" },
};

const TYPE_LABELS = {
  TOKEN_REPLAY:        "Token Replay",
  RATE_ANOMALY:        "Rate Anomaly",
  PRIVILEGE_ABUSE:     "Privilege Abuse",
  DEVICE_ANOMALY:      "Device Anomaly",
  IP_ANOMALY:          "IP Anomaly",
  API_SCAN:            "API Scanning",
  REVOKED_TOKEN_USE:   "Revoked Token",
  BEHAVIOR_ANOMALY:    "Behaviour Anomaly",
  INVALID_TOKEN_FLOOD: "Token Flood",
  LOGIN_TIME_ANOMALY:  "Login Time",
  TOKEN_LIFETIME_ABUSE:"Lifetime Abuse",
  IMPOSSIBLE_TRAVEL:   "Impossible Travel",
  CONCURRENT_SESSION:  "Concurrent Session",
  FORGED_TOKEN:        "Forged Token",
};

function StatCard({ label, value, sub, color, bg, icon }) {
  return (
    <div style={{
      background: "var(--card)", borderRadius: "var(--radius-lg)",
      padding: "20px 22px", border: "1px solid var(--border)",
      boxShadow: "var(--shadow)", display: "flex", alignItems: "flex-start", gap: 14,
    }}>
      <div style={{
        width: 44, height: 44, borderRadius: 10,
        background: bg, display: "flex", alignItems: "center",
        justifyContent: "center", fontSize: 20, flexShrink: 0,
      }}>{icon}</div>
      <div>
        <div style={{ fontSize: 26, fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 13, color: "var(--text)", fontWeight: 600, marginTop: 4 }}>{label}</div>
        {sub && <div style={{ fontSize: 11.5, color: "var(--text-2)", marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  );
}

function SeverityBadge({ severity }) {
  const cfg = SEVERITY_CONFIG[severity] || SEVERITY_CONFIG.LOW;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "3px 9px", borderRadius: 20,
      background: cfg.bg, border: `1px solid ${cfg.border}`,
      color: cfg.color, fontSize: 11, fontWeight: 700,
      letterSpacing: 0.4,
    }}>
      <span style={{ width: 5, height: 5, borderRadius: "50%", background: cfg.dot, display: "inline-block" }} />
      {severity}
    </span>
  );
}

export default function AdminDashboard() {
  const [alerts, setAlerts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState("ALL");
  const [revoking, setRevoking] = useState(null);
  const [toast, setToast]     = useState(null);

  const loadAlerts = () => {
    setLoading(true);
    api.get("/admin/alerts")
      .then(res => setAlerts(res.data.alerts))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadAlerts(); }, []);

  const revokeToken = async (tokenHash) => {
    setRevoking(tokenHash);
    try {
      await api.post("/admin/revoke", { tokenHash, reason: "Revoked by admin from dashboard" });
      showToast("Token revoked successfully", "success");
      loadAlerts();
    } catch {
      showToast("Failed to revoke token", "error");
    } finally {
      setRevoking(null);
    }
  };

  const showToast = (msg, type) => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const filtered = filter === "ALL" ? alerts : alerts.filter(a => a.severity === filter);

  const counts = {
    total:    alerts.length,
    critical: alerts.filter(a => a.severity === "CRITICAL").length,
    high:     alerts.filter(a => a.severity === "HIGH").length,
    revoked:  alerts.filter(a => a.actionTaken === "REVOKED").length,
  };

  return (
    <Layout title="Security Alerts">
      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: 20, right: 20, zIndex: 200,
          padding: "12px 20px", borderRadius: "var(--radius)",
          background: toast.type === "success" ? "#059669" : "#dc2626",
          color: "#fff", fontSize: 13.5, fontWeight: 600,
          boxShadow: "var(--shadow-md)", animation: "none",
        }}>
          {toast.type === "success" ? "✓" : "✗"} {toast.msg}
        </div>
      )}

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Alerts" value={counts.total} icon="��"
          color="var(--primary)" bg="var(--primary-light)" />
        <StatCard label="Critical Alerts" value={counts.critical}
          sub="Immediate action required" icon="��"
          color="#7c3aed" bg="#f5f3ff" />
        <StatCard label="High Severity" value={counts.high}
          sub="Needs investigation" icon="⚠️"
          color="#dc2626" bg="#fef2f2" />
        <StatCard label="Auto-Revoked" value={counts.revoked}
          sub="Tokens terminated" icon="��"
          color="#059669" bg="#ecfdf5" />
      </div>

      {/* Filter bar */}
      <div style={{
        background: "var(--card)", borderRadius: "var(--radius-lg)",
        border: "1px solid var(--border)", boxShadow: "var(--shadow)",
        marginBottom: 20,
      }}>
        <div style={{
          padding: "14px 20px", borderBottom: "1px solid var(--border)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div style={{ fontWeight: 700, fontSize: 14.5, color: "var(--text)" }}>
            Alert Feed
            {!loading && <span style={{
              marginLeft: 8, padding: "2px 8px",
              background: "var(--primary-light)", color: "var(--primary)",
              borderRadius: 10, fontSize: 11.5, fontWeight: 700,
            }}>{filtered.length}</span>}
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                style={{
                  padding: "5px 12px", borderRadius: 6, fontSize: 11.5,
                  fontWeight: 600, cursor: "pointer", border: "1.5px solid",
                  borderColor: filter === f ? "var(--primary)" : "var(--border)",
                  background: filter === f ? "var(--primary)" : "transparent",
                  color: filter === f ? "#fff" : "var(--text-2)",
                  transition: "all 0.15s",
                }}
              >{f}</button>
            ))}
            <button onClick={loadAlerts}
              style={{
                padding: "5px 12px", borderRadius: 6, fontSize: 11.5,
                fontWeight: 600, cursor: "pointer",
                border: "1.5px solid var(--border)",
                background: "transparent", color: "var(--text-2)",
                marginLeft: 4,
              }}>↻ Refresh</button>
          </div>
        </div>

        {/* Alert list */}
        <div style={{ padding: "8px 0", maxHeight: 600, overflowY: "auto" }}>
          {loading ? (
            <div style={{ padding: "40px 20px", textAlign: "center", color: "var(--text-2)" }}>
              Loading alerts…
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: "50px 20px", textAlign: "center" }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>✅</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "var(--text)" }}>No alerts</div>
              <div style={{ fontSize: 13, color: "var(--text-2)", marginTop: 4 }}>
                {filter !== "ALL" ? `No ${filter} severity alerts found.` : "System is clean."}
              </div>
            </div>
          ) : (
            filtered.map((a, i) => {
              const cfg = SEVERITY_CONFIG[a.severity] || SEVERITY_CONFIG.LOW;
              return (
                <div key={a._id} style={{
                  padding: "14px 20px",
                  borderBottom: i < filtered.length - 1 ? "1px solid var(--border)" : "none",
                  borderLeft: `3px solid ${cfg.dot}`,
                  display: "flex", alignItems: "flex-start",
                  gap: 14, transition: "background 0.15s",
                }}
                  onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  {/* Type icon area */}
                  <div style={{
                    width: 36, height: 36, borderRadius: 8,
                    background: cfg.bg, display: "flex",
                    alignItems: "center", justifyContent: "center",
                    fontSize: 16, flexShrink: 0,
                  }}>
                    {a.severity === "CRITICAL" ? "��" : a.severity === "HIGH" ? "��" : a.severity === "MEDIUM" ? "��" : "��"}
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 13.5, fontWeight: 700, color: "var(--text)" }}>
                        {TYPE_LABELS[a.type] || a.type}
                      </span>
                      <SeverityBadge severity={a.severity} />
                      {a.actionTaken === "REVOKED" && (
                        <span style={{
                          padding: "2px 8px", borderRadius: 10,
                          background: "#ecfdf5", border: "1px solid #86efac",
                          color: "#059669", fontSize: 11, fontWeight: 700,
                        }}>�� REVOKED</span>
                      )}
                      {a.detectionLatencyMs && (
                        <span style={{ fontSize: 11, color: "var(--text-3)" }}>
                          ⏱ {a.detectionLatencyMs}ms
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: 12.5, color: "var(--text-2)", lineHeight: 1.5, marginBottom: 4 }}>
                      {a.reason}
                    </p>
                    <div style={{ fontSize: 11, color: "var(--text-3)", display: "flex", gap: 12 }}>
                      <span>Token: {a.tokenHash?.slice(0, 18)}…</span>
                      <span>{new Date(a.createdAt).toLocaleString("en-IN")}</span>
                    </div>
                  </div>

                  {/* Action */}
                  {a.actionTaken !== "REVOKED" && (
                    <button
                      onClick={() => revokeToken(a.tokenHash)}
                      disabled={revoking === a.tokenHash}
                      style={{
                        padding: "7px 14px", borderRadius: "var(--radius)",
                        background: revoking === a.tokenHash ? "#f3f4f6" : "var(--danger-bg)",
                        color: revoking === a.tokenHash ? "var(--text-3)" : "var(--danger)",
                        border: "1.5px solid",
                        borderColor: revoking === a.tokenHash ? "var(--border)" : "#fca5a5",
                        fontSize: 12, fontWeight: 600, cursor: "pointer",
                        flexShrink: 0, whiteSpace: "nowrap",
                        transition: "all 0.15s",
                      }}
                    >
                      {revoking === a.tokenHash ? "Revoking…" : "Revoke Token"}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </Layout>
  );
}
