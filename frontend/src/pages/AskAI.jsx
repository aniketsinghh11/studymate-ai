
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { askAI, uploadPDF } from '../api'
import DashboardSidebar from '../components/DashboardSidebar'
import '../AskAI.css'

function AskAI() {
  const [searchParams] = useSearchParams()

  const selectedNote = searchParams.get('note')
  const selectedDocument = searchParams.get('doc')
  const dashboardQuestion = searchParams.get('question')

  const [question, setQuestion] = useState(dashboardQuestion || '')
  const [isThinking, setIsThinking] = useState(false)
  const [pdfFile, setPdfFile] = useState(null)
  const [uploadedPDF, setUploadedPDF] = useState(null)

  const messagesEndRef = useRef(null)
  const fileInputRef = useRef(null)

  const welcomeMessage = {
    type: 'ai',
    text: selectedNote
      ? `Hello! 👋 I'm ready to help you understand "${selectedNote}". Ask me anything about this study material.`
      : "Hello! 👋 I'm your AI study assistant. Ask me anything about your study materials."
  }

  const [messages, setMessages] = useState([welcomeMessage])

  const isWelcomeScreen = messages.length === 1

  // AUTO SCROLL
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end'
    })
  }, [messages, isThinking])

  // SEND MESSAGE WITH PDF
  const handleSend = async () => {
    if ((!question.trim() && !pdfFile) || isThinking) return

    if (!question.trim()) {
      alert('Please enter a question about your PDF.')
      return
    }

    const userQuestion = question.trim()
    const fileToUpload = pdfFile

    const attachment = fileToUpload
      ? {
          name: fileToUpload.name,
          size: fileToUpload.size
        }
      : null

    // SAVE HISTORY
    let history = []

    try {
      const parsed = JSON.parse(
        localStorage.getItem('studymateHistory') || '[]'
      )

      if (Array.isArray(parsed)) history = parsed
    } catch {
      history = []
    }

    const historyItem = {
      id: Date.now(),
      question: userQuestion,
      note: selectedNote || 'Study Materials',
      attachmentName: attachment?.name || uploadedPDF?.originalName || null,
      time: new Date().toISOString()
    }

    localStorage.setItem(
      'studymateHistory',
      JSON.stringify([...history, historyItem])
    )

    window.dispatchEvent(
      new Event('studymateHistoryChanged')
    )

    // SHOW USER MESSAGE AND PDF IN CHAT
    setMessages(previous => [
      ...previous,
      {
        type: 'user',
        text: userQuestion,
        attachment
      }
    ])

    setQuestion('')
    setPdfFile(null)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }

    setIsThinking(true)

    try {
      let documentForAI = uploadedPDF?.fileName || selectedDocument

      // UPLOAD NEW PDF
      if (fileToUpload) {
        const uploadResult = await uploadPDF(fileToUpload)

        if (!uploadResult?.fileName) {
          throw new Error('PDF upload failed. Please try again.')
        }

        setUploadedPDF(uploadResult)
        documentForAI = uploadResult.fileName
      }

      // ASK AI USING PDF REFERENCE
      const result = await askAI(
        userQuestion,
        documentForAI
      )

      setMessages(previous => [
        ...previous,
        {
          type: 'ai',
          text: result.answer || 'I could not generate an answer.'
        }
      ])

    } catch (error) {
      console.error('Ask AI error:', error)

      setMessages(previous => [
        ...previous,
        {
          type: 'ai',
          text: error.message || 'Sorry, I could not process your request.'
        }
      ])
    } finally {
      setIsThinking(false)
    }
  }

  // CLEAR CHAT
  const handleClearChat = () => {
    if (isThinking) return

    const confirmClear = window.confirm(
      'Are you sure you want to clear this conversation?'
    )

    if (confirmClear) {
      setMessages([welcomeMessage])
      setQuestion('')
      setPdfFile(null)
      setUploadedPDF(null)

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  // SUGGESTIONS
  const selectSuggestion = (text) => {
    if (isThinking) return
    setQuestion(text)
  }

  // SELECT PDF
  const handlePDFChange = (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    if (
      file.type !== 'application/pdf' &&
      !file.name.toLowerCase().endsWith('.pdf')
    ) {
      alert('Please select a PDF file only.')
      event.target.value = ''
      return
    }

    setPdfFile(file)
  }

  // REMOVE SELECTED PDF
  const removePDF = () => {
    setPdfFile(null)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="ask-ai-page">

      <DashboardSidebar />

      <main className="ask-ai-main">

        <div className="ask-ai-container">

          {/* TOP NAVIGATION */}

          <header className="ai-top-header">

            <div className="ai-heading">

              <span className="ai-eyebrow">
                INTELLIGENT LEARNING SYSTEM
              </span>

              <h1>
                AI <span>Command Centre</span>
              </h1>

              <p>
                Your knowledge. Your questions. Your AI assistant.
              </p>

            </div>

            <div className="ai-header-status">
              <span className="ai-live-dot"></span>
              SYSTEM ONLINE
            </div>

          </header>

          {/* MAIN AI PANEL */}

          <section className="ai-command-panel">

            {/* PANEL HEADER */}

            <div className="ai-panel-header">

              <div className="ai-panel-brand">

                <div className="ai-mini-orb">
                  ✦
                </div>

                <div>
                  <h3>StudyMate AI</h3>
                  <span>
                    Personal Learning Intelligence
                  </span>
                </div>

              </div>

              <div className="ai-panel-controls">

                <span className="ai-model-label">
                  <i></i> AI ASSISTANT
                </span>

                <button
                  className="ai-clear-button"
                  onClick={handleClearChat}
                  disabled={isThinking}
                >
                  <span>⌫</span> Clear Chat
                </button>

              </div>

            </div>

            {/* SELECTED DOCUMENT */}

            {selectedNote && (
              <div className="ai-context-bar">

                <span className="context-icon">▤</span>

                <div>
                  <small>ACTIVE KNOWLEDGE SOURCE</small>
                  <strong>{selectedNote}</strong>
                </div>

                <span className="context-status">
                  CONNECTED
                </span>

              </div>
            )}

            {/* WELCOME SCREEN */}

            {isWelcomeScreen && (

              <div className="ai-welcome-screen">

                <div className="ai-orb-stage">

                  <div className="orb-ring orb-ring-one"></div>
                  <div className="orb-ring orb-ring-two"></div>
                  <div className="orb-ring orb-ring-three"></div>

                  <div className="ai-core">
                    <span>✦</span>
                  </div>

                </div>

                <span className="welcome-overline">
                  YOUR PERSONAL AI ASSISTANT
                </span>

                <h2>
                  Think deeper.
                  <br />
                  <span>Learn smarter.</span>
                </h2>

                <p>
                  {selectedNote
                    ? `I'm ready to explore ${selectedNote} with you. What would you like to understand?`
                    : 'Ask questions, explore concepts and understand your study materials in a smarter way.'}
                </p>

                <div className="welcome-suggestions">

                  <button
                    onClick={() => selectSuggestion(
                      'Explain this topic in simple words'
                    )}
                    disabled={isThinking}
                  >
                    <span>✦</span>
                    <div>
                      <strong>Explain a topic</strong>
                      <small>Understand concepts simply</small>
                    </div>
                    <b>↗</b>
                  </button>

                  <button
                    onClick={() => selectSuggestion(
                      'Give me the important points'
                    )}
                    disabled={isThinking}
                  >
                    <span>◈</span>
                    <div>
                      <strong>Important points</strong>
                      <small>Find key learning points</small>
                    </div>
                    <b>↗</b>
                  </button>

                  <button
                    onClick={() => selectSuggestion(
                      'Give me an example'
                    )}
                    disabled={isThinking}
                  >
                    <span>⌘</span>
                    <div>
                      <strong>Learn with examples</strong>
                      <small>Make difficult topics easier</small>
                    </div>
                    <b>↗</b>
                  </button>

                </div>

              </div>

            )}

            {/* CONVERSATION */}

            {!isWelcomeScreen && (

              <div className="ai-conversation">

                <div className="conversation-date">
                  <span></span>
                  CONVERSATION
                  <span></span>
                </div>

                {messages.slice(1).map((message, index) => (

                  message.type === 'ai' ? (

                    <div className="conversation-ai-message" key={index}>

                      <div className="conversation-avatar">✦</div>

                      <div className="conversation-message-body">

                        <div className="conversation-author">
                          StudyMate AI
                          <span>AI RESPONSE</span>
                        </div>

                        <div className="conversation-ai-bubble">
                          {message.text}
                        </div>

                      </div>

                    </div>

                  ) : (

                    <div className="conversation-user-message" key={index}>

                      <div className="conversation-user-bubble">

                        {message.attachment && (
                          <div className="conversation-user-attachment">

                            <div className="attachment-pdf-icon">
                              PDF
                            </div>

                            <div className="attachment-details">
                              <strong>{message.attachment.name}</strong>

                              <small>
                                {(message.attachment.size / 1024 / 1024).toFixed(2)} MB
                                · PDF Document
                              </small>
                            </div>

                            <span className="attachment-check">
                              ✓
                            </span>

                          </div>
                        )}

                        <p>{message.text}</p>

                      </div>

                      <div className="conversation-user-avatar">
                        You
                      </div>

                    </div>

                  )

                ))}

                {isThinking && (
                  <div className="conversation-ai-message">

                    <div className="conversation-avatar">✦</div>

                    <div className="conversation-message-body">

                      <div className="conversation-author">
                        StudyMate AI
                        <span>PROCESSING</span>
                      </div>

                      <div className="conversation-ai-bubble ai-thinking">

                        Analysing your question

                        <div className="ai-loading-dots">
                          <i></i>
                          <i></i>
                          <i></i>
                        </div>

                      </div>

                    </div>

                  </div>
                )}

                <div ref={messagesEndRef}></div>

              </div>

            )}

            {/* CHAT COMPOSER */}

            <div className="ai-composer-section">

              {/* SELECTED PDF PREVIEW */}

              {pdfFile && (
                <div className="ai-attached-file">

                  <span>📄</span>

                  <div>
                    <strong>{pdfFile.name}</strong>
                    <small>
                      {(pdfFile.size / 1024 / 1024).toFixed(2)} MB
                      · PDF Document
                    </small>
                  </div>

                  <button
                    type="button"
                    onClick={removePDF}
                  >
                    ×
                  </button>

                </div>
              )}

              <div className="ai-composer">

                <button
                  type="button"
                  className="ai-attachment-button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Select PDF"
                  disabled={isThinking}
                >
                  +
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  hidden
                  onChange={handlePDFChange}
                />

                <input
                  type="text"
                  className="ai-question-input"
                  placeholder={
                    selectedNote
                      ? `Ask anything about ${selectedNote}...`
                      : 'Message StudyMate AI...'
                  }
                  value={question}
                  onChange={event => setQuestion(event.target.value)}
                  onKeyDown={event => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault()
                      handleSend()
                    }
                  }}
                  disabled={isThinking}
                />

                <button
                  className="ai-send-button"
                  onClick={handleSend}
                  disabled={isThinking || !question.trim()}
                >
                  {isThinking ? '...' : '↑'}
                </button>

              </div>

              <div className="ai-composer-caption">

                <span>
                  <i></i> AI CONNECTION ACTIVE
                </span>

                <span>
                  Press Enter to send
                </span>

              </div>

            </div>

          </section>

          {/* FOOTER */}

          <footer className="ai-page-footer">
            <span>✦ STUDYMATE AI</span>
            <span>POWERED BY INTELLIGENT LEARNING</span>
          </footer>

        </div>

      </main>

    </div>
  )
}

export default AskAI
