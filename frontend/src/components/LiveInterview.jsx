
import { useEffect, useRef, useState } from 'react'

function LiveInterview({ onScoreUpdate }) {
  const [mode, setMode] = useState('Voice + Video')
  const [role, setRole] = useState('Frontend Developer')
  const [level, setLevel] = useState('Fresher')
  const [started, setStarted] = useState(false)
  const [error, setError] = useState('')
  const [micOn, setMicOn] = useState(false)
const [question, setQuestion] = useState(
  'Tell me about yourself.'
)

const [answer, setAnswer] = useState('')
const [listening, setListening] = useState(false)
const [transcript, setTranscript] = useState('')
const [evaluation, setEvaluation] = useState('')
const [interviewHistory, setInterviewHistory] = useState([])
useEffect(() => {
  const validScores = interviewHistory
    .map(item => item.score)
    .filter(score => typeof score === 'number')

  if (validScores.length > 0) {
    const averageScore = Math.round(
      validScores.reduce((total, score) => total + score, 0) /
      validScores.length
    )

    onScoreUpdate?.(averageScore)
  }
}, [interviewHistory, onScoreUpdate])
const [showSummary, setShowSummary] = useState(false)
const [evaluating, setEvaluating] = useState(false)
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  const startInterview = async () => {
    try {
      setError('')
setShowSummary(false)
setInterviewHistory([])
setAnswer('')
setTranscript('')
setEvaluation('')
setQuestion('Tell me about yourself.')
      const stream = await navigator.mediaDevices.getUserMedia({
        video: mode === 'Voice + Video',
        audio: true
      })

      streamRef.current = stream
      setMicOn(true)
      setStarted(true)

      if (videoRef.current && mode === 'Voice + Video') {
        videoRef.current.srcObject = stream
      }
    } catch (err) {
      setError('Camera or microphone permission denied. Please allow access and try again.')
    }
  }

const recognitionRef = useRef(null)

const startListening = () => {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition

  if (!SpeechRecognition) {
    setError('Speech recognition is not supported. Please use Google Chrome.')
    return
  }

  const recognition = new SpeechRecognition()

  recognitionRef.current = recognition
  recognition.lang = 'en-IN'
  recognition.continuous = true
  recognition.interimResults = true

  recognition.onstart = () => {
    setListening(true)
    setTranscript('')
    setError('')
  }

  recognition.onresult = (event) => {
    let text = ''

    for (let i = 0; i < event.results.length; i++) {
      text += event.results[i][0].transcript + ' '
    }

    setTranscript(text.trim())
  }

  recognition.onerror = () => {
    setError('Speech recognition failed. Please try again.')
    setListening(false)
  }

  recognition.onend = () => {
    setListening(false)
  }

  recognition.start()
}

const stopListening = () => {
  recognitionRef.current?.stop()
  setListening(false)
}

const evaluateAnswer = async () => {
  if (!answer.trim()) {
    setError('Please save your interview answer first.')
    return
  }

  try {
    setEvaluating(true)
    setError('')
    setEvaluation('')

    const response = await fetch(
      'https://aptoryx-ai-practice.onrender.com/evaluate-interview',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          role: role,
          level: level,
          question: question,
          answer: answer
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Evaluation failed.')
    }

    setEvaluation(data.evaluation)
    const scoreMatch = data.evaluation.match(
  /(?:score|rating|marks)\s*[:\-]?\s*(\d{1,3})\s*(?:\/\s*100|%|out of 100)?/i
)

const answerScore = scoreMatch
  ? Math.min(100, Number(scoreMatch[1]))
  : null
setInterviewHistory(prev => [
  ...prev,
  {
    question: question,
    answer: answer,
    evaluation: data.evaluation,
    score: answerScore
  }
])
  } catch (err) {
    setError(err.message || 'Unable to evaluate your answer.')
  } finally {
    setEvaluating(false)
  }
}

const generateNextQuestion = async () => {
  if (!answer.trim()) {
    setError('Please save your answer first.')
    return
  }

  try {
    setEvaluating(true)
    setError('')

    const response = await fetch(
      'https://aptoryx-ai-practice.onrender.com/next-interview-question',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          role: role,
          level: level,
          question: question,
          answer: answer
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Unable to generate next question.')
    }

    setQuestion(data.next_question)
    setAnswer('')
    setTranscript('')
    setEvaluation('')

    window.speechSynthesis.cancel()

    const speech = new SpeechSynthesisUtterance(data.next_question)
    speech.lang = 'en-IN'
    window.speechSynthesis.speak(speech)

  } catch (err) {
    setError(err.message || 'Unable to generate next question.')
  } finally {
    setEvaluating(false)
  }
}

  const stopInterview = () => {
  recognitionRef.current?.stop()
  recognitionRef.current = null

  window.speechSynthesis.cancel()

  streamRef.current?.getTracks().forEach(track => track.stop())
  streamRef.current = null
console.log('Interview Summary:', interviewHistory)
setShowSummary(true)
  setStarted(false)
  setMicOn(false)
  setListening(false)
}

  useEffect(() => {
  return () => {
    streamRef.current?.getTracks().forEach(track => track.stop())
  }
}, [])

useEffect(() => {
  const video = videoRef.current
  const stream = streamRef.current

  if (
    started &&
    mode === 'Voice + Video' &&
    video &&
    stream
  ) {
    video.srcObject = stream

    video.play().catch((error) => {
      console.error('Video playback error:', error)
    })
  }
}, [started, mode])

  return (
    <div className="live-interview">
      <div className="guidance-header">
        <h2>✦ Live Personal Interview</h2>
        <p>Practice with your AI-powered interview workspace.</p>
      </div>

      {!started ? (
        <div className="guidance-form">
          <label>Interview Mode</label>
          <select value={mode} onChange={e => setMode(e.target.value)}>
            <option>Voice + Video</option>
            <option>Voice Only</option>
          </select>

          <label>Target Job Role</label>
          <select value={role} onChange={e => setRole(e.target.value)}>
            <option>Frontend Developer</option>
            <option>React Developer</option>
            <option>Full Stack Developer</option>
            <option>Python Developer</option>
            <option>AI Developer</option>
            <option>Embedded Systems Engineer</option>
          </select>

          <label>Experience Level</label>
          <select value={level} onChange={e => setLevel(e.target.value)}>
            <option>Fresher</option>
            <option>Intermediate</option>
            <option>Experienced</option>
          </select>

          <button onClick={startInterview}>
            Start Interview →
          </button>

          {error && <p style={{ color: '#ff7777' }}>{error}</p>}
        </div>
      ) : (
        <div className="guidance-content">

  <h3>Interview Session</h3>
  <p>Role: {role} | Level: {level}</p>

  <div className="live-interview-layout">

    <div className="interview-left-panel">

      {mode === 'Voice + Video' && (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
        />
      )}

      <p>Microphone: {micOn ? 'Active' : 'Off'}</p>
      <p>Camera and microphone permissions connected.</p>

    </div>

    <div className="interview-right-panel">
<div className="live-ai-interviewer">
  <h3>✦ AI Interviewer</h3>

  <p className="interview-question">
    {question}
  </p>

  <button onClick={() => {
    const speech = new SpeechSynthesisUtterance(question)
    speech.lang = 'en-IN'
    window.speechSynthesis.speak(speech)
  }}>
    🔊 Listen to Question
  </button>

  <button onClick={startListening} disabled={listening}>
  🎤 Start Speaking
</button>

<button onClick={stopListening} disabled={!listening}>
  ⏹ Stop Speaking
</button>

  <div className="answer-transcript">
  <h4>Your Answer (Edit if needed)</h4>

  <textarea
    value={transcript}
    onChange={(e) => setTranscript(e.target.value)}
    placeholder="Your spoken answer will appear here..."
    rows={5}
  />
</div>
  <button
  onClick={() => {
    if (!transcript.trim()) {
      setError('Please speak your answer first.')
      return
    }

    setAnswer(prev =>
  prev ? prev + '\n\n' + transcript.trim() : transcript.trim()
)

setTranscript('')
setEvaluation('')
setError('')
  }}
>
  Save Answer →
</button>

{answer && (
  <div className="saved-answer">
    <h4>Saved Answer</h4>
    <p>{answer}</p>
  </div>
)}
<button
  onClick={evaluateAnswer}
  disabled={evaluating || !answer.trim()}
>
  {evaluating ? 'Evaluating...' : '✨ Evaluate My Answer'}
</button>

{evaluation && (
  <div className="evaluation-report">
    <h4>✦ Gemini AI Interview Feedback</h4>

    <pre
      style={{
        whiteSpace: 'pre-wrap',
        fontFamily: 'inherit'
      }}
    >
      {evaluation}
    </pre>
  </div>
)}
<button
  onClick={generateNextQuestion}
  disabled={evaluating || !answer.trim()}
>
  {evaluating ? 'Generating...' : '➡️ Next AI Question'}
</button>
{error && <p style={{ color: '#ff7777' }}>{error}</p>}
</div>

    </div>
  </div>

  <button
  className="end-interview-btn"
  onClick={() => {
    const confirmEnd = window.confirm(
      'Are you sure you want to end this interview?'
    )

    if (confirmEnd) {
      stopInterview()
    }
  }}
>
  ⏹ End Interview
  </button>
               </div>
      )}

      {showSummary && (
        <div className="interview-summary">
          <h2>✦ Interview Summary Report</h2>

          <p>
            Total Questions Evaluated: {interviewHistory.length}
          </p>

          {interviewHistory.map((item, index) => (
            <div className="summary-question" key={index}>
              <h3>Question {index + 1}</h3>
              <p><strong>Question:</strong> {item.question}</p>
              <p><strong>Your Answer:</strong> {item.answer}</p>
              <pre>{item.evaluation}</pre>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default LiveInterview