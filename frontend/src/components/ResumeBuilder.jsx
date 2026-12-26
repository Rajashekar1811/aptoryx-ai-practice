import { API_URL } from '../api'

import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import './ResumeBuilder.css'

const initialForm = {
  full_name: '',
  email: '',
  phone: '',
  location: '',
  linkedin: '',
  github: '',
  portfolio: '',
  target_role: '',
  education: '',
  skills: '',
  projects: '',
  experience: '',
  certifications: ''
}

function ResumeBuilder() {
  const [form, setForm] = useState(initialForm)
  const [resume, setResume] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setResume(null)

    try {
      const response = await fetch(`${API_URL}/build-resume`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to generate resume.')
      }

      setResume(data.resume)
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setForm(initialForm)
    setResume(null)
    setError('')
  }

const downloadResume = async () => {
  const element = document.getElementById('professional-resume')

  if (!element) {
    setError('Resume preview not found.')
    return
  }

  try {
    const html2pdf = (await import('html2pdf.js')).default

    const options = {
      margin: [10, 10, 10, 10],
      filename: `${form.full_name.replace(/\s+/g, '_')}_Resume.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
      },
      jsPDF: {
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait'
      },
      pagebreak: {
        mode: ['avoid-all', 'css', 'legacy']
      }
    }

    await html2pdf().set(options).from(element).save()
  } catch (error) {
    console.error('PDF download error:', error)
    setError('PDF download failed. Please try again.')
  }
}

  return (
    <div className="resume-builder-page">
      <div className="resume-builder-heading">
        <div>
          <span className="resume-builder-eyebrow">AI POWERED CAREER TOOL</span>
          <h1>AI Resume Builder</h1>
          <p>Create a professional, ATS-friendly resume with AI assistance.</p>
        </div>
        <div className="resume-builder-heading-icon">✦</div>
      </div>

      <form className="resume-builder-form" onSubmit={handleSubmit}>
        <div className="rb-section">
          <div className="rb-section-heading">
            <span className="rb-step">01</span>
            <div>
              <h2>Personal Information</h2>
              <p>Enter your contact and profile details.</p>
            </div>
          </div>

          <div className="rb-grid">
            <label>
              Full Name *
              <input name="full_name" value={form.full_name} onChange={handleChange} placeholder="Your full name" required maxLength={150} />
            </label>
            <label>
              Email Address
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="your@email.com" />
            </label>
            <label>
              Phone Number
              <input name="phone" value={form.phone} onChange={handleChange} placeholder="Your phone number" />
            </label>
            <label>
              Location
              <input name="location" value={form.location} onChange={handleChange} placeholder="City, Country" />
            </label>
            <label>
              LinkedIn Profile
              <input name="linkedin" value={form.linkedin} onChange={handleChange} placeholder="LinkedIn URL" />
            </label>
            <label>
              GitHub Profile
              <input name="github" value={form.github} onChange={handleChange} placeholder="GitHub URL" />
            </label>
            <label className="rb-full-width">
              Portfolio Website
              <input name="portfolio" value={form.portfolio} onChange={handleChange} placeholder="Portfolio URL" />
            </label>
          </div>
        </div>

        <div className="rb-section">
          <div className="rb-section-heading">
            <span className="rb-step">02</span>
            <div>
              <h2>Career Information</h2>
              <p>Tell AI about your career goal and education.</p>
            </div>
          </div>

          <div className="rb-grid">
            <label>
              Target Job Role *
              <input name="target_role" value={form.target_role} onChange={handleChange} placeholder="e.g. Full Stack Developer" required maxLength={150} />
            </label>
            <label>
              Education *
              <textarea name="education" value={form.education} onChange={handleChange} placeholder="Degree, college, year..." required rows={3} />
            </label>
            <label className="rb-full-width">
              Technical Skills *
              <textarea name="skills" value={form.skills} onChange={handleChange} placeholder="Python, JavaScript, React, SQL..." required rows={3} />
            </label>
          </div>
        </div>

        <div className="rb-section">
          <div className="rb-section-heading">
            <span className="rb-step">03</span>
            <div>
              <h2>Projects & Experience</h2>
              <p>Share your projects, experience and certifications.</p>
            </div>
          </div>

          <div className="rb-grid">
            <label className="rb-full-width">
              Projects
              <textarea name="projects" value={form.projects} onChange={handleChange} placeholder="Describe your academic or personal projects..." rows={5} />
            </label>
            <label className="rb-full-width">
              Work Experience
              <textarea name="experience" value={form.experience} onChange={handleChange} placeholder="Add internships or work experience. Leave blank if you are a fresher." rows={4} />
            </label>
            <label className="rb-full-width">
              Certifications
              <textarea name="certifications" value={form.certifications} onChange={handleChange} placeholder="Certification name and issuing organization..." rows={3} />
            </label>
          </div>
        </div>

        {error && <div className="rb-error">{error}</div>}

        <div className="rb-actions">
          <button type="button" className="rb-reset-btn" onClick={handleReset}>
            Reset Form
          </button>
          <button type="submit" className="rb-generate-btn" disabled={loading}>
            {loading ? '✦ Generating Resume...' : '✦ Generate My Resume'}
          </button>
        </div>

        {loading && (
          <div className="rb-loading">
            <div className="rb-spinner" />
            <p>APTORYX AI is preparing your professional resume...</p>
            <span>This may take a few seconds.</span>
          </div>
        )}
      </form>

      {resume && (
        <div className="rb-result">
          <div className="rb-result-heading">
            <div>
              <span className="resume-builder-eyebrow">AI GENERATION COMPLETE</span>
              <h2>Your AI Generated Resume</h2>
              <p>Review your generated content below.</p>
            </div>
            <button className="rb-download-btn" onClick={downloadResume}>
              ↓ Download Resume
            </button>
          </div>

          
<div className="rb-resume-preview" id="professional-resume">
  <div className="resume-paper-header">
    <h1>{form.full_name}</h1>
    <h2>{resume.target_role || form.target_role}</h2>
    <div className="resume-contact">
      {[form.email, form.phone, form.location].filter(Boolean).join(' | ')}
    </div>
    <div className="resume-links">
      {[form.linkedin, form.github, form.portfolio].filter(Boolean).join(' | ')}
    </div>
  </div>

  <section className="resume-paper-section">
    <h3>PROFESSIONAL SUMMARY</h3>
    <p>{resume.professional_summary}</p>
  </section>

  {resume.technical_skills?.length > 0 && (
    <section className="resume-paper-section">
      <h3>TECHNICAL SKILLS</h3>
      <p>{resume.technical_skills.join(' • ')}</p>
    </section>
  )}

  {resume.education?.length > 0 && (
    <section className="resume-paper-section">
      <h3>EDUCATION</h3>
      {resume.education.map((item, index) => (
        <p className="resume-paper-item" key={index}>{item}</p>
      ))}
    </section>
  )}

  {resume.projects?.length > 0 && (
    <section className="resume-paper-section">
      <h3>PROJECTS</h3>
      {resume.projects.map((item, index) => (
        <p className="resume-paper-item" key={index}>{item}</p>
      ))}
    </section>
  )}

  <section className="resume-paper-section">
    <h3>EXPERIENCE</h3>
    {resume.experience?.length ? (
      resume.experience.map((item, index) => (
        <p className="resume-paper-item" key={index}>{item}</p>
      ))
    ) : (
      <p>Fresher</p>
    )}
  </section>

  {resume.certifications?.length > 0 && (
    <section className="resume-paper-section">
      <h3>CERTIFICATIONS</h3>
      {resume.certifications.map((item, index) => (
        <p className="resume-paper-item" key={index}>{item}</p>
      ))}
    </section>
  )}
</div>


          {resume.ats_tips?.length > 0 && (
            <div className="rb-tips">
              <h3>✦ AI Resume Improvement Tips</h3>
              <ul>
                {resume.ats_tips.map((tip, index) => (
                  <li key={index}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ResumeBuilder
