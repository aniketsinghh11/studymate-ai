import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api";
import "../login.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const data = await login({
        email: email.trim().toLowerCase(),
        password,
      });

      if (!data?.token) {
        throw new Error("Login response did not contain an authentication token.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("studymateEmail", email.trim().toLowerCase());
      localStorage.setItem("studymateLoggedIn", "true");

      if (data.user?.name) {
        localStorage.setItem("studymateName", data.user.name);
      }

      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">

        {/* LEFT SIDE */}

        <div className="login-left">

          <div className="login-badge">
            ✦ AI-Powered Learning
          </div>

          <h1>
            Welcome
            <br />
            <span>Back!</span>
          </h1>

          <p className="login-description">
            Continue your learning journey with StudyMate AI.
            Your notes, questions and AI assistant are
            waiting for you.
          </p>

          <div className="login-features">

            <div className="login-feature">
              <div className="login-feature-icon">📚</div>
              <div>
                <h3>Your Study Materials</h3>
                <p>All your learning resources in one place.</p>
              </div>
            </div>

            <div className="login-feature">
              <div className="login-feature-icon">✦</div>
              <div>
                <h3>AI Learning Assistant</h3>
                <p>Get help whenever you need it.</p>
              </div>
            </div>

            <div className="login-feature">
              <div className="login-feature-icon">↗</div>
              <div>
                <h3>Continue Your Progress</h3>
                <p>Keep moving towards your learning goals.</p>
              </div>
            </div>

          </div>

          <div className="login-decoration"></div>

        </div>

        {/* RIGHT SIDE */}

        <div className="login-right">

          <div className="login-card">

            <Link to="/" className="login-logo">
              <span>🎓</span>
              StudyMate <strong>AI</strong>
            </Link>

            <h2>Welcome Back</h2>

            <p className="login-subtitle">
              Login to continue learning smarter.
            </p>

            <form onSubmit={handleLogin}>

              <div className="login-input-group">
                <label>Email Address</label>

                <div className="login-input">
                  <span>✉</span>

                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="login-input-group">
                <label>Password</label>

                <div className="login-input">
                  <span>🔒</span>

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />

                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="login-forgot">
                <Link to="/forgot-password">
                  Forgot Password?
                </Link>
              </div>

              {error && (
                <p className="login-error">{error}</p>
              )}

              <button
                type="submit"
                className="login-button"
                disabled={loading}
              >
                {loading ? "Logging in..." : "Login →"}
              </button>

            </form>

            <p className="login-secure">
              🔒 Your learning journey is protected.
            </p>

            <p className="login-register">
              Don't have an account?
              <Link to="/register"> Create Account</Link>
            </p>

          </div>

        </div>

      </div>
    </div>
  );
}

export default Login;