import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { Spinner } from "../components/common";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.email || !form.password) { setError("Email and password are required."); return; }
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success("Welcome back!");
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#F5F6FA", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 32, justifyContent: "center" }}>
          <div style={{ width: 40, height: 40, background: "#2563EB", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="20" height="20" fill="none" stroke="#fff" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 600, color: "#1a1a2e" }}>AttendX</div>
            <div style={{ fontSize: 10, color: "#6B7280", letterSpacing: "0.5px" }}>ADMIN PANEL</div>
          </div>
        </div>

        {/* Card */}
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: "24px 28px 0" }}>
            <h1 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>Admin Sign In</h1>
            <p style={{ fontSize: 13, color: "#6B7280", marginBottom: 24 }}>Enter your admin credentials to continue.</p>
          </div>

          {error && (
            <div className="alert alert-danger" style={{ margin: "0 28px 16px" }}>{error}</div>
          )}

          <form onSubmit={handleSubmit} style={{ padding: "0 28px 28px" }}>
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="form-label">Email address</label>
              <input
                className="form-input"
                type="email"
                placeholder="admin@university.edu"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                autoComplete="email"
              />
            </div>
            <div className="form-group" style={{ marginBottom: 20 }}>
              <label className="form-label">Password</label>
              <input
                className="form-input"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                autoComplete="current-password"
              />
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: "100%", justifyContent: "center", padding: "10px 16px" }}>
              {loading ? <><Spinner size={15} /> Signing in...</> : "Sign In"}
            </button>
          </form>
        </div>

        <p style={{ textAlign: "center", fontSize: 12, color: "#9CA3AF", marginTop: 20 }}>
          AttendX University Attendance System
        </p>
      </div>
    </div>
  );
}
