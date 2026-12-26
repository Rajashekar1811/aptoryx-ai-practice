import { API_URL } from '../api'
import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
function SkillGapAnalyzer() {
  const [education, setEducation] = useState('B.Tech')
  const [interest, setInterest] = useState('Frontend Developer')
  const [skills, setSkills] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState('')
  const [error, setError] = useState('')
  const analyzeSkills = async () => {
    if (!skills.trim()) {
      setError('Please enter your current skills.')
      return
    }

    setLoading(true)
    setError('')
    setResult('')

    try {
      const response = await fetch(
        `${API_URL}/analyze-skill-gap`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            education,
            interest,
            skills,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to analyze skills.')
      }

      setResult(data.result)
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="skill-gap-analyzer">
      <div className="page-header">
        <span className="section-tag">✦ AI POWERED CAREER TOOL</span>
        <h1>Skill Gap Analyzer</h1>
        <p>Discover your strengths and identify the skills you need to learn.</p>
      </div>

      <div className="guidance-card">
        <h2>Analyze Your Skills</h2>

        <div className="guidance-form">
          <label>Education</label>
          <select
            value={education}
            onChange={(e) => setEducation(e.target.value)}
          >
            <option>B.Tech</option>
            <option>Diploma</option>
            <option>B.Sc</option>
            <option>BCA</option>
            <option>M.Tech</option>
            <option>MCA</option>
            <option>Other</option>
          </select>

          <label>Career Interest</label>
          <select
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
          >
            <option>Frontend Developer</option>
            <option>Full Stack Developer</option>
            <option>Python Developer</option>
            <option>AI Developer</option>
            <option>Data Analyst</option>
            <option>Embedded Systems Engineer</option>
            <option>Software Developer</option>
          </select>

          <label>Your Current Skills</label>
          <textarea
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder="Example: HTML, CSS, JavaScript, React, Python..."
            rows="5"
          />

                    <button
            type="button"
            onClick={analyzeSkills}
            disabled={loading}
          >
            {loading ? 'Analyzing Your Skills...' : '✦ Analyze My Skills'}
          </button>
                    {error && (
            <p className="error-message">{error}</p>
          )}

          {result && (
            <div className="guidance-result">
              <div className="guidance-result-header">
                <div>
                  <span className="section-tag">✦ AI SKILL GAP REPORT</span>
                  <h2>Your Skill Gap Analysis</h2>
                  <p>Your personalized skills report is ready.</p>
                </div>
                <span className="guidance-status">✓ Generated</span>
              </div>

              <div className="guidance-content">
                <ReactMarkdown>{result}</ReactMarkdown>
              </div>

              <div className="guidance-footer">
                <span>✦ Powered by APTORYX AI</span>
                <span>Learn • Improve • Achieve</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SkillGapAnalyzer
