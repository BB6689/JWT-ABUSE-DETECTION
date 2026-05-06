import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../auth/AuthContext";

export default function UserDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/user/profile")
      .then(res => setProfile(res.data.user || res.data))
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => { logout(); navigate("/"); };

  const name  = profile?.name  || user?.name  || "User";
  const email = profile?.email || user?.email || "";
  const role  = profile?.role  || user?.role  || "user";
  const initials = name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", fontFamily: "'Inter',sans-serif" }}>
      {/* Top nav */}
      <nav style={{
        background: "#0f172a", height: 56, display: "flex",
        alignItems: "center", padding: "0 28px",
        justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 20 }}>��️</span>
          <span style={{ color: "#fff", fontWeight: 800, fontSize: 16, letterSpacing: -0.3 }}>JWT Sentinel</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ fontSize: 13, color: "#94a3b8" }}>{email}</span>
          <button onClick={handleLogout}
            style={{
              padding: "6px 14px", borderRadius: 6,
              background: "transparent", border: "1.5px solid #334155",
              color: "#94a3b8", fontSize: 12.5, fontWeight: 600, cursor: "pointer",
            }}
            onMouseEnter={e => { e.target.style.background = "#dc2626"; e.target.style.color = "#fff"; e.target.style.borderColor = "#dc2626"; }}
            onMouseLeave={e => { e.target.style.background = "transparent"; e.target.style.color = "#94a3b8"; e.target.style.borderColor = "#334155"; }}
          >Logout</button>
        </div>
      </nav>

      {/* Main content */}
      <div style={{ maxWidth: 760, margin: "0 auto", padding: "48px 24px", display: "flex", flexDirection: "column", gap: 20 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "var(--text)", margin: 0 }}>
            Welcome back, {name.split(" ")[0]} ��
          </h1>
          <p style={{ fontSize: 13.5, color: "var(--text-2)", marginTop: 6 }}>
            Your account is active and protected by JWT Sentinel.
          </p>
        </div>

        {/* Profile card */}
        <div style={{
          background: "var(--card)", borderRadius: "var(--radius-lg)",
          border: "1px solid var(--border)", boxShadow: "var(--shadow)",
          padding: "28px", display: "flex", alignItems: "center", gap: 24,
        }}>
          <div style={{
            width: 72, height: 72, borderRadius: "50%",
            background: "linear-gradient(135deg, #2563eb, #7c3aed)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 26, fontWeight: 800, color: "#fff", flexShrink: 0,
          }}>{initials}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: "var(--text)" }}>{name}</div>
            <div style={{ fontSize: 13.5, color: "var(--text-2)", marginTop: 3 }}>{email}</div>
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <span style={{
                padding: "3px 10px", borderRadius: 20,
                background: role === "admin" ? "#f5f3ff" : "#eff6ff",
                border: `1px solid ${role === "admin" ? "#ddd6fe" : "#bfdbfe"}`,
                color: role === "admin" ? "#7c3aed" : "#2563eb",
                fontSize: 11.5, fontWeight: 700, textTransform: "uppercase",
              }}>{role}</span>
              <span style={{
                padding: "3px 10px", borderRadius: 20,
                background: "#ecfdf5", border: "1px solid #86efac",
                color: "#059669", fontSize: 11.5, fontWeight: 700,
              }}>● Session Active</span>
            </div>
          </div>
        </div>

        {/* Info tiles */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
          {[
            { icon: "��", label: "Auth Method",    value: "JWT Bearer" },
            { icon: "��", label: "Security Layer", value: "ML + Heuristics" },
            { icon: "��️", label: "Protection",     value: "Active" },
          ].map(t => (
            <div key={t.label} style={{
              background: "var(--card)", borderRadius: "var(--radius-lg)",
              border: "1px solid var(--border)", boxShadow: "var(--shadow)",
              padding: "18px", textAlign: "center",
            }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{t.icon}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>{t.value}</div>
              <div style={{ fontSize: 11.5, color: "var(--text-2)", marginTop: 3 }}>{t.label}</div>
            </div>
          ))}
        </div>

        {/* Notice */}
        <div style={{
          background: "#eff6ff", borderRadius: "var(--radius-lg)",
          border: "1px solid #bfdbfe", padding: "16px 20px",
          display: "flex", alignItems: "flex-start", gap: 12,
        }}>
          <span style={{ fontSize: 20, flexShrink: 0 }}>ℹ️</span>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: "#1e40af" }}>About JWT Sentinel</div>
            <div style={{ fontSize: 12.5, color: "#3b82f6", marginTop: 3, lineHeight: 1.6 }}>
              Your requests are continuously monitored by 13 detection heuristics and an Isolation Forest ML model.
              Any anomalous activity will trigger an automated security response.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}