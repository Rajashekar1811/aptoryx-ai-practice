import { API_URL } from '../api'
import { useState } from 'react'
import ReactMarkdown from 'react-markdown'

function LearningRoadmap() {
  const [education, setEducation] = useState('B.Tech')
  const [interest, setInterest] = useState('Frontend Developer')
  const [skills, setSkills] = useState('')
  const [duration, setDuration] = useState('3 Months')
  const [loading, setLoading] = useState(false)
  const [roadmap, setRoadmap] = useState('')
  const [error, setError] = useState('')
  const generateRoadmap = async () => {
    if (!skills.trim()) {
      setError('Please enter your current skills.')
      return
    }

    setLoading(true)
    setError('')
    setRoadmap('')

    try {
      const response = await fetch(
        `${API_URL}/learning-roadmap`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            education,
            interest,
            skills,
            duration,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to generate roadmap.')
      }

      setRoadmap(data.result)
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }
    return (
    <div className="learning-roadmap">
      <div className="page-header">
        <span className="section-tag">✦ AI POWERED LEARNING TOOL</span>
        <h1>Learning Roadmap</h1>
        <p>Build your personalized learning journey with AI.</p>
      </div>

      <div className="guidance-card">
        <div className="guidance-form">

          <label>Education</label>
          <select
            value={education}
            onChange={(e) => setEducation(e.target.value)}
          >
            <option>B.Tech</option>
            <option>Diploma</option>
            <option>Degree</option>
            <option>Intermediate</option>
            <option>Other</option>
          </select>

          <label>Career Interest</label>
          <select
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
          >
            <option>Frontend Developer</option>
            <option>React Developer</option>
            <option>Full Stack Developer</option>
            <option>Python Developer</option>
            <option>AI Developer</option>
            <option>Data Analyst</option>
            <option>Embedded Systems Engineer</option>
          </select>

          <label>Your Current Skills</label>
          <textarea
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder="Enter your skills..."
            rows="4"
          />

          <label>Learning Duration</label>
          <select
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          >
            <option>1 Month</option>
            <option>3 Months</option>
            <option>6 Months</option>
            <option>12 Months</option>
          </select>

          <button
            type="button"
            onClick={generateRoadmap}
            disabled={loading}
          >
            {loading ? 'Generating Roadmap...' : '✦ Generate My Learning Roadmap'}
          </button>

          {error && <p className="error-message">{error}</p>}

          {roadmap && (
            <div className="guidance-result">
              <div className="guidance-result-header">
                <div>
                  <span className="section-tag">✦ AI LEARNING PLAN</span>
                  <h2>Your Personalized Learning Roadmap</h2>
                  <p>Your learning journey is ready.</p>
                </div>
                <span className="guidance-status">✓ Generated</span>
              </div>

              <div className="guidance-content">
                <ReactMarkdown>{roadmap}</ReactMarkdown>
              </div>

              <div className="guidance-footer">
                <span>✦ Powered by APTORYX AI</span>
                <span>Learn • Practice • Grow</span>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}

export default LearningRoadmap