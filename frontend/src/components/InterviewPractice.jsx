
import { useState, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
const questionBank = {
  'Frontend Developer': [
    'Explain the difference between HTML, CSS and JavaScript.',
    'What is the difference between let, const and var?',
    'How does the virtual DOM work in React?',
    'How do you make a website responsive?',
    'How would you improve website performance?'
  ],
  'React Developer': [
    'What is React and why is it used?',
    'What are components and props?',
    'Explain the useState and useEffect hooks.',
    'What is the Virtual DOM?',
    'How do you manage state in React?'
  ],
  'Python Developer': [
    'What are lists, tuples and dictionaries?',
    'Explain functions and lambda functions.',
    'What is exception handling?',
    'What are Python decorators?',
    'How does object-oriented programming work in Python?'
  ],
  'AI Developer': [
    'What is Artificial Intelligence?',
    'Explain Machine Learning with an example.',
    'What is the difference between AI and ML?',
    'What is a Large Language Model?',
    'How would you build an AI-powered application?'
  ],
  'Data Analyst': [
    'What is data analysis?',
    'What is the difference between SQL and Excel?',
    'What are primary and foreign keys?',
    'How do you handle missing data?',
    'What is data visualization?'
  ],
  'Java Developer': [
    'What are the main features of Java?',
    'Explain the difference between JDK, JRE and JVM.',
    'What is object-oriented programming?',
    'What is exception handling in Java?',
    'What is the difference between an interface and an abstract class?'
  ],
  'Embedded Systems Engineer': [
    'What is an embedded system?',
    'What is the difference between a microcontroller and a microprocessor?',
    'What is Arduino?',
    'Explain sensors and actuators.',
    'What is the difference between C and Embedded C?'
  ],
  'Full Stack Developer': [
    'What is the difference between frontend and backend?',
    'How does a client communicate with a server?',
    'What is a REST API?',
    'How do you connect a database to an application?',
    'How would you secure a web application?'
  ]
}

const levelQuestions = {
  Fresher: [
    'Tell me about yourself and your learning journey.',
    'Describe one project you have worked on.'
  ],
  Intermediate: [
    'Describe a challenging technical problem you solved.',
    'How do you debug and optimize your application?'
  ],
  Experienced: [
    'Describe a major technical decision you made and its impact.',
    'How do you handle system design and technical trade-offs?'
  ]
}
const markdownComponents = {
  code({ children, ...props }) {
    return (
      <code
        {...props}
        style={{
          backgroundColor: '#49316b',
          color: '#ffffff',
          WebkitTextFillColor: '#ffffff',
          padding: '4px 8px',
          border: '1px solid #a879ff',
          borderRadius: '6px',
          fontWeight: 600,
          fontSize: '13px'
        }}
      >
        {children}
      </code>
    )
  }
}
function InterviewPractice({
  onScoreUpdate,
  onSessionsUpdate,
  resumeText
}) {
  const [role, setRole] = useState('Frontend Developer')
  const [level, setLevel] = useState('Fresher')
  const [started, setStarted] = useState(false)
  const [answer, setAnswer] = useState('')
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [evaluations, setEvaluations] = useState([])
  const [evaluation, setEvaluation] = useState('')
  const [evaluating, setEvaluating] = useState(false)
  const [evaluationError, setEvaluationError] = useState('')
  const [hasLoaded, setHasLoaded] = useState(false)
  const [showAllStrengths, setShowAllStrengths] = useState(false)
  const [showAllImprovements, setShowAllImprovements] = useState(false)
  const [selectedInterview, setSelectedInterview] = useState(null)
  const [interviewHistory, setInterviewHistory] = useState([])
  const [resumeQuestions, setResumeQuestions] = useState([])
  const [generatingQuestions, setGeneratingQuestions] = useState(false)
  // Sync completed interview history with Student Analysis
useEffect(() => {
  const completedScores = interviewHistory
    .map((item) => item.averageScore)
    .filter(
      (score) =>
        score !== null &&
        score !== undefined &&
        Number.isFinite(Number(score))
    )
    .map(Number)

  onSessionsUpdate?.(interviewHistory.length)

  if (completedScores.length > 0) {
    const overallScore = Math.round(
      completedScores.reduce((total, score) => total + score, 0) /
      completedScores.length
    )

    onScoreUpdate?.(overallScore)
  } else {
    onScoreUpdate?.(null)
  }
}, [interviewHistory, onScoreUpdate, onSessionsUpdate])
  const deleteInterview = (id) => {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this interview?'
  )

  if (!confirmDelete) return

  setInterviewHistory((previous) =>
    previous.filter((item) => item.id !== id)
  )

  if (selectedInterview?.id === id) {
    setSelectedInterview(null)
  }
}

const clearAllHistory = () => {
  const confirmClear = window.confirm(
    'Are you sure you want to delete all interview history?'
  )

  if (!confirmClear) return

  setInterviewHistory([])
  setSelectedInterview(null)
}
// Restore saved interview after page refresh
useEffect(() => {
  try {
    const savedHistory = localStorage.getItem('careerpilot_interview_history')

    if (savedHistory) {
    setInterviewHistory(JSON.parse(savedHistory))
    }
    const savedInterview = localStorage.getItem('careerpilot_interview')

    if (savedInterview) {
      const data = JSON.parse(savedInterview)

      setRole(data.role || 'Frontend Developer')
      setLevel(data.level || 'Fresher')
      setStarted(data.started || false)
      setAnswer(data.answer || '')
      setQuestionIndex(data.questionIndex || 0)
      setAnswers(data.answers || [])
      setEvaluations(data.evaluations || [])
      setEvaluation(data.evaluation || '')
    }
  } catch (error) {
    console.error('Interview restore failed:', error)
  }

  setHasLoaded(true)
}, [])

// Automatically save interview progress
useEffect(() => {
  if (!hasLoaded) return

  const interviewData = {
    role,
    level,
    started,
    answer,
    questionIndex,
    answers,
    evaluations,
    evaluation
  }

  localStorage.setItem(
    'careerpilot_interview',
    JSON.stringify(interviewData)
  )
}, [
  hasLoaded,
  role,
  level,
  started,
  answer,
  questionIndex,
  answers,
  evaluations,
  evaluation
])
// Automatically save interview history
useEffect(() => {
  if (!hasLoaded) return

  localStorage.setItem(
    'careerpilot_interview_history',
    JSON.stringify(interviewHistory)
  )
}, [hasLoaded, interviewHistory])
  const currentQuestions = resumeQuestions.length > 0
  ? resumeQuestions
  : [
      ...levelQuestions[level],
      ...questionBank[role]
    ]

  const currentQuestion = currentQuestions[questionIndex]
  const progress = ((questionIndex + 1) / currentQuestions.length) * 100
  
  // Calculate interview performance scores
  const questionScores = evaluations.map((item) => {
  const match = item.match(
    /Overall Score[\s\S]*?(\d{1,3})\s*\/\s*100/i
  )

  return match ? Number(match[1]) : null
})

const scores = questionScores.filter(
  (score) => score !== null
)

  const averageScore = scores.length
    ? Math.round(scores.reduce((total, score) => total + score, 0) / scores.length)
    : 0

  const highestScore = scores.length ? Math.max(...scores) : 0
  const lowestScore = scores.length ? Math.min(...scores) : 0

// Extract AI strengths and improvement areas

const extractAIInsights = (heading) => {
  const insights = []

  evaluations.forEach((evaluation) => {
    const escapedHeading = heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

    const sectionRegex = new RegExp(
      `##\\s*${escapedHeading}\\s*([\\s\\S]*?)(?=\\n##\\s|$)`,
      'i'
    )

    const section = evaluation.match(sectionRegex)?.[1]

    if (!section) return

    const items = section
      .split(/\n(?=\s*\d+\.\s+)/)
      .map((block) =>
        block
          .replace(/^\s*\d+\.\s*/, '')
          .replace(/\*\*/g, '')
          .replace(/\*/g, '')
          .replace(/\s*\n\s*/g, ' ')
          .trim()
      )
      .filter(Boolean)

    insights.push(...items)
  })

  return [...new Set(insights)]
}

const aiStrengths = extractAIInsights('Strengths')
const aiImprovements = extractAIInsights('Areas to Improve')

const visibleStrengths = aiStrengths.slice(0, 5)
const visibleImprovements = aiImprovements.slice(0, 5)
  
const submitAnswer = async () => {
  if (!answer.trim() || evaluating) return

const normalizedAnswer = answer.trim().toLowerCase()

const invalidAnswers = [
  'answer',
  'ansswer',
  'test',
  'testing',
  'sample',
  'no answer'
]

if (
  invalidAnswers.includes(normalizedAnswer) ||
  normalizedAnswer.length < 15
) {
  setEvaluationError(
    'Please enter a meaningful answer with at least 15 characters.'
  )
  return
}

  const submittedAnswer = answer.trim()

  setEvaluating(true)
  setEvaluation('')
  setEvaluationError('')

  try {
    const response = await fetch('https://aptoryx-ai-practice.onrender.com/evaluate-interview', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        role: role,
        level: level,
        question: currentQuestion,
        answer: submittedAnswer
      })
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Interview evaluation failed.')
    }

    setEvaluation(data.evaluation)

setEvaluations((previous) => [
  ...previous,
  data.evaluation
])

    setAnswers((previous) => [
  ...previous,
  {
    question: currentQuestion,
    answer: submittedAnswer
  }
])
    setAnswer('')
  } catch (error) {
    setEvaluationError(error.message)
  } finally {
    setEvaluating(false)
  }
}

  
const restartInterview = () => {
  setAnswers([])
  setEvaluations([])
  setEvaluation('')
  setEvaluationError('')
  setAnswer('')
  setQuestionIndex(0)
  setShowAllStrengths(false)
  setShowAllImprovements(false)
  setStarted(false)
}
const generateResumeQuestions = async () => {
  if (!resumeText?.trim()) {
    setEvaluationError('Please upload and analyze your resume first.')
    return false
  }

  setGeneratingQuestions(true)
  setEvaluationError('')

  try {
    const response = await fetch(
      'https://aptoryx-ai-practice.onrender.com/generate-resume-questions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          resume_text: resumeText
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(
        data.detail || 'Unable to generate resume questions.'
      )
    }

    if (!Array.isArray(data.questions) || data.questions.length === 0) {
      throw new Error('No questions generated. Please try again.')
    }

    setResumeQuestions(data.questions)
    return true

  } catch (error) {
    setEvaluationError(error.message)
    return false

  } finally {
    setGeneratingQuestions(false)
  }
}
const startInterview = (useResumeQuestions = false) => {
  if (!useResumeQuestions) {
    setResumeQuestions([])
  }

  setAnswers([])
  setEvaluations([])
  setEvaluation('')
  setEvaluationError('')
  setAnswer('')
  setQuestionIndex(0)
  setShowAllStrengths(false)
  setShowAllImprovements(false)
  setStarted(true)
}


  return (
    <div className="interview-page">

      <div className="interview-heading">
        <div>
          <span className="interview-tag">✦ SMART MOCK INTERVIEW</span>
          <h1>Interview Practice</h1>
          <p>Practice confidently. Improve your answers. Get ready for your dream job.</p>
        </div>
      </div>

      {!started && answers.length === 0 && (
        <section className="interview-setup">
          <div className="interview-icon">🎯</div>
          <h2>Prepare for your next interview</h2>
          <p>Customize your mock interview before you begin.</p>

          <label>SELECT JOB ROLE</label>
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            {Object.keys(questionBank).map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <label>EXPERIENCE LEVEL</label>
          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="Fresher">Fresher</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Experienced">Experienced</option>
          </select>

          <div className="interview-summary">
            <div>
              <span>Job role</span>
              <strong>{role}</strong>
            </div>
            <div>
              <span>Level</span>
              <strong>{level}</strong>
            </div>
            <div>
              <span>Questions</span>
              <strong>{currentQuestions.length}</strong>
            </div>
          </div>

          <button onClick={startInterview}>
  Start Mock Interview →
</button>

{resumeText?.trim() && (
  <button
    type="button"
    onClick={async () => {
      const success = await generateResumeQuestions()

      if (success) {
        startInterview(true)
      }
    }}
    disabled={generatingQuestions}
  >
    {generatingQuestions
      ? 'Generating Questions...'
      : 'Generate Resume-Based Interview →'}
  </button>
)}
        </section>
      )}
{!started && (
  <section className="interview-history">
    <h2>📚 Interview History</h2>
    {interviewHistory.length > 0 && (
  <button
    className="delete-history-btn"
    onClick={clearAllHistory}
  >
    🗑 Clear All History
  </button>
)}
    <p>Your previous mock interview performances.</p>

    {interviewHistory.length > 0 ? (
      <div className="history-list">
        {interviewHistory.slice().reverse().map((item) => (
          <div className="history-card" key={item.id}>
            <div>
              <h3>{item.role}</h3>
              <p>{item.level} · {item.date}</p>
              <span>{item.totalQuestions} Questions</span>
            </div>

            <div className="history-score">
              <strong>{item.averageScore}/100</strong>
              <span>Average Score</span>
            </div>

                <button
                className="view-details-btn"
                onClick={() => setSelectedInterview(item)}
                >
                View Details
                </button>

                <button
                className="delete-history-btn"
                onClick={() => deleteInterview(item.id)}
                >
                🗑 Delete
                </button>

          </div>
        ))}
      </div>
    ) : (
      <div className="history-empty">
        <span>📝</span>
        <h3>No interviews yet</h3>
        <p>Complete your first mock interview to see your history here.</p>
      </div>
    )}
  </section>
)}

{selectedInterview && (
  <section className="interview-history">
    <h2>Previous Interview Details</h2>

    <h3>{selectedInterview.role}</h3>
    <p>Level: {selectedInterview.level}</p>
    <p>Date: {selectedInterview.date}</p>

    <h3>Interview Answers & AI Feedback</h3>

    {selectedInterview.answers?.map((item, index) => (
      <div className="history-card" key={index}>
        <h3>Question {index + 1}</h3>
        <p><strong>Question:</strong> {item.question}</p>
        <p><strong>Your Answer:</strong> {item.answer}</p>

        <div>
          <ReactMarkdown components={markdownComponents}>
            {selectedInterview.evaluations?.[index] || 'No feedback available.'}
          </ReactMarkdown>
        </div>
      </div>
    ))}

    <button
      className="view-details-btn"
      onClick={() => setSelectedInterview(null)}
    >
      Close Details
    </button>
  </section>
)}

      {started && (
        <section className="interview-question">

          <div className="question-top">
            <span>{role}</span>
            <span>Question {questionIndex + 1} / {currentQuestions.length}</span>
          </div>

          <div className="question-progress">
            <div style={{ width: `${progress}%` }} />
          </div>

          <div className="question-meta">
            <span>{level} Level</span>
            <span>{Math.round(progress)}% Completed</span>
          </div>

          <h2>{currentQuestion}</h2>
          <p>Take your time and write your answer clearly.</p>

          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type your answer here..."
            rows={7}
          />

          <div className="answer-footer">
            <span>{answer.trim().length} characters</span>
            
{!evaluation ? (
  <>
    <button
      onClick={submitAnswer}
      disabled={!answer.trim() || evaluating}
    >
      {evaluating ? 'Evaluating with AI...' : 'Evaluate My Answer →'}
    </button>

    {evaluationError && (
      <p className="evaluation-error">
        {evaluationError}
      </p>
    )}
  </>
) : (
  <div className="ai-evaluation">
    <div className="evaluation-heading">
      ✦ Gemini AI Feedback
    </div>

    <ReactMarkdown>{evaluation}</ReactMarkdown>

    <button
      onClick={() => {
        setEvaluation('')
        setEvaluationError('')

        if (questionIndex < currentQuestions.length - 1) {
          setQuestionIndex(questionIndex + 1)
        } else {
            setInterviewHistory((previous) => [
  ...previous,
  {
  id: Date.now(),
  role,
  level,
  date: new Date().toLocaleString(),
  totalQuestions: answers.length,
  averageScore,
  highestScore,
  lowestScore,
  answers: [...answers],
  evaluations: [...evaluations]
}
])
          setStarted(false)
        }
      }}
    >
      {questionIndex === currentQuestions.length - 1
        ? 'View Interview Results ✓'
        : 'Next Question →'}
    </button>
  </div>
)}

          </div>
        </section>
      )}

      {!started && answers.length > 0 && (
        <section className="interview-result">
          <div className="interview-icon">🎉</div>
          <h2 className="interview-completed-title">🎉 Interview Completed!</h2>
          <p>You completed {answers.length} questions for {role}.</p>


<div className="interview-score-dashboard">

  <div className="score-main-card">
    <span>✦ OVERALL PERFORMANCE</span>
    <div className="score-number">
      {averageScore}<small>/100</small>
    </div>
    <h3>
      {averageScore >= 85
        ? 'Excellent Performance!'
        : averageScore >= 70
        ? 'Good Progress!'
        : averageScore >= 50
        ? 'Keep Improving!'
        : 'More Practice Needed'}
    </h3>
    <p>Your average AI interview score</p>
  </div>

  <div className="score-stat-card">
    <span>🏆</span>
    <h3>{highestScore}/100</h3>
    <p>Highest Score</p>
  </div>

  <div className="score-stat-card">
    <span>📈</span>
    <h3>{lowestScore}/100</h3>
    <p>Lowest Score</p>
  </div>

  <div className="score-stat-card">
    <span>✓</span>
    <h3>{scores.length}/{answers.length}</h3>
    <p>Evaluated Answers</p>
  </div>

</div>

<div className="question-performance">
  <h3>📊 Question-wise Performance</h3>
  <p>Your AI evaluation score for each question.</p>

  {questionScores.map((score, index) => (
    <div className="performance-item" key={index}>
      <div className="performance-info">
        <strong>Question {index + 1}</strong>
        <span>
          {score !== null ? `${score}/100` : 'Score unavailable'}
        </span>
      </div>

      <div className="performance-bar">
        <div
          className="performance-fill"
          style={{
            width: `${score !== null ? score : 0}%`
          }}
        />
      </div>
    </div>
  ))}
</div>

<div className="improvement-dashboard">

  <div className="strength-card">
    <h3>✦ Your Strengths</h3>
    <p>Insights generated from your Gemini AI feedback.</p>

    {aiStrengths.length > 0 ? (
      <ul>
        {(showAllStrengths ? aiStrengths : visibleStrengths).map((item, index) => (
        <li key={index}>{item}</li>
        ))}
      </ul>
    ) : (
      <p>No strengths available yet.</p>
    )}
    {aiStrengths.length > 5 && (
  <button
    onClick={() => setShowAllStrengths((previous) => !previous)}
  >
    {showAllStrengths ? 'Show Less ↑' : 'Show More ↓'}
  </button>
)}
  </div>

  <div className="improvement-card">
    <h3>✧ Areas to Improve</h3>
    <p>Personalized suggestions from Gemini AI.</p>

    {aiImprovements.length > 0 ? (
      <ul>
        {(showAllImprovements ? aiImprovements : visibleImprovements).map((item, index) => (
        <li key={index}>{item}</li>
        ))}
      </ul>
    ) : (
      <p>No improvement suggestions available yet.</p>
    )}

    {aiImprovements.length > 5 && (
      <button
        onClick={() => setShowAllImprovements((previous) => !previous)}
      >
        {showAllImprovements ? 'Show Less ↑' : 'Show More ↓'}
      </button>
    )}
  </div>

</div>

          <div className="interview-summary">
            <div>
              <span>Job role</span>
              <strong>{role}</strong>
            </div>
            <div>
              <span>Experience</span>
              <strong>{level}</strong>
            </div>
            <div>
              <span>Answered</span>
              <strong>{answers.length}/{answers.length}</strong>
            </div>
          </div>

          {answers.map((item, index) => (
            <div className="answer-review" key={index}>
                <strong>Q{index + 1}. {item.question}</strong>
                <p>{item.answer}</p>
            </div>
            ))}

          
<div className="result-note">
  <h3>✦ Your AI Interview Feedback</h3>

  {evaluations.map((item, index) => (
    <div className="answer-review" key={index}>
      <strong>Gemini Feedback - Question {index + 1}</strong>
      <ReactMarkdown components={markdownComponents}>{item}</ReactMarkdown>
    </div>
  ))}
</div>


          <button onClick={restartInterview}>
            Practice Again ↻
          </button>
        </section>
      )}

    </div>
  )
}

export default InterviewPractice
