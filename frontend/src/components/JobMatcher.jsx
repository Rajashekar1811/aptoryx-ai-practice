import { API_URL } from '../api'

import { useState } from 'react'
import ReactMarkdown from 'react-markdown'

function JobMatcher() {
  const [skills, setSkills] = useState('')
  const [education, setEducation] = useState('')
  const [interest, setInterest] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState('')

  const findJobs = async (e) => {
    e.preventDefault()

    if (!skills.trim() || !education || !interest) {
      setError('Please fill in all fields.')
      return
    }

    setLoading(true)
    setError('')
    setResult('')

    try {
      const response = await fetch(`${API_URL}/match-jobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ skills, education, interest })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to find matching jobs.')
      }

      setResult(data.result)
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="job-matcher">
      <div className="page-header">
        <span className="section-tag">✦ AI POWERED CAREER TOOL</span>
        <h1>Job Matcher</h1>
        <p>Discover job opportunities that match your skills and career interests.</p>
      </div>

      <form className="guidance-card" onSubmit={findJobs}>
        <div className="guidance-form">
          <label>Education</label>
          <select value={education} onChange={(e) => setEducation(e.target.value)}>
            <option value="">Select your education</option>
            <option value="Diploma">Diploma</option>
            <option value="B.Tech">B.Tech</option>
            <option value="B.Sc">B.Sc</option>
            <option value="BCA">BCA</option>
            <option value="M.Tech">M.Tech</option>
            <option value="MCA">MCA</option>
            <option value="Other">Other</option>
          </select>

          <label>Career Interest</label>
          <select value={interest} onChange={(e) => setInterest(e.target.value)}>
            <option value="">Select your career interest</option>
            <option value="Frontend Developer">Frontend Developer</option>
            <option value="Full Stack Developer">Full Stack Developer</option>
            <option value="Python Developer">Python Developer</option>
            <option value="AI Developer">AI Developer</option>
            <option value="Data Analyst">Data Analyst</option>
            <option value="Embedded Systems Engineer">Embedded Systems Engineer</option>
            <option value="Software Developer">Software Developer</option>
          </select>

          <label>Your Skills</label>
          <textarea
            rows="5"
            placeholder="Example: HTML, CSS, JavaScript, React, Python, SQL..."
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Finding Matching Jobs...' : '✦ Find Matching Jobs'}
          </button>
        </div>
      </form>

      {error && <div className="guidance-error">{error}</div>}

      {result && (
        <div className="guidance-result">
          <div className="guidance-result-header">
            <div>
              <span className="section-tag">✦ AI JOB MATCH REPORT</span>
              <h2>Your Job Matches</h2>
              <p>Explore opportunities based on your profile.</p>
            </div>
            <span className="guidance-status">✓ Generated</span>
          </div>

          <div className="guidance-content">
            <ReactMarkdown>{result}</ReactMarkdown>
          </div>

          <div className="guidance-footer">
            <span>✦ Powered by APTORYX AI</span>
            <span>Discover • Match • Grow</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default JobMatcher
