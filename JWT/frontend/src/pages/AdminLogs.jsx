import { useEffect, useState } from "react";
import api from "../api/axios";
import Layout from "../components/Layout";

function StatusBadge({ code }) {
  const c = code
    ? code < 300 ? { bg: "#ecfdf5", color: "#059669", border: "#86efac" }
    : code < 400 ? { bg: "#fffbeb", color: "#d97706", border: "#fde68a" }
    : { bg: "#fef2f2", color: "#dc2626", border: "#fca5a5" }
    : { bg: "#f1f5f9", color: "#64748b", border: "#e2e8f0" };
  return (
    <span style={{
      padding: "2px 8px", borderRadius: 10,
      background: c.bg, color: c.color,
      border: `1px solid ${c.border}`,
      fontSize: 11.5, fontWeight: 700,
    }}>{code || "—"}</span>
  );
}

function MethodBadge({ method }) {
  const colors = {
    GET:    { bg: "#eff6ff", color: "#2563eb" },
    POST:   { bg: "#f0fdf4", color: "#16a34a" },
    PUT:    { bg: "#fffbeb", color: "#d97706" },
    DELETE: { bg: "#fef2f2", color: "#dc2626" },
    PATCH:  { bg: "#f5f3ff", color: "#7c3aed" },
  };
  const c = colors[method] || { bg: "#f1f5f9", color: "#64748b" };
  return (
    <span style={{
      padding: "2px 8px", borderRadius: 6,
      background: c.bg, color: c.color,
      fontSize: 11, fontWeight: 700, letterSpacing: 0.3,
    }}>{method || "—"}</span>
  );
}

export default function AdminLogs() {
  const [logs,    setLogs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [filter,  setFilter]  = useState("ALL");

  useEffect(() => {
    api.get("/admin/logs")
      .then(res => setLogs(res.data.logs))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = logs.filter(log => {
    const matchFilter =
      filter === "ALL"    ? true :
      filter === "VALID"  ? log.tokenValid !== false :
      filter === "INVALID"? log.tokenValid === false : true;

    const q = search.toLowerCase();
    const matchSearch = !q ||
      log.endpoint?.toLowerCase().includes(q) ||
      log.ipAddress?.toLowerCase().includes(q) ||
      log.userId?.toString().includes(q);

    return matchFilter && matchSearch;
  });

  const validCount   = logs.filter(l => l.tokenValid !== false).length;
  const invalidCount = logs.filter(l => l.tokenValid === false).length;

  return (
    <Layout title="Request Logs">
      {/* Summary row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 22 }}>
        {[
          { label: "Total Requests",  value: logs.length,   color: "var(--primary)" },
          { label: "Valid Tokens",    value: validCount,    color: "#059669" },
          { label: "Invalid Tokens",  value: invalidCount,  color: "#dc2626" },
        ].map(c => (
          <div key={c.label} style={{
            background: "var(--card)", borderRadius: "var(--radius-lg)",
            border: "1px solid var(--border)", boxShadow: "var(--shadow)",
            padding: "16px 20px",
          }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: c.color }}>{c.value}</div>
            <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 3 }}>{c.label}</div>
          </div>
        ))}
      </div>

      {/* Table card */}
      <div style={{
        background: "var(--card)", borderRadius: "var(--radius-lg)",
        border: "1px solid var(--border)", boxShadow: "var(--shadow)",
        overflow: "hidden",
      }}>
        {/* Toolbar */}
        <div style={{
          padding: "14px 20px", borderBottom: "1px solid var(--border)",
          display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
        }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <input
              type="text"
              placeholder="Search by endpoint, IP, or user ID…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: "100%", padding: "8px 12px",
                border: "1.5px solid var(--border)", borderRadius: "var(--radius)",
                fontSize: 13, background: "#f8fafc", color: "var(--text)", outline: "none",
              }}
              onFocus={e => e.target.style.borderColor = "var(--primary)"}
              onBlur={e => e.target.style.borderColor = "var(--border)"}
            />
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {["ALL", "VALID", "INVALID"].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                style={{
                  padding: "6px 12px", borderRadius: 6, fontSize: 11.5,
                  fontWeight: 600, cursor: "pointer",
                  border: "1.5px solid",
                  borderColor: filter === f ? "var(--primary)" : "var(--border)",
                  background: filter === f ? "var(--primary)" : "transparent",
                  color: filter === f ? "#fff" : "var(--text-2)",
                  transition: "all 0.15s",
                }}
              >{f}</button>
            ))}
          </div>
          <span style={{ fontSize: 12, color: "var(--text-3)", marginLeft: "auto" }}>
            {filtered.length} of {logs.length} entries
          </span>
        </div>

        {/* Table */}
        <div style={{ overflowX: "auto", maxHeight: 520, overflowY: "auto" }}>
          {loading ? (
            <div style={{ padding: "60px 20px", textAlign: "center", color: "var(--text-2)" }}>
              Loading logs…
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: "60px 20px", textAlign: "center" }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>��</div>
              <div style={{ fontSize: 14, color: "var(--text-2)" }}>No matching logs found</div>
            </div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f8fafc" }}>
                  {["User ID","Endpoint","Method","IP Address","Status","Token","Latency","Time"].map(h => (
                    <th key={h} style={{
                      padding: "10px 16px", textAlign: "left",
                      fontSize: 11.5, fontWeight: 700, color: "var(--text-2)",
                      letterSpacing: 0.5, borderBottom: "1px solid var(--border)",
                      whiteSpace: "nowrap", textTransform: "uppercase",
                      position: "sticky", top: 0, background: "#f8fafc", zIndex: 1,
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((log, i) => (
                  <tr key={log._id}
                    style={{
                      background: log.tokenValid === false ? "#fffbeb" : "transparent",
                      transition: "background 0.1s",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                    onMouseLeave={e => e.currentTarget.style.background = log.tokenValid === false ? "#fffbeb" : "transparent"}
                  >
                    <td style={{ padding: "10px 16px", borderBottom: "1px solid var(--border)", fontSize: 12, color: "var(--text-2)", maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {log.userId ? log.userId.toString().slice(-8) : <span style={{ color: "var(--text-3)" }}>Anon</span>}
                    </td>
                    <td style={{ padding: "10px 16px", borderBottom: "1px solid var(--border)", fontSize: 12.5, color: "var(--text)", fontFamily: "monospace", maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {log.endpoint || "—"}
                    </td>
                    <td style={{ padding: "10px 16px", borderBottom: "1px solid var(--border)" }}>
                      <MethodBadge method={log.method} />
                    </td>
                    <td style={{ padding: "10px 16px", borderBottom: "1px solid var(--border)", fontSize: 12, color: "var(--text-2)", fontFamily: "monospace", whiteSpace: "nowrap" }}>
                      {log.ipAddress || "—"}
                    </td>
                    <td style={{ padding: "10px 16px", borderBottom: "1px solid var(--border)" }}>
                      <StatusBadge code={log.statusCode} />
                    </td>
                    <td style={{ padding: "10px 16px", borderBottom: "1px solid var(--border)" }}>
                      {log.tokenValid === false
                        ? <span style={{ fontSize: 11, color: "#dc2626", fontWeight: 600 }}>✗ Invalid</span>
                        : <span style={{ fontSize: 11, color: "#059669", fontWeight: 600 }}>✓ Valid</span>}
                    </td>
                    <td style={{ padding: "10px 16px", borderBottom: "1px solid var(--border)", fontSize: 12, color: "var(--text-2)", whiteSpace: "nowrap" }}>
                      {log.detectionLatencyMs != null ? `${log.detectionLatencyMs} ms` : "—"}
                    </td>
                    <td style={{ padding: "10px 16px", borderBottom: "1px solid var(--border)", fontSize: 11.5, color: "var(--text-3)", whiteSpace: "nowrap" }}>
                      {new Date(log.createdAt).toLocaleString("en-IN", { hour12: false, dateStyle: "short", timeStyle: "short" })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Layout>
  );
}

