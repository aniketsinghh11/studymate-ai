
import { Link } from 'react-router-dom'
import '../Navbar.css'

function Navbar() {
  return (
    <header className="sm-navbar">
      <div className="sm-nav-container">

        {/* LOGO */}
        <Link to="/" className="sm-logo">
         <span className="sm-logo-icon">🎓</span>
          <span>StudyMate <strong>AI</strong></span>
        </Link>

        {/* NAVIGATION */}
        <nav className="sm-nav-links">
          <Link to="/" className="active">Home</Link>
         
          <Link to="/how-it-works">How It Works</Link>
          <Link to="/about">About</Link>
        </nav>

        {/* BUTTONS */}
        <div className="sm-nav-actions">
          <Link to="/login" className="sm-login-btn">
            Login
          </Link>

          <Link to="/register" className="sm-get-started">
            Get Started <span>↗</span>
          </Link>
        </div>

      </div>
    </header>
  )
}

export default Navbar
