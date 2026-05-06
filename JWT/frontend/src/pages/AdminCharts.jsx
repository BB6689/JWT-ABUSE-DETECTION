import { useEffect, useState } from "react";
import api from "../api/axios";
import Layout from "../components/Layout";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  LineChart, Line, Area, AreaChart,
} from "recharts";

const CHART_COLORS = ["#2563eb","#7c3aed","#dc2626","#d97706","#059669","#0891b2","#ec4899","#f97316","#84cc16","#06b6d4"];

const SEVERITY_COLORS = {
  CRITICAL: "#7c3aed", HIGH: "#dc2626", MEDIUM: "#d97706",
  LOW: "#0891b2", default: "#64748b",
};

function ChartCard({ title, subtitle, children, span = 1 }) {
  return (
    <div style={{
      background: "var(--card)", borderRadius: "var(--radius-lg)",
      border: "1px solid var(--border)", boxShadow: "var(--shadow)",
      padding: "20px 22px",
      gridColumn: span === 2 ? "span 2" : "span 1",
    }}>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 14.5, fontWeight: 700, color: "var(--text)" }}>{title}</div>
        {subtitle && <div style={{ fontSize: 12, color: "var(--text-2)", marginTop: 2 }}>{subtitle}</div>}
      </div>
      {children}
    </div>
  );
}

function StatMini({ label, value, color }) {
  return (
    <div style={{
      background: "var(--card)", borderRadius: "var(--radius-lg)",
      border: "1px solid var(--border)", boxShadow: "var(--shadow)",
      padding: "18px 20px",
    }}>
      <div style={{ fontSize: 26, fontWeight: 800, color: color || "var(--text)", lineHeight: 1 }}>{value ?? "—"}</div>
      <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 5, fontWeight: 500 }}>{label}</div>
    </div>
  );
}

/* Custom tooltip for recharts */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#fff", border: "1px solid var(--border)",
      borderRadius: "var(--radius)", padding: "10px 14px",
      boxShadow: "var(--shadow-md)", fontSize: 12.5,
    }}>
      <div style={{ fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || "var(--text-2)" }}>
          {p.name}: <strong>{p.value}</strong>
        </div>
      ))}
    </div>
  );
};

export default function AdminCharts() {
  const [alertTypes,  setAlertTypes]  = useState([]);
  const [timeline,    setTimeline]    = useState([]);
  const [latency,     setLatency]     = useState([]);
  const [successRate, setSuccessRate] = useState(null);
  const [riskScores,  setRiskScores]  = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [range,       setRange]       = useState("Last 7 Days");

  useEffect(() => { loadAll(); }, [range]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [a, t, l, s, r] = await Promise.all([
        api.get("/analytics/alert-types",     { params: { range } }),
        api.get("/analytics/timeline",        { params: { range } }),
        api.get("/analytics/detection-latency",{ params: { range } }),
        api.get("/analytics/success-rate",    { params: { range } }),
        api.get("/analytics/risk-scores",     { params: { range } }),
      ]);

      setAlertTypes(
        (a.data.data || []).map((d, i) => ({
          name:  d._id || d.type || "Unknown",
          count: d.count,
          fill:  SEVERITY_COLORS[d.topSeverity] || CHART_COLORS[i % CHART_COLORS.length],
        }))
      );

      setTimeline(
        (t.data.labels || []).map((label, i) => ({
          date: label.length > 10 ? label.slice(5) : label.slice(5),
          requests: t.data.values[i],
        }))
      );

      setLatency(
        Object.entries(l.data || {}).map(([key, val]) => ({
          type: key.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase()),
          avg: Math.round(val.avg || 0),
          max: Math.round(val.max || 0),
        })).slice(0, 10)
      );

      setSuccessRate(s.data);

      setRiskScores(
        (r.data.data || r.data || []).slice(0, 8).map(d => ({
          user:  d.email ? d.email.split("@")[0] : (d.userId?.email?.split("@")[0] || "User"),
          score: Math.round(d.score || 0),
          level: d.level || "LOW",
          fill:  d.level === "CRITICAL" ? "#7c3aed" : d.level === "HIGH" ? "#dc2626" : d.level === "MEDIUM" ? "#d97706" : "#059669",
        }))
      );
    } catch (err) {
      console.error("Analytics load error:", err);
    } finally {
      setLoading(false);
    }
  };

  const totalRequests = timeline.reduce((s, d) => s + d.requests, 0);
  const totalAlerts   = alertTypes.reduce((s, d) => s + d.count, 0);
  const avgLatencyAll = latency.length
    ? Math.round(latency.reduce((s, d) => s + d.avg, 0) / latency.length)
    : null;

  return (
    <Layout title="Analytics & Charts">
      {/* Range selector */}
      <div style={{
        display: "flex", justifyContent: "space-between",
        alignItems: "center", marginBottom: 20,
      }}>
        <div style={{ fontSize: 13, color: "var(--text-2)" }}>
          Showing data for <strong style={{ color: "var(--text)" }}>{range}</strong>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {["Last 24 Hours","Last 7 Days","Last 30 Days"].map(r => (
            <button key={r} onClick={() => setRange(r)}
              style={{
                padding: "6px 14px", borderRadius: 6, fontSize: 12,
                fontWeight: 600, cursor: "pointer",
                border: "1.5px solid",
                borderColor: range === r ? "var(--primary)" : "var(--border)",
                background: range === r ? "var(--primary)" : "var(--card)",
                color: range === r ? "#fff" : "var(--text-2)",
                transition: "all 0.15s",
              }}
            >{r}</button>
          ))}
        </div>
      </div>

      {/* Top stat minis */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 22 }}>
        <StatMini label="Total Requests"       value={totalRequests.toLocaleString()} color="var(--primary)" />
        <StatMini label="Total Alerts Fired"   value={totalAlerts.toLocaleString()}   color="#dc2626" />
        <StatMini label="Avg Detection Latency" value={avgLatencyAll ? `${avgLatencyAll} ms` : "—"} color="#059669" />
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "80px 0", color: "var(--text-2)", fontSize: 14 }}>
          Loading analytics…
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>

          {/* Chart 1 — Request Timeline */}
          <ChartCard
            title="Request Volume Over Time"
            subtitle="Total API requests per day"
            span={2}
          >
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={timeline} margin={{ top: 4, right: 20, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="gradBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#2563eb" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="requests" name="Requests"
                  stroke="#2563eb" strokeWidth={2} fill="url(#gradBlue)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Chart 2 — Alert Type Breakdown (Pie) */}
          <ChartCard
            title="Alert Type Breakdown"
            subtitle="Distribution of alert categories"
          >
            {alertTypes.length === 0 ? (
              <div style={{ textAlign: "center", padding: "50px 0", color: "var(--text-3)", fontSize: 13 }}>
                No alert data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={alertTypes} dataKey="count" nameKey="name"
                    cx="45%" cy="50%" outerRadius={90} innerRadius={48}
                    paddingAngle={2}
                  >
                    {alertTypes.map((entry, i) => (
                      <Cell key={i} fill={entry.fill || CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v, n) => [v, n]} />
                  <Legend
                    formatter={v => <span style={{ fontSize: 11, color: "var(--text-2)" }}>{v}</span>}
                    iconSize={8}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </ChartCard>

          {/* Chart 3 — Success vs Failure */}
          <ChartCard
            title="Request Success Rate"
            subtitle="Successful vs failed API requests"
          >
            {!successRate ? (
              <div style={{ textAlign: "center", padding: "50px 0", color: "var(--text-3)", fontSize: 13 }}>
                No data
              </div>
            ) : (
              <>
                <div style={{ textAlign: "center", marginBottom: 12 }}>
                  <span style={{ fontSize: 32, fontWeight: 800, color: "#059669" }}>
                    {successRate.rate}%
                  </span>
                  <span style={{ fontSize: 12, color: "var(--text-2)", marginLeft: 6 }}>success rate</span>
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: "Success", value: successRate.values?.[0] || 0 },
                        { name: "Failure", value: successRate.values?.[1] || 0 },
                      ]}
                      dataKey="value" cx="50%" cy="50%"
                      outerRadius={80} innerRadius={50}
                      startAngle={90} endAngle={-270}
                    >
                      <Cell fill="#059669" />
                      <Cell fill="#dc2626" />
                    </Pie>
                    <Tooltip />
                    <Legend iconSize={8} formatter={v => <span style={{ fontSize: 11, color: "var(--text-2)" }}>{v}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              </>
            )}
          </ChartCard>

          {/* Chart 4 — Detection Latency per alert type */}
          <ChartCard
            title="Detection Latency by Alert Type"
            subtitle="Average detection time in milliseconds"
            span={2}
          >
            {latency.length === 0 ? (
              <div style={{ textAlign: "center", padding: "50px 0", color: "var(--text-3)", fontSize: 13 }}>
                No latency data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={latency} margin={{ top: 4, right: 20, bottom: 30, left: 0 }}>
                  <CartesianGrid stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="type" tick={{ fontSize: 10, fill: "#94a3b8" }}
                    tickLine={false} axisLine={false} angle={-20} textAnchor="end" />
                  <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false}
                    label={{ value: "ms", angle: -90, position: "insideLeft", fontSize: 10, fill: "#94a3b8" }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="avg" name="Avg (ms)" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  <Bar dataKey="max" name="Max (ms)" fill="#7c3aed" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>

          {/* Chart 5 — Risk Scores by User */}
          <ChartCard
            title="User Risk Scores"
            subtitle="Current risk level per user (0-100)"
            span={2}
          >
            {riskScores.length === 0 ? (
              <div style={{ textAlign: "center", padding: "50px 0", color: "var(--text-3)", fontSize: 13 }}>
                No risk score data
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={riskScores} margin={{ top: 4, right: 20, bottom: 0, left: 0 }}>
                  <CartesianGrid stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="user" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="score" name="Risk Score" radius={[4, 4, 0, 0]} maxBarSize={48}>
                    {riskScores.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>

        </div>
      )}
    </Layout>
  );
}