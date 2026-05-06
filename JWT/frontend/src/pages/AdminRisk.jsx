import { useEffect, useState } from "react";
import api from "../api/axios";
import Layout from "../components/Layout";

const LEVEL_CONFIG = {
  CRITICAL: { color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe", bar: "#7c3aed", icon: "��" },
  HIGH:     { color: "#dc2626", bg: "#fef2f2", border: "#fecaca", bar: "#dc2626", icon: "��" },
  MEDIUM:   { color: "#d97706", bg: "#fffbeb", border: "#fde68a", bar: "#d97706", icon: "��" },
  LOW:      { color: "#059669", bg: "#ecfdf5", border: "#86efac", bar: "#059669", icon: "��" },
};

function RiskBar({ score, color }) {
  const pct = Math.min(100, Math.max(0, score));
  return (
    <div style={{ height: 8, borderRadius: 4, background: "#f1f5f9", overflow: "hidden" }}>
      <div style={{ width: `${pct}%`, height: "100%", borderRadius: 4, background: color, transition: "width 0.6s ease" }} />
    </div>
  );
}

function RiskBadge({ level }) {
  const cfg = LEVEL_CONFIG[level] || LEVEL_CONFIG.LOW;
  return (
    <span style={{
      padding: "3px 10px", borderRadius: 20,
      background: cfg.bg, border: `1px solid ${cfg.border}`,
      color: cfg.color, fontSize: 11, fontWeight: 700, letterSpacing: 0.4,
    }}>
      {cfg.icon} {level}
    </span>
  );
}

export default function AdminRisk() {
  const [scores,  setScores]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState("ALL");
  const [sort,    setSort]    = useState("score-desc");

  useEffect(() => {
    api.get("/admin/risk-scores")
      .then(res => setScores(res.data.riskScores || res.data.scores || res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const counts = {
    critical: scores.filter(s => s.level === "CRITICAL").length,
    high:     scores.filter(s => s.level === "HIGH").length,
    medium:   scores.filter(s => s.level === "MEDIUM").length,
    low:      scores.filter(s => s.level === "LOW").length,
  };

  const filtered = scores
    .filter(s => filter === "ALL" || s.level === filter)
    .sort((a, b) => {
      if (sort === "score-desc") return (b.score || 0) - (a.score || 0);
      if (sort === "score-asc")  return (a.score || 0) - (b.score || 0);
      if (sort === "email")      return (a.userId?.email || a.email || "").localeCompare(b.userId?.email || b.email || "");
      return 0;
    });

  return (
    <Layout title="User Risk Scores">
      {/* Summary strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 22 }}>
        {[
          { label: "Critical Users", count: counts.critical, level: "CRITICAL" },
          { label: "High Risk",      count: counts.high,     level: "HIGH" },
          { label: "Medium Risk",    count: counts.medium,   level: "MEDIUM" },
          { label: "Low Risk",       count: counts.low,      level: "LOW" },
        ].map(c => {
          const cfg = LEVEL_CONFIG[c.level];
          return (
            <div key={c.level} style={{
              background: "var(--card)", borderRadius: "var(--radius-lg)",
              border: `1px solid ${cfg.border}`, boxShadow: "var(--shadow)",
              padding: "16px 20px",
            }}>
              <div style={{ fontSize: 26, fontWeight: 800, color: cfg.color }}>{c.count}</div>
              <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 3 }}>{c.label}</div>
            </div>
          );
        })}
      </div>

      {/* Main card */}
      <div style={{ background: "var(--card)", borderRadius: "var(--radius-lg)", border: "1px solid var(--border)", boxShadow: "var(--shadow)", overflow: "hidden" }}>
        {/* Toolbar */}
        <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div style={{ fontWeight: 700, fontSize: 14.5, color: "var(--text)", flex: 1 }}>
            Risk Profiles
            <span style={{ marginLeft: 8, padding: "2px 8px", background: "var(--primary-light)", color: "var(--primary)", borderRadius: 10, fontSize: 11.5, fontWeight: 700 }}>{filtered.length}</span>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {["ALL","CRITICAL","HIGH","MEDIUM","LOW"].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                style={{
                  padding: "5px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: "pointer",
                  border: "1.5px solid", borderColor: filter === f ? "var(--primary)" : "var(--border)",
                  background: filter === f ? "var(--primary)" : "transparent",
                  color: filter === f ? "#fff" : "var(--text-2)", transition: "all 0.15s",
                }}
              >{f}</button>
            ))}
          </div>
          <select value={sort} onChange={e => setSort(e.target.value)}
            style={{ padding: "6px 10px", borderRadius: 6, fontSize: 12, border: "1.5px solid var(--border)", background: "var(--card)", color: "var(--text-2)", cursor: "pointer" }}>
            <option value="score-desc">Score: High → Low</option>
            <option value="score-asc">Score: Low → High</option>
            <option value="email">A–Z by email</option>
          </select>
        </div>

        {/* Risk grid */}
        <div style={{ padding: 20 }}>
          {loading ? (
            <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-2)" }}>Loading risk scores…</div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 0" }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>✅</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text)" }}>No risk data found</div>
              <div style={{ fontSize: 12, color: "var(--text-2)", marginTop: 4 }}>{filter !== "ALL" ? `No ${filter} risk users.` : "System clear."}</div>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 14 }}>
              {filtered.map(s => {
                const email = s.userId?.email || s.email || "unknown@user";
                const name  = s.userId?.name  || email.split("@")[0];
                const cfg   = LEVEL_CONFIG[s.level] || LEVEL_CONFIG.LOW;
                const score = Math.round(s.score || 0);
                const factors = s.factors || [];
                return (
                  <div key={s._id}
                    style={{ borderRadius: "var(--radius-lg)", border: `1.5px solid ${cfg.border}`, background: cfg.bg, padding: "18px 20px", transition: "box-shadow 0.15s" }}
                    onMouseEnter={e => e.currentTarget.style.boxShadow = "var(--shadow-md)"}
                    onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}
                  >
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#fff", border: `2px solid ${cfg.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, fontWeight: 800, color: cfg.color }}>
                          {name[0]?.toUpperCase() || "?"}
                        </div>
                        <div>
                          <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--text)" }}>{name}</div>
                          <div style={{ fontSize: 11.5, color: "var(--text-2)" }}>{email}</div>
                        </div>
                      </div>
                      <RiskBadge level={s.level} />
                    </div>
                    <div style={{ marginBottom: 8 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                        <span style={{ fontSize: 12, color: "var(--text-2)", fontWeight: 500 }}>Risk Score</span>
                        <span style={{ fontSize: 20, fontWeight: 800, color: cfg.color }}>{score}</span>
                      </div>
                      <RiskBar score={score} color={cfg.bar} />
                    </div>
                    {factors.length > 0 && (
                      <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${cfg.border}` }}>
                        <div style={{ fontSize: 11, color: "var(--text-2)", fontWeight: 600, marginBottom: 5 }}>Contributing Factors ({factors.length})</div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                          {factors.slice(0, 4).map((f, i) => (
                            <span key={i} style={{ padding: "2px 7px", borderRadius: 10, background: "#fff", border: `1px solid ${cfg.border}`, fontSize: 10.5, color: cfg.color, fontWeight: 600 }}>
                              {typeof f === "string" ? f : f.type || f.name || "factor"}
                            </span>
                          ))}
                          {factors.length > 4 && <span style={{ padding: "2px 7px", borderRadius: 10, background: "#fff", border: `1px solid ${cfg.border}`, fontSize: 10.5, color: "var(--text-3)", fontWeight: 600 }}>+{factors.length - 4} more</span>}
                        </div>
                      </div>
                    )}
                    {s.updatedAt && (
                      <div style={{ fontSize: 10.5, color: "var(--text-3)", marginTop: 8 }}>
                        Updated: {new Date(s.updatedAt).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}