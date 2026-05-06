import { useState } from "react";
import api from "../api/axios";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const [form, setForm]     = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/register", form);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const field = (label, key, type = "text", placeholder = "") => (
    <div style={{ marginBottom: 18 }}>
      <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 6 }}>
        {label}
      </label>
      <input
        type={type} placeholder={placeholder}
        value={form[key]}
        onChange={e => setForm({ ...form, [key]: e.target.value })}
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
  );

  return (
    <div style={{
      minHeight: "100vh", display: "flex",
      alignItems: "center", justifyContent: "center",
      background: "var(--bg)", padding: 20,
    }}>
      <div style={{
        width: "100%", maxWidth: 440,
        background: "var(--card)", borderRadius: "var(--radius-lg)",
        boxShadow: "var(--shadow-md)", padding: 40,
        border: "1px solid var(--border)",
      }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 12,
            background: "var(--primary)", display: "flex",
            alignItems: "center", justifyContent: "center",
            fontSize: 24, margin: "0 auto 14px",
          }}>��️</div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--text)", marginBottom: 6 }}>
            Create an account
          </h1>
          <p style={{ color: "var(--text-2)", fontSize: 13.5 }}>
            Register to access JWT Sentinel
          </p>
        </div>

        {error && (
          <div style={{
            background: "var(--danger-bg)", border: "1px solid #fca5a5",
            borderRadius: "var(--radius)", padding: "11px 14px",
            color: "var(--danger)", fontSize: 13.5, marginBottom: 20,
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <span>⚠</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {field("Full name",     "name",     "text",     "John Doe")}
          {field("Email address", "email",    "email",    "you@example.com")}
          {field("Password",      "password", "password", "Min. 8 characters")}

          <button
            type="submit" disabled={loading}
            style={{
              width: "100%", padding: "11px 20px",
              background: loading ? "#93c5fd" : "var(--primary)",
              color: "#fff", border: "none",
              borderRadius: "var(--radius)", fontSize: 14.5,
              fontWeight: 600, cursor: loading ? "not-allowed" : "pointer",
              transition: "background 0.2s",
            }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.background = "var(--primary-hover)"; }}
            onMouseLeave={e => { if (!loading) e.currentTarget.style.background = "var(--primary)"; }}
          >
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: 20, fontSize: 13.5, color: "var(--text-2)" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "var(--primary)", fontWeight: 600 }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

