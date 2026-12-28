import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup, login } from "../api";
import "../Register.css";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      await signup({
        name: cleanName,
        email: cleanEmail,
        password,
      });

      const data = await login({
        email: cleanEmail,
        password,
      });

      localStorage.setItem("token", data.token);
      localStorage.setItem("studymateName", cleanName);
      localStorage.setItem("studymateEmail", cleanEmail);
      localStorage.setItem("studymateLoggedIn", "true");

      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">

      <div className="register-container">

        {/* LEFT SIDE */}

        <div className="register-left">

          <div className="register-badge">
            ✦ AI-Powered Learning
          </div>

          <h1>
            Learn smarter.
            <br />
            <span>Grow faster.</span>
          </h1>

          <p className="register-description">
            Create your StudyMate account and keep your
            notes, questions and learning progress all
            in one place.
          </p>

          <div className="register-features">

            <div className="register-feature">
              <div className="feature-icon">📚</div>
              <div>
                <h3>Keep your study materials</h3>
                <p>Access your notes whenever you need them.</p>
              </div>
            </div>

            <div className="register-feature">
              <div className="feature-icon">✦</div>
              <div>
                <h3>Ask your AI Assistant</h3>
                <p>Get simple answers from your study materials.</p>
              </div>
            </div>

            <div className="register-feature">
              <div className="feature-icon">↗</div>
              <div>
                <h3>Track your progress</h3>
                <p>See your learning activity in one place.</p>
              </div>
            </div>

          </div>

          <div className="register-decoration"></div>

        </div>

        {/* RIGHT SIDE */}

        <div className="register-right">

          <div className="register-card">

            <Link to="/" className="register-logo">
              <span>🎓</span>
              StudyMate <strong>AI</strong>
            </Link>

            <h2>Create Account</h2>

            <p className="register-subtitle">
              Start your smarter learning journey today.
            </p>

            <form onSubmit={handleRegister}>

              <div className="register-input-group">
                <label>Full Name</label>
                <div className="register-input">
                  <span>♙</span>
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>

              <div className="register-input-group">
                <label>Email</label>
                <div className="register-input">
                  <span>✉</span>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="register-input-group">
                <label>Password</label>
                <div className="register-input">
                  <span>🔒</span>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {error && (
                <p className="register-error">{error}</p>
              )}

              <button
                type="submit"
                className="register-button"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create Account →"}
              </button>

            </form>

            <p className="register-secure">
              Your account is stored securely in this demo.
            </p>

            <p className="register-login">
              Already have an account?
              <Link to="/login"> Login</Link>
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Register;