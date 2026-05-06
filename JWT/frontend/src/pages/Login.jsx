import { useState } from "react";
import api from "../api/axios";
import { useAuth } from "../auth/AuthContext";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      login(res.data.user, res.data.token);
      navigate(res.data.user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex",
      background: "var(--bg)",
    }}>
      {/* Left branding panel */}
      <div style={{
        width: "45%", background: "var(--sidebar-bg)",
        display: "flex", flexDirection: "column",
        justifyContent: "center", padding: "60px 64px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 48 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 10,
            background: "var(--primary)", display: "flex",
            alignItems: "center", justifyContent: "center", fontSize: 22,
          }}>��️</div>
          <div>
            <div style={{ color: "#fff", fontWeight: 800, fontSize: 18 }}>JWT Sentinel</div>
            <div style={{ color: "#64748b", fontSize: 12 }}>Security Monitoring System</div>
          </div>
        </div>

        <h2 style={{ color: "#fff", fontSize: 28, fontWeight: 700, lineHeight: 1.3, marginBottom: 16 }}>
          Real-time JWT Abuse Detection
        </h2>
        <p style={{ color: "#94a3b8", fontSize: 14, lineHeight: 1.7, marginBottom: 40 }}>
          Monitor, detect, and respond to JWT abuse patterns using hybrid rule-based and machine learning detection.
        </p>

        {/* Feature bullets */}
        {[
          ["��", "13 rule-based detectors"],
          ["��", "Isolation Forest ML anomaly scoring"],
          ["⚡", "Real-time risk scoring & auto-revocation"],
          ["��", "Comprehensive analytics dashboard"],
        ].map(([icon, text]) => (
          <div key={text} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: "rgba(37,99,235,0.2)", display: "flex",
              alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0,
            }}>{icon}</div>
            <span style={{ color: "#cbd5e1", fontSize: 13.5 }}>{text}</span>
          </div>
        ))}
      </div>

      {/* Right login form */}
      <div style={{
        flex: 1, display: "flex", alignItems: "center",
        justifyContent: "center", padding: 40,
      }}>
        <div style={{ width: "100%", maxWidth: 400 }}>
          <div style={{ marginBottom: 32 }}>
            <h1 style={{ fontSize: 24, fontWeight: 700, color: "var(--text)", marginBottom: 6 }}>
              Sign in to your account
            </h1>
            <p style={{ color: "var(--text-2)", fontSize: 14 }}>
              Enter your credentials to access the dashboard
            </p>
          </div>

          {error && (
            <div style={{
              background: "var(--danger-bg)", border: "1px solid #fca5a5",
              borderRadius: "var(--radius)", padding: "12px 14px",
              color: "var(--danger)", fontSize: 13.5, marginBottom: 20,
              display: "flex", alignItems: "center", gap: 8,
            }}>
              <span>⚠</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 18 }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 6 }}>
                Email address
              </label>
              <input
                type="email" placeholder="you@example.com"
                value={email} onChange={e => setEmail(e.target.value)}
                required
                style={{
                  width: "100%", padding: "10px 14px",
                  border: "1.5px solid var(--border)", borderRadius: "var(--radius)",
                  fontSize: 14, background: "#fff", color: "var(--text)",
                  outline: "none", transition: "border-color 0.2s",
                }}
                onFocus={e => e.target.style.borderColor = "var(--primary)"}
                onBlur={e => e.target.style.borderColor = "var(--border)"}
              />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 6 }}>
                Password
              </label>
              <input
                type="password" placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)}
                required
                style={{
                  width: "100%", padding: "10px 14px",
                  border: "1.5px solid var(--border)", borderRadius: "var(--radius)",
                  fontSize: 14, background: "#fff", color: "var(--text)",
                  outline: "none", transition: "border-color 0.2s",
                }}
                onFocus={e => e.target.style.borderColor = "var(--primary)"}
                onBlur={e => e.target.style.borderColor = "var(--border)"}
              />
            </div>

            <button
              type="submit" disabled={loading}
              style={{
                width: "100%", padding: "11px 20px",
                background: loading ? "#93c5fd" : "var(--primary)",
                color: "#fff", border: "none",
                borderRadius: "var(--radius)", fontSize: 14.5,
                fontWeight: 600, cursor: loading ? "not-allowed" : "pointer",
                transition: "background 0.2s", letterSpacing: 0.2,
              }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.background = "var(--primary-hover)"; }}
              onMouseLeave={e => { if (!loading) e.currentTarget.style.background = "var(--primary)"; }}
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 20, fontSize: 13.5, color: "var(--text-2)" }}>
            Don't have an account?{" "}
            <Link to="/register" style={{ color: "var(--primary)", fontWeight: 600 }}>
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

