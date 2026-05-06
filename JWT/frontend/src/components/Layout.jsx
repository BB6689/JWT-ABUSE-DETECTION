import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const navLinks = [
  { to: "/admin",        label: "Alerts",       icon: "��" },
  { to: "/admin/charts", label: "Analytics",    icon: "��" },
  { to: "/admin/logs",   label: "Request Logs", icon: "��" },
  { to: "/admin/risk",   label: "Risk Scores",  icon: "⚠️" },
];

const sidebarStyle = {
  width: "var(--sidebar-w)",
  minHeight: "100vh",
  background: "var(--sidebar-bg)",
  display: "flex",
  flexDirection: "column",
  position: "fixed",
  top: 0,
  left: 0,
  zIndex: 100,
};

const mainStyle = {
  marginLeft: "var(--sidebar-w)",
  minHeight: "100vh",
  background: "var(--bg)",
  display: "flex",
  flexDirection: "column",
};

const topBarStyle = {
  background: "var(--card)",
  borderBottom: "1px solid var(--border)",
  padding: "0 24px",
  height: 56,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  position: "sticky",
  top: 0,
  zIndex: 50,
  boxShadow: "var(--shadow-sm)",
};

export default function Layout({ title, children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [hovered, setHovered] = useState(null);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div style={{ display: "flex" }}>
      {/* ── Sidebar ── */}
      <aside style={sidebarStyle}>
        {/* Brand */}
        <div style={{ padding: "20px 20px 8px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: "var(--primary)", display: "flex",
              alignItems: "center", justifyContent: "center",
              fontSize: 16, flexShrink: 0,
            }}>��️</div>
            <div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 14, lineHeight: 1.2 }}>JWT Sentinel</div>
              <div style={{ color: "var(--sidebar-text)", fontSize: 11 }}>Security Dashboard</div>
            </div>
          </div>
        </div>

        <div style={{ height: 1, background: "#1e293b", margin: "8px 16px 12px" }} />

        {/* Nav */}
        <nav style={{ flex: 1, padding: "0 10px" }}>
          {navLinks.map(({ to, label, icon }) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "9px 12px",
                  borderRadius: "var(--radius)",
                  marginBottom: 2,
                  color: active ? "#fff" : "var(--sidebar-text)",
                  background: active
                    ? "var(--primary)"
                    : hovered === to ? "var(--sidebar-hover)" : "transparent",
                  fontWeight: active ? 600 : 400,
                  fontSize: 13.5,
                  transition: "all 0.15s",
                  textDecoration: "none",
                }}
                onMouseEnter={() => setHovered(to)}
                onMouseLeave={() => setHovered(null)}
              >
                <span style={{ fontSize: 15 }}>{icon}</span>
                {label}
                {active && (
                  <div style={{ marginLeft: "auto", width: 5, height: 5, borderRadius: "50%", background: "rgba(255,255,255,0.6)" }} />
                )}
              </Link>
            );
          })}
        </nav>

        {/* User footer */}
        <div style={{ padding: "12px 16px 20px", borderTop: "1px solid #1e293b" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: "var(--primary)", display: "flex",
              alignItems: "center", justifyContent: "center",
              color: "#fff", fontWeight: 700, fontSize: 13, flexShrink: 0,
            }}>
              {user?.name?.[0]?.toUpperCase() || "A"}
            </div>
            <div style={{ overflow: "hidden" }}>
              <div style={{ color: "#fff", fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {user?.name || "Admin"}
              </div>
              <div style={{ color: "var(--sidebar-text)", fontSize: 11 }}>{user?.role || "admin"}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            style={{
              width: "100%", padding: "8px 12px",
              background: "transparent", border: "1px solid #334155",
              borderRadius: "var(--radius)", color: "var(--sidebar-text)",
              fontSize: 12.5, fontWeight: 500,
              cursor: "pointer", transition: "all 0.15s",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "#1e293b"; e.currentTarget.style.color = "#fff"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--sidebar-text)"; }}
          >
            <span>⏻</span> Logout
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div style={mainStyle}>
        <header style={topBarStyle}>
          <div>
            <h1 style={{ fontSize: 16, fontWeight: 700, color: "var(--text)" }}>{title}</h1>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{
              padding: "4px 10px", background: "var(--primary-light)",
              color: "var(--primary)", borderRadius: 20,
              fontSize: 11.5, fontWeight: 600,
            }}>
              ADMIN
            </div>
            <div style={{ fontSize: 12, color: "var(--text-2)" }}>
              {new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
            </div>
          </div>
        </header>

        <div style={{ flex: 1, padding: 24 }}>
          {children}
        </div>
      </div>
    </div>
  );
}
