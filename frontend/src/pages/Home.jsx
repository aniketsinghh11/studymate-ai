
import '../Home.css'
import { Link } from 'react-router-dom'

import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function Home() {
  return (
    <>
      <Navbar />

      <main className="sm-home">
        <section className="sm-hero">
          <div className="sm-hero-container">

            {/* LEFT SIDE */}
            <div className="sm-hero-content">

              <h1>
                Study smarter.
                <br />
                <span>Not harder.</span>
              </h1>

              <p>
                Upload your notes, ask anything, and understand
                your study materials better with your personal
                AI learning assistant.
              </p>

              {/* HERO BUTTONS */}
              <div className="sm-hero-buttons">

                <Link to="/register" className="sm-primary-btn">
                  Start Learning Free →
                </Link>

                <Link to="/features" className="sm-secondary-btn">
                  Explore Features
                </Link>

              </div>

              {/* FLOATING STUDY ILLUSTRATIONS */}
              <div className="sm-illustration">

                <span className="sm-icon brain">🧠</span>
                <span className="sm-icon cap">🎓</span>
                <span className="sm-icon notes">📄</span>
                <span className="sm-icon book-icon">📚</span>
                <span className="sm-icon sparkle">✦</span>

                <div className="sm-open-book">
                  📖
                </div>

              </div>

            </div>

            {/* RIGHT SIDE CARD */}
            <div className="sm-hero-side">

              <div className="sm-side-heading">
                <span>MADE FOR YOUR STUDIES</span>

                <h2>
                  Your notes.
                  <br />
                  Your questions.
                  <br />
                  Your understanding.
                </h2>
              </div>

              <div className="sm-side-item">
                <span className="sm-side-number">01</span>
                <div>
                  <h3>Bring your own material</h3>
                  <p>
                    Upload PDFs and use your own study notes.
                  </p>
                </div>
              </div>

              <div className="sm-side-item">
                <span className="sm-side-number">02</span>
                <div>
                  <h3>Ask without hesitation</h3>
                  <p>
                    Ask questions whenever a topic feels confusing.
                  </p>
                </div>
              </div>

              <div className="sm-side-item">
                <span className="sm-side-number">03</span>
                <div>
                  <h3>Understand it your way</h3>
                  <p>
                    Get explanations based on your uploaded materials.
                  </p>
                </div>
              </div>

            </div>

          </div>
        </section>
      </main>

      {/* FOOTER */}
      <Footer />
    </>
  )
}

export default Home
