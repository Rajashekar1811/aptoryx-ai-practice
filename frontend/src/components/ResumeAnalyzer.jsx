import { API_URL } from '../api'

import { useState, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

function ResumeAnalyzer({ onScoreUpdate, onResumeTextUpdate }) {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0]

    setResult(null)
    setError('')

    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile)
    } else {
      setFile(null)
      alert('Please upload a PDF resume.')
      event.target.value = ''
    }
  }

  const handleAnalyze = async () => {
    if (!file) return

    setLoading(true)
    setError('')
    setResult(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch(
        `${API_URL}/analyze-resume`,
        {
          method: 'POST',
          body: formData
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Resume analysis failed.')
      }

      setResult(data)
      onResumeTextUpdate?.(data.resume_text || '')
     const scoreMatch = data?.analysis?.match(
  /Overall Resume Score[\s\S]{0,150}?Score:\s*(\d+)\s*\/\s*100/i
)

const score = scoreMatch
  ? Math.min(100, Math.max(0, Number(scoreMatch[1])))
  : null

onScoreUpdate?.(score)
    } catch (err) {
      setError(err.message || 'Unable to connect to backend.')
    } finally {
      setLoading(false)
    }
  }

  const scoreMatch = result?.analysis?.match(
  /Overall Resume Score[\s\S]{0,150}?Score:\s*(\d+)\s*\/\s*100/i
)

  const resumeScore = scoreMatch
    ? Math.min(100, Math.max(0, Number(scoreMatch[1])))
    : null

  return (
    <div className="resume-page">
      <h1>Resume Analyzer</h1>
      <p>Upload your resume to get started with your career analysis.</p>

      <div className="resume-upload">
        <div className="upload-icon">📄</div>
        <h2>Upload Your Resume</h2>
        <p>Choose your resume in PDF format</p>

        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
        />

        {file && (
          <>
            <p className="selected-file">
              Selected: {file.name}
            </p>

            <button
              className="analyze-btn"
              onClick={handleAnalyze}
              disabled={loading}
            >
              {loading ? 'Analyzing...' : 'Analyze Resume'}
            </button>
          </>
        )}
      </div>

      {error && (
        <div className="panel">
          <p style={{ color: '#ff6b6b' }}>{error}</p>
        </div>
      )}

      {result && (
        <div className="resume-result">

          <div className="analysis-header">
            <h2>✦ Resume Intelligence Report</h2>
            <p>{result.message}</p>
            <p>File: {result.filename}</p>
          </div>

          {resumeScore !== null && (
  <div className="score-card">
    <div className="score-layout">
      <div className="score-info">
        <p>YOUR RESUME SCORE</p>

        <h2>
          {resumeScore}<span>/100</span>
        </h2>

        <p className="score-status">
          {resumeScore >= 80
            ? 'Excellent Resume'
            : resumeScore >= 60
            ? 'Good Progress'
            : 'Needs Improvement'}
        </p>
      </div>

      <div
        className="score-ring"
        style={{
          background: `conic-gradient(#a78bfa ${resumeScore * 3.6}deg, #ffffff15 0deg)`
        }}
      >
        <div className="score-ring-inner">
          <strong>{resumeScore}</strong>
          <span>OUT OF 100</span>
        </div>
      </div>
    </div>
  </div>
)}

          <div className="analysis-content">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {result.analysis}
            </ReactMarkdown>
          </div>

          <details className="extracted-resume">
            <summary>View Extracted Resume Text</summary>
            <pre>{result.resume_text}</pre>
          </details>

        </div>
      )}
    </div>
  )
}

export default ResumeAnalyzer
