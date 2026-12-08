import JobMatcher from './components/JobMatcher'
import { useState } from 'react'
import ResumeAnalyzer from './components/ResumeAnalyzer'
import './App.css'
import InterviewPractice from "./components/InterviewPractice";
import CareerGuidance from './components/CareerGuidance'
import SkillGapAnalyzer from './components/SkillGapAnalyzer'
import LearningRoadmap from './components/LearningRoadmap'
import LiveInterview from './components/LiveInterview'
import StudentAnalysis from './components/StudentAnalysis'
import ResumeBuilder from './components/ResumeBuilder'
import CodingPractice from './components/CodingPractice'
function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [resumeScore, setResumeScore] = useState(null)
  const [interviewScore, setInterviewScore] = useState(null)
  const [liveInterviewScore, setLiveInterviewScore] = useState(null)
  const [interviewSessions, setInterviewSessions] = useState(0)
  const [resumeText, setResumeText] = useState('')
  const menuItems = [
    { name: 'Dashboard', icon: '⌂' },
    { name: 'Resume Analyzer', icon: '▤' },
    { name: 'Interview Practice', icon: '◉' },
   { name: 'Live Personal Interview', icon: '🎥' },
   { name: 'Coding Practice', icon: '⌨' },
    { name: 'Career Guidance', icon: '✧' },
    { name: 'Job Matcher', icon: '⌕' },
    { name: 'Skill Gap Analyzer', icon: '▥' },
  { name: 'Learning Roadmap', icon: '⇧' },
   { name: 'Student Analysis', icon: '📊' },
    { name: 'AI Resume Builder', icon: '✦' },
  ]

  return (
    <div className="app">
      
<aside className={`sidebar ${isMobileMenuOpen ? 'mobile-menu-open' : ''}`}>
  <div className="brand">
    <div className="brand-logo-container">
      <img
        src="/aptoryx-logo.png"
        alt="APTORYX AI Logo"
        className="brand-logo"
      />
    </div>
  </div>

  <div className="sidebar-content">
    <p className="menu-label">WORKSPACE</p>

    <nav>
      {menuItems.map((item) => (
        <button
          key={item.name}
          className={`nav-item ${activePage === item.name ? 'active' : ''}`}
          onClick={() => {
            setActivePage(item.name)
            setIsMobileMenuOpen(false)
          }}
        >
          <span>{item.icon}</span>
          {item.name}
        </button>
      ))}
    </nav>

  </div>

  <div className="sidebar-bottom">
    <div className="profile">
      <div className="avatar">RS</div>
      <div>
        <strong>Student Account</strong>
        <small>Free Plan</small>
      </div>
      <span className="profile-more">•••</span>
    </div>
  </div>
</aside>
{isMobileMenuOpen && (
  <div
    className="mobile-menu-overlay"
    onClick={() => setIsMobileMenuOpen(false)}
  />
)}
      <main className="main-content">
        <header className="topbar">
          <button
            className="mobile-menu-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle navigation menu" > ☰
          </button>
          <div className="breadcrumb">Workspace / <strong>{activePage}</strong></div>
          <div className="top-actions">
            <span className="status"><i></i> Career journey starts here</span>
            <button className="notification">♧</button>
            <div className="top-avatar">RS</div>
          </div>
        </header>

        <div className="content">
          <section className="welcome">
            <div>
              <p className="eyebrow">YOUR PERSONAL CAREER WORKSPACE</p>
              <h1>{activePage === 'Dashboard' ? 'Welcome to APTORYX AI 👋' : activePage}</h1>
              <p className="welcome-text">
                {activePage === 'Dashboard'
                  ? 'Build your skills, improve your resume, and move closer to your dream career.'
                  : `Explore ${activePage} and take the next step in your career journey.`}
              </p>
            </div>
            <div className="date-chip">✦ &nbsp; YOUR FUTURE STARTS TODAY</div>
          </section>

          {activePage === 'Resume Analyzer' ? (
            <ResumeAnalyzer
              onScoreUpdate={setResumeScore}
              onResumeTextUpdate={setResumeText}
            />
          ) : activePage === 'Interview Practice' ? (
            <InterviewPractice
              onScoreUpdate={setInterviewScore}
              onSessionsUpdate={setInterviewSessions}
              resumeText={resumeText}
            />
          ) : activePage === 'Live Personal Interview' ? (
            <LiveInterview onScoreUpdate={setLiveInterviewScore} />
          ) : activePage === 'Career Guidance' ? (
            <CareerGuidance />
          ) : activePage === 'Job Matcher' ? (
            <JobMatcher />
          ) : activePage === 'Skill Gap Analyzer' ? (
            <SkillGapAnalyzer />
          ) : activePage === 'Learning Roadmap' ? (
            <LearningRoadmap />
          ) : activePage === 'Student Analysis' ? (
            <StudentAnalysis
              resumeScore={resumeScore}
              interviewScore={interviewScore}
              liveInterviewScore={liveInterviewScore}
              interviewSessions={interviewSessions}
              resumeText={resumeText}
            />
          ) : activePage === 'AI Resume Builder' ? (
          <ResumeBuilder />
        ) : activePage === 'Coding Practice' ? (
          <CodingPractice />
        ) : activePage === 'Dashboard' ? (
               <>
              <section className="hero-card">
                <div className="hero-copy">
                  <span className="hero-tag">✦ AI-POWERED CAREER DEVELOPMENT</span>
                  <h2>Turn your ambitions<br />into <span>achievements.</span></h2>
                  <p>
                    Discover your strengths, prepare for interviews, and create
                    a career path that matches your goals.
                  </p>
                  <button onClick={() => setActivePage('Career Guidance')}>
                    Explore Career Guidance <span>→</span>
                  </button>
                </div>
                <div className="hero-art">
                  <div className="orbit orbit-one"></div>
                  <div className="orbit orbit-two"></div>
                  <div className="hero-star">✦</div>
                  <div className="hero-center">AI</div>
                  <div className="floating-card card-one">✧ &nbsp; Your Potential</div>
                  <div className="floating-card card-two">↗ &nbsp; Career Growth</div>
                </div>
              </section>

              <div className="section-heading">
                <div>
                  <h2>Your Career Overview</h2>
                  <p>Start building your professional profile.</p>
                </div>
              </div>

              <section className="stats-grid">
                <div className="stat-card premium-stat">
  <div className="stat-icon purple">▤</div>
  <p>Resume Analysis</p>

  <h3>
    {resumeScore !== null ? `${resumeScore}/100` : 'Not started'}
  </h3>

  <div className="progress-track">
    <div
      className="progress-fill purple-fill"
      style={{ width: `${resumeScore ?? 0}%` }}
    />
  </div>

  <small>
    {resumeScore !== null
      ? 'AI Resume Performance Score'
      : 'Upload your resume to begin'}
  </small>
</div>
<div className="stat-card premium-stat">
  <div className="stat-icon blue">◉</div>
  <p>Interview Performance</p>

  <h3>
    {interviewScore !== null
      ? `${interviewScore}/100`
      : 'Not started'}
  </h3>

  <div className="progress-track">
    <div
      className="progress-fill purple-fill"
      style={{ width: `${interviewScore ?? 0}%` }}
    />
  </div>

  <small>
    {interviewScore !== null
      ? 'AI Interview Performance Score'
      : 'Complete a mock interview to begin'}
  </small>
</div>
                <div className="stat-card">
                  <div className="stat-icon blue">◉</div>
                  <p>Interview Practice</p>
                  <h3>{interviewSessions} Sessions</h3>
                  <small>Practice makes progress</small>
                </div>
                <div className="stat-card">
                  <div className="stat-icon orange">✧</div>
                  <p>Skills Identified</p>
                  <h3>Not assessed</h3>
                  <small>Discover your strengths</small>
                </div>
                <div className="stat-card">
                  <div className="stat-icon green">↗</div>
                  <p>Career Progress</p>
                  <h3>Getting started</h3>
                  <small>Your journey begins today</small>
                </div>
              </section>

              <div className="bottom-grid">
                <section className="panel quick-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Quick Actions</h2>
                      <p>What would you like to do today?</p>
                    </div>
                  </div>
                  <div className="quick-actions">
                    {menuItems.slice(1).map((item) => (
                      <button
                        className="quick-action"
                        key={item.name}
                        onClick={() => setActivePage(item.name)}
                      >
                        <span>{item.icon}</span>
                        <strong>{item.name}</strong>
                        <b>→</b>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="panel roadmap-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Getting Started</h2>
                      <p>Your first steps with APTORYX AI</p>
                    </div>
                    <span className="sparkle">✦</span>
                  </div>
                  <div className="roadmap-step">
                    <span className="step-number">01</span>
                    <div><strong>Upload your resume</strong><small>Start with your professional profile</small></div>
                  </div>
                  <div className="roadmap-step">
                    <span className="step-number">02</span>
                    <div><strong>Discover your skills</strong><small>Identify your strengths and gaps</small></div>
                  </div>
                  <div className="roadmap-step">
                    <span className="step-number">03</span>
                    <div><strong>Prepare for interviews</strong><small>Build confidence and practice</small></div>
                  </div>
                </section>
              </div>
            </>
          ) : (
            <section className="panel feature-placeholder">
              <div className="placeholder-icon">✦</div>
              <h2>{activePage}</h2>
              <p>This feature section is ready for development.</p>
              <button onClick={() => setActivePage('Dashboard')}>← Back to Dashboard</button>
            </section>
          )}

          <footer>© 2026 APTORYX AI. Built for your future. <span>Learn • Grow • Achieve</span></footer>
        </div>
      </main>
    </div>
  )
}

export default App
