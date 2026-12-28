
import { Link, useLocation, useNavigate } from 'react-router-dom'

function DashboardSidebar() {
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('studymateLoggedIn')
    navigate('/login')
  }

  const menuItems = [
    { path: '/dashboard', icon: '⌂', label: 'Dashboard' },
    { path: '/notes', icon: '▤', label: 'My Notes' },
    { path: '/ask-ai', icon: '✦', label: 'Ask AI' },
    { path: '/history', icon: '◷', label: 'History' }
  ]

  return (
    <aside className="dashboard-sidebar">



      <div className="sidebar-section">
        <p className="sidebar-label">MAIN MENU</p>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`sidebar-link ${
                location.pathname === item.path ? 'active' : ''
              }`}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.label}</span>
              {item.path === '/ask-ai' && (
                <span className="sidebar-ai-badge">AI</span>
              )}
            </Link>
          ))}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-divider"></div>

        <button
          type="button"
          onClick={handleLogout}
          className="sidebar-link logout-link"
        >
          <span className="sidebar-icon">↪</span>
          <span>Logout</span>
        </button>

        <div className="sidebar-footer">
          <span>✦</span> Study smarter. Not harder.
        </div>
      </div>

    </aside>
  )
}

export default DashboardSidebar
