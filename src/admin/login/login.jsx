import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiFilm, FiLock, FiMail, FiMonitor, FiTrendingUp, FiSettings } from "react-icons/fi";
import { auth } from "../auth/auth";
import "./login.css";

// Default admin credentials
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Simple authentication check
      // TODO: Replace with actual API call when backend auth is ready
      if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        auth.setToken("admin-token-" + Date.now());
        navigate("/admin/dashboard");
      } else {
        setError("Invalid username or password");
      }
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-left">
        <div className="login-left-content">
          <div className="login-logo-large">
            <FiFilm />
          </div>
          <h1 className="login-brand-title">KG Cinemas</h1>
          <p className="login-brand-subtitle">Digital Signage Management System</p>

          <div className="login-features">
            <div className="login-feature">
              <FiMonitor className="login-feature-icon" />
              <div>
                <h3>TV Management</h3>
                <p>Control and monitor all your displays</p>
              </div>
            </div>
            <div className="login-feature">
              <FiTrendingUp className="login-feature-icon" />
              <div>
                <h3>Analytics</h3>
                <p>Track performance and engagement</p>
              </div>
            </div>
            <div className="login-feature">
              <FiSettings className="login-feature-icon" />
              <div>
                <h3>Easy Configuration</h3>
                <p>Manage playlists and assignments</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="login-right">
        <div className="login-form-container">
          <div className="login-form-header">
            <h2 className="login-form-title">Welcome Back</h2>
            <p className="login-form-subtitle">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {error && <div className="login-error">{error}</div>}

            <div className="login-input-group">
              <label className="login-label">
                <FiMail className="login-icon" />
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="login-input"
                placeholder="Enter username"
                required
                autoComplete="username"
              />
            </div>

            <div className="login-input-group">
              <label className="login-label">
                <FiLock className="login-icon" />
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="login-input"
                placeholder="Enter your password"
                required
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="login-button"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
