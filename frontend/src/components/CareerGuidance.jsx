import { API_URL } from '../api'
import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
function CareerGuidance() {
  const [education, setEducation] = useState('B.Tech')
  const [interest, setInterest] = useState('Frontend Development')
  const [skills, setSkills] = useState('')
  const [goal, setGoal] = useState('')
  const [loading, setLoading] = useState(false)
  const [guidance, setGuidance] = useState('')
  const [error, setError] = useState('')

  const getGuidance = async () => {
    if (!skills.trim() || !goal.trim()) {
      setError('Please enter your skills and career goal.')
      return
    }

    setLoading(true)
    setError('')
    setGuidance('')

    try {
      const response = await fetch(`${API_URL}/career-guidance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          education,
          interest,
          skills,
          goal
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to generate career guidance.')
      }

      setGuidance(data.guidance)
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="career-guidance">
      <div className="page-header">
        <span className="section-tag">✦ AI CAREER ADVISOR</span>
        <h1>Career Guidance</h1>
        <p>Discover the right career path based on your education, skills and interests.</p>
      </div>

      <div className="guidance-card">
        <h2>🎯 Build Your Career Path</h2>
        <p>Tell us about yourself to receive personalized AI career guidance.</p>

        <div className="guidance-form">
          <label>Education</label>
          <select value={education} onChange={(e) => setEducation(e.target.value)}>
            <option>B.Tech</option>
            <option>B.E.</option>
            <option>B.Sc</option>
            <option>M.Tech</option>
            <option>M.Sc</option>
            <option>Diploma</option>
            <option>Other</option>
          </select>

          <label>Career Interest</label>
          <select value={interest} onChange={(e) => setInterest(e.target.value)}>
            <option>Frontend Development</option>
            <option>Full Stack Development</option>
            <option>Python Development</option>
            <option>Artificial Intelligence</option>
            <option>Data Analytics</option>
            <option>Embedded Systems</option>
            <option>Cybersecurity</option>
            <option>Other</option>
          </select>

          <label>Your Skills</label>
          <textarea
            rows="3"
            placeholder="Example: HTML, CSS, JavaScript, React, Python..."
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
          />

          <label>Your Career Goal</label>
          <textarea
            rows="3"
            placeholder="Example: I want to become a Frontend Developer..."
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
          />

          {error && <p className="guidance-error">{error}</p>}

          <button onClick={getGuidance} disabled={loading}>
            {loading ? '✦ Generating Guidance...' : '✦ Generate Career Guidance'}
          </button>
        </div>
      </div>

      {guidance && (
        
<div className="guidance-result">
  <div className="guidance-result-header">
    <div>
      <span className="section-tag">✦ PERSONALIZED AI REPORT</span>
      <h2>Your Career Roadmap</h2>
      <p>Your personalized career growth plan is ready.</p>
    </div>
    <span className="guidance-status">✓ Generated</span>
  </div>

  <div className="guidance-content">
    <ReactMarkdown>{guidance}</ReactMarkdown>
  </div>

  <div className="guidance-footer">
    <span>✦ Powered by APTORYX AI</span>
    <span>Learn • Grow • Achieve</span>
  </div>
</div>

      )}
    </div>
  )
}

export default CareerGuidance
