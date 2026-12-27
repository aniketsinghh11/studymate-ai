
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DashboardSidebar from '../components/DashboardSidebar'
import '../History.css'

function History() {
  const navigate = useNavigate()

  const [history, setHistory] = useState([])
  const [search, setSearch] = useState('')

  // Load history from localStorage
  const loadHistory = useCallback(() => {
    const savedHistory = localStorage.getItem('studymateHistory')

    if (!savedHistory) {
      setHistory([])
      return
    }

    try {
      const parsed = JSON.parse(savedHistory)

      if (Array.isArray(parsed)) {
        setHistory(
          parsed.map((item, originalIndex) => ({
            ...item,
            _historyIndex: originalIndex
          })).reverse()
        )
      } else {
        setHistory([])
      }
    } catch (error) {
      console.error('History loading error:', error)
      setHistory([])
    }
  }, [])

  useEffect(() => {
    if (localStorage.getItem('studymateLoggedIn') !== 'true') {
      navigate('/login', { replace: true })
      return
    }

    loadHistory()

    window.addEventListener('studymateHistoryChanged', loadHistory)

    return () => {
      window.removeEventListener('studymateHistoryChanged', loadHistory)
    }
  }, [navigate, loadHistory])

  // Search history
  const filteredHistory = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    if (!keyword) return history

    return history.filter(item =>
      (item.question || '').toLowerCase().includes(keyword) ||
      (item.note || '').toLowerCase().includes(keyword)
    )
  }, [history, search])

  // Save updated history
  const saveHistory = (updatedHistory) => {
    const originalItems = updatedHistory
      .slice()
      .reverse()
      .map(({ _historyIndex, ...item }) => item)

    localStorage.setItem(
      'studymateHistory',
      JSON.stringify(originalItems)
    )

    loadHistory()

    window.dispatchEvent(
      new Event('studymateHistoryChanged')
    )
  }

  // Delete one question
  const deleteItem = (itemToDelete) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this question?'
    )

    if (!confirmDelete) return

    const updatedHistory = history.filter(
      item => item._historyIndex !== itemToDelete._historyIndex
    )

    saveHistory(updatedHistory)
  }

  // Clear all history
  const clearHistory = () => {
    if (history.length === 0) return

    const confirmClear = window.confirm(
      'Are you sure you want to delete all your question history?'
    )

    if (!confirmClear) return

    localStorage.removeItem('studymateHistory')
    setHistory([])

    window.dispatchEvent(
      new Event('studymateHistoryChanged')
    )
  }

  // Format date
  const formatTime = (time) => {
    if (!time) return 'Recently'

    const date = new Date(time)

    if (Number.isNaN(date.getTime())) {
      return 'Recently'
    }

    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const todayCount = history.filter(item => {
    if (!item.time) return false

    const date = new Date(item.time)
    const today = new Date()

    return (
      !Number.isNaN(date.getTime()) &&
      date.toDateString() === today.toDateString()
    )
  }).length

  return (
    <div className="history-page">
      <DashboardSidebar />

      <main className="history-main">
        <div className="history-container">

          {/* Header */}
          <header className="history-header">
            <div className="history-eyebrow">
              <span className="history-eyebrow-dot"></span>
              YOUR LEARNING ACTIVITY
            </div>

            <div className="history-title-row">
              <div>
                <h1>Conversation History<span>.</span></h1>
                <p>
                  Revisit your questions and continue where your
                  learning journey left off.
                </p>
              </div>

              <Link to="/ask-ai" className="history-new-chat">
                <span>＋</span> New Conversation
              </Link>
            </div>
          </header>

          {/* Statistics */}
          <section className="history-stats">
            <div className="history-stat-card">
              <div className="history-stat-icon blue">✦</div>
              <div>
                <span>Total Questions</span>
                <h2>{history.length}</h2>
              </div>
            </div>

            <div className="history-stat-card">
              <div className="history-stat-icon violet">◷</div>
              <div>
                <span>Today's Questions</span>
                <h2>{todayCount}</h2>
              </div>
            </div>

            <div className="history-stat-card">
              <div className="history-stat-icon cyan">⌕</div>
              <div>
                <span>Search Results</span>
                <h2>{filteredHistory.length}</h2>
              </div>
            </div>
          </section>

          {/* History workspace */}
          <section className="history-workspace">

            <div className="history-workspace-header">
              <div>
                <div className="history-section-label">
                  <span className="history-live-dot"></span>
                  YOUR ARCHIVE
                </div>
                <h2>Recent Conversations</h2>
                <p>Your previous AI study sessions.</p>
              </div>

              <button
                className="history-clear-button"
                onClick={clearHistory}
                disabled={history.length === 0}
              >
                <span>⌫</span> Clear All
              </button>
            </div>

            {/* Search */}
            <div className="history-search">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search your questions or study materials..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {search && (
                <button onClick={() => setSearch('')}>
                  ✕
                </button>
              )}
            </div>

            {/* Conversations */}
            {filteredHistory.length > 0 ? (
              <div className="history-list">
                {filteredHistory.map((item, index) => (
                  <article
                    className="history-item"
                    key={item.id || item._historyIndex}
                  >
                    <div className={`history-item-icon icon-${index % 3}`}>
                      ✦
                    </div>

                    <div className="history-item-content">
                      <h3>
                        {item.question || 'Untitled Question'}
                      </h3>

                      <div className="history-item-meta">
                        <span>
                          <span className="history-meta-icon">▤</span>
                          {item.note || 'Study Materials'}
                        </span>

                        <span>
                          <span className="history-meta-icon">◷</span>
                          {formatTime(item.time)}
                        </span>
                      </div>
                    </div>

                    <div className="history-item-actions">
                      <Link
                        to={`/ask-ai?question=${encodeURIComponent(
                          item.question || ''
                        )}${
                          item.note
                            ? `&note=${encodeURIComponent(item.note)}`
                            : ''
                        }`}
                        className="history-continue"
                      >
                        Continue Chat <span>→</span>
                      </Link>

                      <button
                        className="history-delete"
                        title="Delete conversation"
                        onClick={() => deleteItem(item)}
                      >
                        <span>✕</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="history-empty">
                <div className="history-empty-icon">✦</div>

                <h3>
                  {search ? 'No matching questions' : 'Your history is empty'}
                </h3>

                <p>
                  {search
                    ? 'Try searching with a different keyword.'
                    : 'Your AI conversations will appear here when you start asking questions.'}
                </p>

                {search ? (
                  <button onClick={() => setSearch('')}>
                    Clear Search
                  </button>
                ) : (
                  <Link to="/ask-ai">
                    Start Asking AI <span>→</span>
                  </Link>
                )}
              </div>
            )}

          </section>

          <footer className="history-footer">
            <span>✦ STUDYMATE AI</span>
            <span>Your learning journey, all in one place.</span>
          </footer>

        </div>
      </main>
    </div>
  )
}

export default History
