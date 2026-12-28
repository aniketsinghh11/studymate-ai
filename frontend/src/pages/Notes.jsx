
import { useState } from 'react'
import { uploadPDF, deletePDF } from '../api'
import DashboardSidebar from '../components/DashboardSidebar'
import '../Notes.css'

function Notes() {
  const userEmail = localStorage.getItem('studymateEmail') || 'guest'
  const fileStorageKey = `studymateFiles_${userEmail}`

  const [uploadedFiles, setUploadedFiles] = useState(() => {
    const savedFiles = localStorage.getItem(fileStorageKey)

    try {
      return savedFiles ? JSON.parse(savedFiles) : []
    } catch {
      localStorage.removeItem(fileStorageKey)
      return []
    }
  })

  const [searchTerm, setSearchTerm] = useState('')
  const [isUploading, setIsUploading] = useState(false)

 const [notes, setNotes] = useState([])

  // UPLOAD PDF
  const handleFileChange = async (event) => {
    const file = event.target.files[0]

    if (!file) return

    if (
      file.type !== 'application/pdf' &&
      !file.name.toLowerCase().endsWith('.pdf')
    ) {
      alert('Please select a PDF file only.')
      event.target.value = ''
      return
    }

    setIsUploading(true)

    try {
      const result = await uploadPDF(file)

      const fileData = {
        id: Date.now(),
        name: file.name,
        size: file.size,
        type: 'application/pdf',
        uploadedAt: new Date().toISOString(),
        documentId: result.documentId,
        chunkCount: result.chunkCount,
        storedName: result.fileName
      }

      const updatedFiles = [...uploadedFiles, fileData]

      setUploadedFiles(updatedFiles)
      localStorage.setItem(fileStorageKey, JSON.stringify(updatedFiles))

      window.dispatchEvent(new Event('studymateFilesChanged'))

      alert('PDF uploaded successfully!')
    } catch (error) {
      alert(error.message || 'Upload failed')
    } finally {
      setIsUploading(false)
      event.target.value = ''
    }
  }

  // DELETE DEFAULT NOTE
const deleteNote = (id) => {
  setNotes(previousNotes =>
    previousNotes.filter(note => note.id !== id)
  )
}
  // DELETE UPLOADED PDF
  const deleteUploadedFile = async (id) => {
    const file = uploadedFiles.find(item => item.id === id)

    if (!file) return

    if (!file.documentId) {
      alert('Document ID missing. This file cannot be deleted from the server.')
      return
    }

    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${file.name}?`
    )

    if (!confirmDelete) return

    try {
      await deletePDF(file.documentId)

      const updatedFiles = uploadedFiles.filter(item => item.id !== id)

      setUploadedFiles(updatedFiles)
      localStorage.setItem(fileStorageKey, JSON.stringify(updatedFiles))

      window.dispatchEvent(new Event('studymateFilesChanged'))

      alert('PDF deleted successfully!')
    } catch (error) {
      alert(error.message || 'Failed to delete PDF')
    }
  }

  // SEARCH
  const filteredNotes = notes.filter(note =>
    note.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    note.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredUploadedFiles = uploadedFiles.filter(file =>
    file.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalStudyMaterials = notes.length + uploadedFiles.length

  // QUESTION HISTORY
  let totalQuestions = 0

  const savedHistory = localStorage.getItem('studymateHistory')

  if (savedHistory) {
    try {
      const history = JSON.parse(savedHistory)

      if (Array.isArray(history)) {
        totalQuestions = history.length
      }
    } catch {
      totalQuestions = 0
    }
  }

  const formatFileSize = (size) => {
    if (!size) return 'PDF document'
    return `${(size / 1024 / 1024).toFixed(2)} MB`
  }

  return (
    <div className="notes-page-layout">

      <DashboardSidebar />

      <main className="notes-page">
        <div className="notes-container">

          {/* HEADER */}
          <header className="workspace-header">
            <div>
              <span className="notes-label">YOUR PERSONAL LIBRARY</span>
              <h1>My Notes<span>.</span></h1>
              <p>
                Everything you need to learn, organized in one place.
              </p>
            </div>

            <div className="workspace-status">
              <span className="status-dot"></span>
              AI System Ready
            </div>
          </header>

          {/* STATS */}
          <section className="workspace-stats">

            <div className="workspace-stat">
              <div className="stat-symbol">▤</div>
              <div>
                <span>DOCUMENTS</span>
                <strong>{totalStudyMaterials}</strong>
                <small>Your study library</small>
              </div>
            </div>

            <div className="workspace-stat">
              <div className="stat-symbol gold-symbol">✦</div>
              <div>
                <span>AI STATUS</span>
                <strong className="stat-ready">Ready</strong>
                <small>Assistant operational</small>
              </div>
            </div>

            <div className="workspace-stat">
              <div className="stat-symbol">◉</div>
              <div>
                <span>QUESTIONS ASKED</span>
                <strong>{totalQuestions}</strong>
                <small>Your learning activity</small>
              </div>
            </div>

          </section>

          {/* LIBRARY TOOLBAR */}
          <section className="library-section">

            <div className="library-heading">
              <div>
                <span className="notes-label">YOUR COLLECTION</span>
                <h2>Recent Documents</h2>
              </div>

              <span className="library-total">
                {totalStudyMaterials} DOCUMENTS
              </span>
            </div>

            <div className="workspace-toolbar">

              <div className="workspace-search">
                <span>⌕</span>
                <input
                  type="text"
                  placeholder="Search your documents..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />

                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    aria-label="Clear search"
                  >
                    ×
                  </button>
                )}
              </div>

              <label className={`workspace-upload-button ${isUploading ? 'uploading' : ''}`}>
                <span>{isUploading ? '◌' : '+'}</span>
                {isUploading ? 'Uploading...' : 'Add Documents'}

                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                  disabled={isUploading}
                  hidden
                />
              </label>

            </div>

            {/* DOCUMENT LIST */}
            <div className="document-list">

              {filteredNotes.map(note => (
                <article className="document-row" key={note.id}>

                  <div className="document-file-icon">
                    {note.icon}
                  </div>

                  <div className="document-details">
                    <h3>{note.name}</h3>
                    <p>{note.description}</p>
                  </div>

                  <div className="document-meta">
                    <span className="document-type">PDF</span>
                    <span>{note.pages}</span>
                    <small>{note.updated}</small>
                  </div>

                  <div className="document-actions">
                    <a
                      href={`/ask-ai?note=${encodeURIComponent(note.name)}`}
                      className="document-ask-button"
                    >
                      ✦ Ask AI <span>→</span>
                    </a>

                    <button
                      type="button"
                      className="document-delete-button"
                      onClick={() => deleteNote(note.id)}
                      title="Delete note"
                      aria-label={`Delete ${note.name}`}
                    >
                      ×
                    </button>
                  </div>

                </article>
              ))}

              {filteredUploadedFiles.map(file => (
                <article className="document-row" key={file.id}>

                  <div className="document-file-icon uploaded-icon">
                    📄
                  </div>

                  <div className="document-details">
                    <h3>{file.name}</h3>
                    <p>Uploaded study material</p>
                  </div>

                  <div className="document-meta">
                    <span className="document-type">PDF</span>
                    <span>{formatFileSize(file.size)}</span>
                    <small>
                      {file.uploadedAt
                        ? new Date(file.uploadedAt).toLocaleDateString()
                        : 'Recently'}
                    </small>
                  </div>

                  <div className="document-actions">
                    <a
                      href={`/ask-ai?note=${encodeURIComponent(file.name)}&doc=${encodeURIComponent(file.storedName || '')}`}
                      className="document-ask-button"
                    >
                      ✦ Ask AI <span>→</span>
                    </a>

                    <button
                      type="button"
                      className="document-delete-button"
                      onClick={() => deleteUploadedFile(file.id)}
                      title="Delete PDF"
                      aria-label={`Delete ${file.name}`}
                    >
                      ×
                    </button>
                  </div>

                </article>
              ))}

              {filteredNotes.length === 0 &&
                filteredUploadedFiles.length === 0 && (
                  <div className="workspace-empty">
                    <span>⌕</span>
                    <h3>No documents found</h3>
                    <p>
                      Try another search term or upload a new PDF.
                    </p>
                  </div>
                )}

            </div>

            {/* UPLOAD AREA */}
            <div className="workspace-drop-area">
              <div className="drop-icon">↑</div>

              <div className="drop-content">
                <h3>Add documents to your library</h3>
                <p>
                  Upload your PDF study materials and let StudyMate AI
                  understand your notes.
                </p>
              </div>

              <label className={`drop-upload-button ${isUploading ? 'uploading' : ''}`}>
                {isUploading ? 'Uploading...' : 'Upload PDF'}
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                  disabled={isUploading}
                  hidden
                />
              </label>
            </div>

          </section>

          <footer className="workspace-footer">
            <span>✦ StudyMate AI</span>
            <span>Study smarter. Not harder.</span>
          </footer>

        </div>
      </main>
    </div>
  )
}

export default Notes
