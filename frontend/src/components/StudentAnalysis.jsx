import React, { useState } from 'react'
import ReactMarkdown from 'react-markdown'

function StudentAnalysis({
  resumeScore,
  interviewScore,
  liveInterviewScore,
  interviewSessions,
  resumeText
}) {
    const [selectedCareerRole, setSelectedCareerRole] = useState(
  'Full Stack Developer'
)

const [skillGapLoading, setSkillGapLoading] = useState(false)
const [skillGapResult, setSkillGapResult] = useState('')
const [skillGapError, setSkillGapError] = useState('')
const analyzeStudentSkillGap = async () => {
  if (!resumeText || !resumeText.trim()) {
    setSkillGapError('Please upload your resume first.')
    return
  }

  setSkillGapLoading(true)
  setSkillGapError('')
  setSkillGapResult('')

  try {
    const response = await fetch(
      'https://aptoryx-ai-practice.onrender.com/analyze-skill-gap',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          education: 'B.Tech',
          interest: selectedCareerRole,
          skills: resumeText
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(
        data.detail || 'Unable to analyze skill gaps.'
      )
    }

    setSkillGapResult(data.result)
  } catch (error) {
    setSkillGapError(
      error.message || 'Something went wrong. Please try again.'
    )
  } finally {
    setSkillGapLoading(false)
  }
}
  const availableScores = [
  resumeScore,
  interviewScore,
  liveInterviewScore
]
    .filter(score => score !== null && score !== undefined)

  const overallScore = availableScores.length > 0
    ? Math.round(
        availableScores.reduce((total, score) => total + score, 0) /
        availableScores.length
      )
    : null

  const scoreCards = [
    {
      title: 'Resume Score',
      score: resumeScore,
      icon: '▤',
      color: 'purple',
      description: 'Resume performance'
    },
    {
      title: 'Interview Score',
      score: interviewScore,
      icon: '◉',
      color: 'blue',
      description: `${interviewSessions} practice sessions`
    },
    {
      title: 'Live Interview',
      score: liveInterviewScore,
      icon: '🎥',
      color: 'green',
      description: 'Live interview performance'
    },
    {
      title: 'Overall Performance',
      score: overallScore,
      icon: '✦',
      color: 'orange',
      description: 'Average of available scores'
    }
  ]
const performanceData = [
  {
    name: 'Resume Score',
    score: resumeScore,
    color: '#9875ff'
  },
  {
    name: 'Interview Score',
    score: interviewScore,
    color: '#35b9ed'
  },
  {
    name: 'Live Interview',
    score: liveInterviewScore,
    color: '#27c995'
  },
  {
    name: 'Overall Performance',
    score: overallScore,
    color: '#f4a64b'
  }
]
const skillKeywords = [
  'Python',
  'JavaScript',
  'React',
  'HTML',
  'CSS',
  'SQL',
  'MongoDB',
  'Bootstrap',
  'C',
  'Arduino',
  'Embedded C',
  'Git',
  'GitHub'
]

const detectedSkills = skillKeywords.filter(skill =>
  new RegExp(
    `\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
    'i'
  ).test(resumeText || '')
)
  return (
    <div className="student-analysis">
      <div className="section-heading">
        <div>
          <h2>Student Performance Analytics</h2>
          <p>Analyze your career readiness and skill development.</p>
        </div>
      </div>

      <div className="stats-grid">
        {scoreCards.map((item) => (
          <div className="stat-card premium-stat" key={item.title}>
            <div className={`stat-icon ${item.color}`}>
              {item.icon}
            </div>
            <p>{item.title}</p>
            <h3>
              {item.score !== null && item.score !== undefined
                ? `${item.score}/100`
                : 'Not assessed'}
            </h3>
            <div className="progress-track">
              <div
                className="progress-fill purple-fill"
                style={{ width: `${item.score ?? 0}%` }}
              />
            </div>
            <small>{item.description}</small>
          </div>
        ))}
      </div>

      <section className="panel performance-chart-panel">
  <div className="chart-heading">
    <div>
      <h2>Performance Analytics</h2>
      <p>Compare your performance across all assessments.</p>
    </div>
    <span className="chart-badge">LIVE OVERVIEW</span>
  </div>

  <div className="bar-chart">
    {performanceData.map((item) => {
      const score = Number(item.score)
      const validScore =
        item.score !== null &&
        item.score !== undefined &&
        Number.isFinite(score)

      return (
        <div className="chart-column" key={item.name}>
          <div className="chart-score">
            {validScore ? `${score}/100` : 'N/A'}
          </div>

          <div className="chart-bar-area">
            <div
              className="chart-bar"
              style={{
                height: validScore
                  ? `${Math.min(100, Math.max(0, score))}%`
                  : '0%',
                background: `linear-gradient(180deg, ${item.color}, ${item.color}88)`,
                boxShadow: `0 0 22px ${item.color}55`
              }}
            />
          </div>

          <div
            className="chart-label"
            style={{ color: item.color }}
          >
            {item.name}
          </div>
        </div>
      )
    })}
  </div>

  <div className="chart-footer">
    <span> <span className="chart-dot" /> Assessment scores</span>
    <span>Maximum score: 100</span>
  </div>
</section>

      
<section className="panel skills-analysis-panel">
  <div className="chart-heading">
    <div>
      <h2>Skills Analysis</h2>
      <p>Technical skills detected from your uploaded resume.</p>
    </div>
    <span className="chart-badge">
      {detectedSkills.length} SKILLS FOUND
    </span>
  </div>

  {detectedSkills.length > 0 ? (
    <div className="detected-skills-grid">
      {detectedSkills.map((skill, index) => {
        const skillColors = [
          '#9875ff',
          '#35b9ed',
          '#27c995',
          '#f4a64b',
          '#f06cae'
        ]

        const color = skillColors[index % skillColors.length]

        return (
          <div className="detected-skill-card" key={skill}>
            <div className="skill-card-heading">
              <span>{skill}</span>
              <span style={{ color }}>Detected</span>
            </div>

            <div className="skill-progress-track">
              <div
                className="skill-progress-fill"
                style={{
                  width: '100%',
                  background: color,
                  boxShadow: `0 0 12px ${color}66`
                }}
              />
            </div>
          </div>
        )
      })}
    </div>
  ) : (
    <p className="no-skills-message">
      No technical skills detected. Please upload your resume.
    </p>
  )}

  <div className="skills-summary">
    <strong>{detectedSkills.length}</strong>
    <span>Technical skills identified from your resume</span>
  </div>
</section>

<section className="panel ai-skill-gap-panel">
  <div className="chart-heading">
    <div>
      <h2>✦ AI Skill Gap Analysis</h2>
      <p>Discover which skills you need for your dream career.</p>
    </div>
    <span className="chart-badge">GEMINI AI</span>
  </div>

  <div className="skill-gap-form">
    <label htmlFor="career-role">Select Your Target Career</label>

    <select
      id="career-role"
      value={selectedCareerRole}
      onChange={(e) => setSelectedCareerRole(e.target.value)}
    >
      <option>Frontend Developer</option>
      <option>Full Stack Developer</option>
      <option>Python Developer</option>
      <option>AI Developer</option>
      <option>Data Analyst</option>
      <option>Embedded Systems Engineer</option>
      <option>Software Developer</option>
    </select>

    <button
      type="button"
      onClick={analyzeStudentSkillGap}
      disabled={skillGapLoading}
    >
      {skillGapLoading
        ? 'Analyzing Your Skills...'
        : '✦ Analyze My Skill Gaps'}
    </button>

    {skillGapError && (
      <p className="error-message">{skillGapError}</p>
    )}
  </div>

  {skillGapResult && (
    <div className="guidance-result">
      <div className="guidance-result-header">
        <div>
          <span className="section-tag">✦ AI SKILL GAP REPORT</span>
          <h2>Your Personalized Career Report</h2>
        </div>
        <span className="guidance-status">✓ Generated</span>
      </div>

      <div className="guidance-content">
        <ReactMarkdown>{skillGapResult}</ReactMarkdown>
      </div>
    </div>
  )}
</section>

    </div>
  )
}

export default StudentAnalysis
