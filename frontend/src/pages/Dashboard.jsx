
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { uploadPDF, deletePDF } from '../api'
import DashboardSidebar from '../components/DashboardSidebar'
import '../Dashboard.css'

function Dashboard() {
  const navigate = useNavigate()

  const [isChecking, setIsChecking] = useState(true)
  const [userName, setUserName] = useState('Student')
  const [uploadedFiles, setUploadedFiles] = useState([])
  const [totalNotes, setTotalNotes] = useState(0)
  const [totalQuestions, setTotalQuestions] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [deletingFileId, setDeletingFileId] = useState(null)

  // LOAD DASHBOARD DATA
  useEffect(() => {
    const loadDashboardData = () => {
      const isLoggedIn = localStorage.getItem('studymateLoggedIn')

      if (isLoggedIn !== 'true') {
        navigate('/login', { replace: true })
        return
      }

      const savedName = localStorage.getItem('studymateName')
      setUserName(savedName || 'Student')

      const userEmail = localStorage.getItem('studymateEmail') || 'guest'
      const fileStorageKey = `studymateFiles_${userEmail}`

      let currentFiles = []

      try {
        const savedFiles = localStorage.getItem(fileStorageKey)
        const files = savedFiles ? JSON.parse(savedFiles) : []

        if (Array.isArray(files)) {
          currentFiles = files
        }
      } catch (error) {
        console.log('Could not load uploaded files:', error)
      }

      setUploadedFiles(currentFiles)
      setTotalNotes(currentFiles.length)

      let currentHistory = []

      try {
        const savedHistory = localStorage.getItem('studymateHistory')
        const history = savedHistory ? JSON.parse(savedHistory) : []

        if (Array.isArray(history)) {
          currentHistory = history
        }
      } catch (error) {
        console.log('Could not load question history:', error)
      }

      setTotalQuestions(currentHistory.length)
      setIsChecking(false)
    }

    loadDashboardData()

    window.addEventListener('studymateFilesChanged', loadDashboardData)
    window.addEventListener('studymateHistoryChanged', loadDashboardData)

    return () => {
      window.removeEventListener('studymateFilesChanged', loadDashboardData)
      window.removeEventListener('studymateHistoryChanged', loadDashboardData)
    }
  }, [navigate])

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

      const userEmail = localStorage.getItem('studymateEmail') || 'guest'
      const fileStorageKey = `studymateFiles_${userEmail}`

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

      localStorage.setItem(
        fileStorageKey,
        JSON.stringify(updatedFiles)
      )

      setTotalNotes(updatedFiles.length)

      window.dispatchEvent(
        new Event('studymateFilesChanged')
      )

      alert('PDF uploaded successfully!')

    } catch (error) {
      alert(error.message || 'PDF upload failed. Please try again.')
    } finally {
      setIsUploading(false)
      event.target.value = ''
    }
  }

  // DELETE UPLOADED PDF
  const handleDeleteFile = async (file) => {
    if (deletingFileId !== null) return

    if (!file.documentId) {
      alert('Document ID missing. This PDF cannot be deleted from the server.')
      return
    }

    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${file.name}?`
    )

    if (!confirmDelete) return

    setDeletingFileId(file.id)

    try {
      await deletePDF(file.documentId)

      const userEmail = localStorage.getItem('studymateEmail') || 'guest'
      const fileStorageKey = `studymateFiles_${userEmail}`

      const updatedFiles = uploadedFiles.filter(
        item => item.id !== file.id
      )

      setUploadedFiles(updatedFiles)
      setTotalNotes(updatedFiles.length)

      localStorage.setItem(
        fileStorageKey,
        JSON.stringify(updatedFiles)
      )

      window.dispatchEvent(
        new Event('studymateFilesChanged')
      )

      alert('PDF deleted successfully!')

    } catch (error) {
      alert(error.message || 'Failed to delete PDF')
    } finally {
      setDeletingFileId(null)
    }
  }

  if (isChecking) {
    return null
  }

  const userInitial = userName.charAt(0).toUpperCase()

  return (
    <div className="dashboard-page">

      <DashboardSidebar />

      <main className="dashboard-main">
        <div className="dashboard-container">

          {/* WELCOME */}
          <div className="dashboard-welcome">
            <div>
              <span className="dashboard-greeting">
                Good Evening 👋
              </span>

              <h1>Welcome back, {userName}</h1>

              <p>
                Ready to continue your learning journey?
              </p>
            </div>

            <div className="dashboard-profile">
              <div className="profile-avatar">
                {userInitial}
              </div>

              <div>
                <strong>{userName}</strong>
                <small>Student</small>
              </div>
            </div>
          </div>

          {/* STATISTICS */}
          <div className="dashboard-stats">

            <div className="dashboard-stat-card">
              <div className="dashboard-stat-icon purple">📚</div>
              <div>
                <span>Total Notes</span>
                <strong>{totalNotes}</strong>
              </div>
            </div>

            <div className="dashboard-stat-card">
              <div className="dashboard-stat-icon blue">💬</div>
              <div>
                <span>Questions Asked</span>
                <strong>{totalQuestions}</strong>
              </div>
            </div>

          </div>

          {/* UPLOAD NOTES SECTION */}
          <section className="dashboard-upload-section">

            <div className="dashboard-upload-heading">
              <span>YOUR STUDY LIBRARY</span>

              <h2>Upload Your Study Notes</h2>

              <p>
                Upload your PDF study materials and let StudyMate AI
                help you understand your subjects.
              </p>
            </div>

            <label className="dashboard-upload-box">

              <div className="dashboard-upload-icon">
                <span>☁</span>
              </div>

              <h3>
                {isUploading
                  ? 'Uploading your PDF...'
                  : 'Drop your study materials here'}
              </h3>

              <p>
                Or click below to browse files from your computer.
              </p>

              <span className="dashboard-upload-button">
                {isUploading ? 'Please wait...' : '+ Choose PDF'}
              </span>

              <small>Supported format: PDF only</small>

              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                disabled={isUploading}
                hidden
              />

            </label>

            {/* UPLOADED FILES */}
            {uploadedFiles.length > 0 && (
              <div className="dashboard-uploaded-list">

                <div className="dashboard-uploaded-header">
                  <h3>Uploaded Materials</h3>
                  <span>{uploadedFiles.length} files</span>
                </div>

                {uploadedFiles.map((file) => (
                  <div
                    className="dashboard-uploaded-file"
                    key={file.id}
                  >

                    <div className="dashboard-file-icon">
                      📄
                    </div>

                    <div className="dashboard-file-info">
                      <strong>{file.name}</strong>
                      <small>
                        PDF • Uploaded successfully
                      </small>
                    </div>

                    <a
                      href={`/ask-ai?note=${encodeURIComponent(file.name)}&doc=${encodeURIComponent(file.storedName || '')}`}
                      className="dashboard-file-link"
                    >
                      Ask AI →
                    </a>

                    <button
                      type="button"
                      className="dashboard-delete-btn"
                      onClick={() => handleDeleteFile(file)}
                      disabled={deletingFileId !== null}
                    >
                      {deletingFileId === file.id
                        ? 'Deleting...'
                        : '🗑 Delete'}
                    </button>

                  </div>
                ))}

              </div>
            )}

          </section>

        </div>
      </main>
    </div>
  )
}

export default Dashboard
