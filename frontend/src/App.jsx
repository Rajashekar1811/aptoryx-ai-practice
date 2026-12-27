import JobMatcher from './components/JobMatcher'
import { useState, useEffect } from 'react'
import ResumeAnalyzer from './components/ResumeAnalyzer'
import './App.css'
import './phone mode.css'
import InterviewPractice from "./components/InterviewPractice";
import CareerGuidance from './components/CareerGuidance'
import SkillGapAnalyzer from './components/SkillGapAnalyzer'
import LearningRoadmap from './components/LearningRoadmap'
import LiveInterview from './components/LiveInterview'
import StudentAnalysis from './components/StudentAnalysis'
import ResumeBuilder from './components/ResumeBuilder'
import CodingPractice from './components/CodingPractice'
import Auth from './components/Auth'
import Profile from './components/Profile'
import AITutor from './components/AITutor'
import {
  LayoutDashboard, FileText, MessageCircle, GraduationCap, Video,
  Code2, Compass, Briefcase, BarChart3, Route,
  ChartColumn, FileEdit, Menu, Bell, Sparkles,
  ArrowRight, Star, TrendingUp, Target, Award, ArrowLeft
} from 'lucide-react'

function App() {
  const [activePage, setActivePage] = useState('Dashboard')

  const [student, setStudent] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('aptoryx_student')) || null
    } catch {
      return null
    }
  })

  const [tutorLanguage, setTutorLanguage] = useState(
    () => localStorage.getItem('aptoryx_tutor_language') || 'te-IN'
  )
  const [tutorVoice, setTutorVoice] = useState(
    () => localStorage.getItem('aptoryx_tutor_voice') || 'te-IN-MohanNeural'
  )

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [resumeScore, setResumeScore] = useState(null)
  const [interviewScore, setInterviewScore] = useState(() => {
  try {
    const history = JSON.parse(
      localStorage.getItem('aptoryx_coding_interview_history') || '[]'
    )
    return history.length ? Number(history[0].score || 0) : null
  } catch {
    return null
  }
})
  const [liveInterviewScore, setLiveInterviewScore] = useState(null)
  const [interviewSessions, setInterviewSessions] = useState(0)
  const [resumeText, setResumeText] = useState('')
  
useEffect(() => {
  // Every fresh website launch starts at the Dashboard.
  localStorage.setItem('aptoryx_active_page', 'Dashboard')

  window.history.replaceState(
    { ...(window.history.state || {}), activePage: 'Dashboard' },
    '',
    window.location.href
  )

  const handlePopState = (event) => {
    // Keep browser Back inside APTORYX instead of leaving the website.
    const page = event.state?.activePage || 'Dashboard'

    setActivePage(page)
    localStorage.setItem('aptoryx_active_page', page)

    // Restore an in-app history entry if Back reached the browser boundary.
    if (!event.state?.activePage) {
      window.history.pushState(
        { activePage: 'Dashboard' },
        '',
        window.location.href
      )
    }
  }

  window.addEventListener('popstate', handlePopState)

  return () => {
    window.removeEventListener('popstate', handlePopState)
  }
}, [])


const navigateToPage = (page) => {
  if (page === activePage) return

  localStorage.setItem('aptoryx_active_page', page)

  window.history.pushState(
    { activePage: page },
    '',
    window.location.href
  )

  setActivePage(page)
}

  const handleLogout = () => {
    localStorage.removeItem('aptoryx_student')
    setStudent(null)
    setActivePage('Dashboard')
  }

  if (!student) {
    return <Auth onLogin={setStudent} />
  }

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'APTORYX AI Tutor', icon: GraduationCap },
    { name: 'Resume Analyzer', icon: FileText },
    { name: 'Coding Interview', icon: MessageCircle },
    { name: 'Live Personal Interview', icon: Video },
    { name: 'Coding Practice', icon: Code2 },
    { name: 'Career Guidance', icon: Compass },
    { name: 'Job Matcher', icon: Briefcase },
    { name: 'Skill Gap Analyzer', icon: BarChart3 },
    { name: 'Learning Roadmap', icon: Route },
    { name: 'Student Analysis', icon: ChartColumn },
    { name: 'AI Resume Builder', icon: FileEdit },
  ]

  return (
    <div className="app">
      
<aside className={`sidebar ${isMobileMenuOpen ? 'mobile-menu-open' : ''}`}>
  <div className="brand">
    <div className="brand-logo-container">
      <img
        src="/aPTORYX%20AI%20Logo.png"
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
            if (item.name === 'APTORYX AI Tutor' && activePage !== item.name) {
              localStorage.removeItem('aptoryx_ai_tutor_state')
            }
            navigateToPage(item.name)
            setIsMobileMenuOpen(false)
          }}
        >
          <span className="nav-icon">
            <item.icon size={19} strokeWidth={2} />
          </span>
          {item.name}
        </button>
      ))}
    </nav>

  </div>

  <div className="sidebar-bottom">
    <button
      type="button"
      className="profile profile-button"
      onClick={() => {
        navigateToPage('Profile')
        setIsMobileMenuOpen(false)
      }}
    >
      <div className="avatar">
        {(student?.name || 'Student').split(' ').filter(Boolean).map(part => part[0]).slice(0, 2).join('').toUpperCase()}
      </div>
      <div className="profile-user-info">
        <strong>{student?.name || 'Student Account'}</strong>
        <small>{student?.account_type || 'Free Plan'}</small>
      </div>
      
    </button>
  </div>
</aside>
{isMobileMenuOpen && (
  <div
    className="mobile-menu-overlay"
    onClick={() => setIsMobileMenuOpen(false)}
  />
)}
      <main className={`main-content ${isMobileMenuOpen ? "sidebar-visible" : "sidebar-hidden"}`}>
        <header className="topbar">
          <button
            className="mobile-menu-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle navigation menu">
            <Menu size={21} />
          </button>
          <div className="breadcrumb">Workspace / <strong>{activePage}</strong></div>
{activePage !== 'Coding Practice' && (
  <div className="top-actions">
    <span className="status"><i></i> Career journey starts here</span>
    <button className="notification" aria-label="Notifications"><Bell size={19} /></button>
    <div className="top-avatar">RS</div>
  </div>
)}
        </header>

        <div className="content">
{activePage !== 'Coding Practice' && (
  <section className="welcome">
    <div>
      <p className="eyebrow">YOUR PERSONAL CAREER WORKSPACE</p>
      <h1>{activePage === 'Dashboard' ? 'Welcome to APTORYX AI' : activePage}</h1>
      <p className="welcome-text">
        {activePage === 'Dashboard'
          ? 'Build your skills, improve your resume, and move closer to your dream career.'
          : `Explore ${activePage} and take the next step in your career journey.`}
      </p>
    </div>
    <div className="date-chip"><Sparkles size={16} /> &nbsp; YOUR FUTURE STARTS TODAY</div>
  </section>
)}
{activePage === 'APTORYX AI Tutor' ? (
  <AITutor />
) : activePage === 'Resume Analyzer' ? (
  <ResumeAnalyzer
    onScoreUpdate={setResumeScore}
    onResumeTextUpdate={setResumeText}
  />
          ) : activePage === 'Coding Interview' ? (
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
        ) : activePage === 'Profile' ? (
          <Profile
            student={student}
            onLogout={handleLogout}
            tutorLanguage={tutorLanguage}
            setTutorLanguage={setTutorLanguage}
            tutorVoice={tutorVoice}
            setTutorVoice={setTutorVoice}
          />
        ) : activePage === 'Coding Practice' ? (
          <CodingPractice
            key="coding-practice-test"
            selectedTutorLanguage={tutorLanguage}
            selectedTutorVoice={tutorVoice}
          />
        ) : activePage === 'Dashboard' ? (
               <>
              <section className="hero-card">
                <div className="hero-copy">
                  <span className="hero-tag"><Sparkles size={15} /> AI-POWERED CAREER DEVELOPMENT</span>
                  <h2>Turn your ambitions<br />into <span>achievements.</span></h2>
                  <p>
                    Discover your strengths, prepare for interviews, and create
                    a career path that matches your goals.
                  </p>
                  <button onClick={() => navigateToPage('Career Guidance')}>
                    Explore Career Guidance <ArrowRight size={17} />
                  </button>
                </div>
                <div className="hero-logo">
                  <img src="/aPTORYX%20AI%20Logo.png" alt="APTORYX AI Logo" />
                </div>
                <div className="hero-art">
                  <div className="orbit orbit-one"></div>
                  <div className="orbit orbit-two"></div>
                  <div className="hero-star"><Star size={22} /></div>
                  <div className="hero-center">AI</div>
                  <div className="floating-card card-one"><Target size={17} /> &nbsp; Your Potential</div>
                  <div className="floating-card card-two"><TrendingUp size={17} /> &nbsp; Career Growth</div>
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
  <div className="stat-icon purple"><FileText size={21} /></div>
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
  <div className="stat-icon blue"><MessageCircle size={21} /></div>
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
      ? 'Coding Interview Performance Score'
      : 'Complete a coding interview to begin'}
  </small>
</div>
                <div className="stat-card">
                  <div className="stat-icon blue">?</div>
                  <p>Interview Practice</p>
                  <h3>{interviewSessions} Sessions</h3>
                  <small>Practice makes progress</small>
                </div>
                <div className="stat-card">
                  <div className="stat-icon orange"><Award size={21} /></div>
                  <p>Skills Identified</p>
                  <h3>Not assessed</h3>
                  <small>Discover your strengths</small>
                </div>
                <div className="stat-card">
                  <div className="stat-icon green"><TrendingUp size={21} /></div>
                  <p>Career Progress</p>
                  <h3>Getting started</h3>
                  <small>Your journey begins today</small>
                </div>
              </section>

            </>
          ) : (
            <section className="panel feature-placeholder">
              <div className="placeholder-icon"><Sparkles size={24} /></div>
              <h2>{activePage}</h2>
              <p>This feature section is ready for development.</p>
              <button onClick={() => navigateToPage('Dashboard')}><ArrowLeft size={16} /> Back to Dashboard</button>
            </section>
          )}
        </div>
      </main>
    </div>
  )
}

export default App


