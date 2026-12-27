
import '../AboutPage.css'
import Navbar from '../components/Navbar'

function About() {
  return (
    <div className="about-page">

      <Navbar />

      {/* HERO SECTION */}
      <section className="about-hero">
        <div className="about-container">

          <span className="about-badge">
            ✦ ABOUT STUDYMATE AI
          </span>

          <h1>
            Making Learning
            <span> Smarter for Everyone.</span>
          </h1>

          <p>
            We believe every student deserves a simpler way to
            understand their study materials. StudyMate AI brings
            your notes and AI assistance together in one learning
            platform.
          </p>

        </div>
      </section>

      {/* PURPOSE SECTION */}
      <section className="about-purpose">
        <div className="about-container">

          <div className="purpose-layout">

            {/* LEFT SIDE */}
            <div className="purpose-heading">

              <span className="section-label">
                ✦ OUR PURPOSE
              </span>

              <h2>
                Learn Better.
                <span> Understand Deeper.</span>
              </h2>

            </div>

            {/* RIGHT SIDE */}
            <div className="purpose-description">

              <p className="purpose-main-text">
                A smarter way to learn, powered by your own
                study materials.
              </p>

              <p>
                StudyMate AI brings your notes and intelligent AI
                assistance together in one place. Upload your
                documents, ask questions, and discover clear
                answers that help you understand what you study.
              </p>

              <div className="purpose-highlight">
                <span className="purpose-highlight-icon">✦</span>

                <span>
                  Your learning. Your materials. Your understanding.
                </span>
              </div>

            </div>

          </div>

          {/* FEATURE CARDS */}
          <div className="about-features">

            <div className="about-feature-card">

              <div className="about-feature-icon">
                📚
              </div>

              <h3>Built Around Your Notes</h3>

              <p>
                Your documents are your learning foundation.
                StudyMate AI keeps your study materials at the
                center of every interaction.
              </p>

            </div>

            <div className="about-feature-card">

              <div className="about-feature-icon">
                🤖
              </div>

              <h3>AI That Helps You Learn</h3>

              <p>
                Get clear explanations, understand difficult
                concepts, and find relevant answers directly
                from your uploaded study materials.
              </p>

            </div>

          </div>

        </div>
      </section>

      {/* FOOTER MESSAGE */}
      <section className="about-bottom">
        <div className="about-container">

          <h2>
            Your Notes. Your Questions.
            <span> Smarter Learning.</span>
          </h2>

          <p>
            Start learning with your own materials and make
            every study session more meaningful.
          </p>

        </div>
      </section>

    </div>
  )
}

export default About
