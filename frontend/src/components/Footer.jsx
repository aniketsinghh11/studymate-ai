
import { Link } from "react-router-dom";
import "../Footer.css";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-container">

        <div className="footer-main">

          {/* Brand */}
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <span className="footer-logo-icon">🎓</span>
              <span>StudyMate<span> AI</span></span>
            </Link>

            <p className="footer-description">
              Your personal AI study assistant to understand your
              notes, ask questions and learn smarter.
            </p>

            <div className="footer-status">
              <span className="footer-status-dot"></span>
              Intelligent Learning Platform
            </div>
          </div>

          {/* Product */}
          <div className="footer-column">
            <h3>Product</h3>
            <Link to="/how-it-works">How It Works</Link>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/ask-ai">Ask AI</Link>
          </div>

          {/* Resources */}
          <div className="footer-column">
            <h3>Resources</h3>
            <Link to="/notes">My Notes</Link>
            <Link to="/progress">Progress</Link>
            <Link to="/history">History</Link>
            <Link to="/about">About Us</Link>
          </div>

          {/* Account */}
          <div className="footer-column">
            <h3>Account</h3>
            <Link to="/login">Login</Link>
            <Link to="/register">Create Account</Link>
            <Link to="/dashboard">My Dashboard</Link>
          </div>

        </div>

        <div className="footer-divider"></div>

        <div className="footer-bottom">
          <p>© 2026 StudyMate AI. All rights reserved.</p>

          <p className="footer-made">
            Built with <span>♥</span> for smarter learning.
          </p>
        </div>

      </div>
    </footer>
  );
}

export default Footer;
