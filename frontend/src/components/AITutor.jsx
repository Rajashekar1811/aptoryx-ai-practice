
import React, { useMemo, useState, useRef } from 'react'
import { useEffect } from 'react'
import {
  GraduationCap, BookOpen, Cpu, ChevronRight,
  Sparkles, Search, ArrowLeft, Send, LoaderCircle,
  Volume2, Pause, Play, RotateCcw
} from 'lucide-react'
import './AITutor.css'

const API_URL = 'http://127.0.0.1:8001'

const learningCategories = [
  {
    title: 'School Education',
    description: 'Learn school subjects from basics to advanced.',
    icon: BookOpen,
    subjects: [
      'Telugu', 'Hindi', 'English', 'Mathematics',
      'Science', 'Physics', 'Chemistry', 'Biology',
      'Social Studies', 'History', 'Geography',
      'Computer Science'
    ]
  },
  {
    title: 'Engineering',
    description: 'Explore engineering branches and technical subjects.',
    icon: Cpu,
    subjects: [
      'Computer Science Engineering', 'Information Technology',
      'Artificial Intelligence & ML', 'Data Science',
      'Electronics & Communication', 'Electrical Engineering',
      'Mechanical Engineering', 'Civil Engineering',
      'Chemical Engineering', 'Biotechnology',
      'VLSI', 'Embedded Systems', 'Robotics'
    ]
  },
  {
    title: 'Degree Education',
    description: 'Understand degree courses and their subjects.',
    icon: GraduationCap,
    subjects: [
      'B.A', 'B.Com', 'B.Sc', 'BBA', 'BCA',
      'B.Pharmacy', 'Computer Applications',
      'Mathematics', 'Statistics', 'Economics',
      'Physics', 'Chemistry', 'Biotechnology'
    ]
  }
]

const topicSuggestions = [
  'Introduction and Basics',
  'Fundamental Concepts',
  'Important Definitions',
  'Types and Classification',
  'Working Principle',
  'Examples and Applications',
  'Advantages and Disadvantages',
  'Advanced Concepts'
]

function AnimatedWhiteboard({
  elements = [],
  roughNotes = [],
  stepKey,
  progress = 1,
  isVoiceActive = false
}) {
  const timelinePercent = isVoiceActive
    ? Math.max(0, Math.min(100, progress * 100))
    : 100

  const visibleElements = elements.filter((item, index) => {
    const startPercent = Number.isFinite(Number(item.start_percent))
      ? Math.max(0, Math.min(100, Number(item.start_percent)))
      : (index / Math.max(elements.length, 1)) * 100

    const hasEndPercent = item.end_percent !== undefined &&
      item.end_percent !== null

    const endPercent = hasEndPercent
      ? Math.max(0, Math.min(100, Number(item.end_percent)))
      : 100

    return !isVoiceActive || (
      timelinePercent >= startPercent &&
      (!hasEndPercent || timelinePercent <= endPercent)
    )
  })

  const allowedActions = [
    'move-left',
    'move-right',
    'walk',
    'run',
    'rotate',
    'beat',
    'flow',
    'pulse',
    'orbit',
    'bounce',
    'brake',
    'lean-forward',
    'lean-back',
    'wheel-spin',
    'collide',
    'fall',
    'contract',
    'expand',
    'electron-flow',
    'vibrate'
  ]

  return (
    <div className="animated-whiteboard">
      <svg
        key={stepKey}
        viewBox="0 0 800 450"
        className="animated-whiteboard-svg"
        role="img"
        aria-label="Animated lesson whiteboard"
      >
        <defs>
          <marker
            id="board-arrow"
            markerWidth="10"
            markerHeight="10"
            refX="8"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L0,6 L9,3 z" fill="#22d3ee" />
          </marker>

          <radialGradient id="board-planet-gradient">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="100%" stopColor="#0284c7" />
          </radialGradient>

          <radialGradient id="board-heart-gradient">
            <stop offset="0%" stopColor="#fda4af" />
            <stop offset="100%" stopColor="#e11d48" />
          </radialGradient>
        </defs>

        {visibleElements.map((item, index) => {
          const key = `${stepKey}-${index}`
          const action = allowedActions.includes(item.action)
            ? item.action
            : ''

          const x = Number(item.x) || 0
          const y = Number(item.y) || 0

          if (item.type === 'text') {
            const words = String(item.text || '').split(/\\s+/)
            const maxChars = Number(item.maxChars) || 30
            const lines = []
            let currentLine = ''

            words.forEach(word => {
              const candidate = currentLine ? `${currentLine} ${word}` : word
              if (candidate.length > maxChars && currentLine) {
                lines.push(currentLine)
                currentLine = word
              } else {
                currentLine = candidate
              }
            })
            if (currentLine) lines.push(currentLine)

            return (
              <text
                key={key}
                x={x}
                y={y}
                fill={item.color || '#ffffff'}
                fontSize={Math.min(Number(item.fontSize) || 24, 24)}
                fontWeight="600"
                className="board-animated-text"
                style={{ animationDelay: `${index * 0.25}s` }}
              >
                {lines.map((line, lineIndex) => (
                  <tspan key={lineIndex} x={x} dy={lineIndex === 0 ? 0 : 1.3 + 'em'}>
                    {line}
                  </tspan>
                ))}
              </text>
            )
          }

          if (item.type === 'line' || item.type === 'arrow') {
            return (
              <line
                key={key}
                x1={item.x1}
                y1={item.y1}
                x2={item.x2}
                y2={item.y2}
                stroke={item.color || '#a78bfa'}
                strokeWidth={item.strokeWidth || 3}
                strokeLinecap="round"
                markerEnd={
                  item.type === 'arrow'
                    ? 'url(#board-arrow)'
                    : undefined
                }
                className="board-animated-line"
                pathLength="1"
                strokeDasharray="1"
                strokeDashoffset="1"
                style={{ animationDelay: `${index * 0.25}s` }}
              />
            )
          }

          if (item.type === 'circle') {
            const circleX = Number.isFinite(Number(item.cx)) ? Number(item.cx) : x
            const circleY = Number.isFinite(Number(item.cy)) ? Number(item.cy) : y
            const circleRadius = Number.isFinite(Number(item.r)) ? Number(item.r) : 30

            return (
              <g key={key}>
                <circle
                  cx={circleX}
                  cy={circleY}
                  r={circleRadius}
                  fill={item.fill || 'none'}
                  stroke={item.color || '#22d3ee'}
                  strokeWidth="3"
                  className="board-animated-shape"
                />
                {item.label && (
                  <text
                    x={item.cx}
                    y={circleY + circleRadius + 25}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="16"
                    className="board-animated-text"
                  >
                    {item.label}
                  </text>
                )}
              </g>
            )
          }

          if (item.type === 'rect') {
            return (
              <g key={key}>
                <rect
                  x={x}
                  y={y}
                  width={item.width || 100}
                  height={item.height || 60}
                  rx="10"
                  fill={item.fill || 'rgba(167,139,250,0.10)'}
                  stroke={item.color || '#a78bfa'}
                  strokeWidth="3"
                  className="board-animated-shape"
                />
                {item.label && (
                  <text
                    x={x + (item.width || 100) / 2}
                    y={y + (item.height || 60) / 2 + 6}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="16"
                    className="board-animated-text"
                  >
                    {item.label}
                  </text>
                )}
              </g>
            )
          }


          if (item.type === 'graph' || item.type === 'waveform') {
            const graphWidth = Number.isFinite(Number(item.width)) && Number(item.width) > 0 ? Number(item.width) : 320
            const graphHeight = Number.isFinite(Number(item.height)) && Number(item.height) > 0 ? Number(item.height) : 220
            const graphPoints = Array.isArray(item.points) ? item.points : []
            const pointString = graphPoints
              .map(point => `${Number(point.x) || 0},${Number(point.y) || 0}`)
              .join(' ')

            return (
              <g key={key}>
                {item.type === 'graph' && (
                  <>
                    <line x1={x} y1={y + (graphHeight)} x2={x + (graphWidth)} y2={y + (graphHeight)} stroke="#94a3b8" strokeWidth="2" />
                    <line x1={x} y1={y} x2={x} y2={y + (graphHeight)} stroke="#94a3b8" strokeWidth="2" />
                    {item.xLabel && <text x={x + (graphWidth)} y={y + (graphHeight) + 25} fill="#ffffff" textAnchor="end" fontSize="14">{item.xLabel}</text>}
                    {item.yLabel && <text x={x - 10} y={y + 5} fill="#ffffff" textAnchor="end" fontSize="14">{item.yLabel}</text>}
                  </>
                )}
                {pointString && (
                  <polyline
                    points={pointString}
                    fill="none"
                    stroke={item.color || '#38bdf8'}
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="board-animated-line"
                  />
                )}
                {graphPoints.map((point, pointIndex) => (
                  <circle
                    key={`${key}-point-${pointIndex}`}
                    cx={Number(point.x) || 0}
                    cy={Number(point.y) || 0}
                    r="4"
                    fill={item.color || '#38bdf8'}
                    className="board-animated-shape"
                  />
                ))}
                {item.label && (
                  <text x={x} y={y - 12} fill="#ffffff" fontSize="17" className="board-animated-text">{item.label}</text>
                )}
              </g>
            )
          }

          if (item.type === 'flowchart_node') {
            const width = Number.isFinite(Number(item.width)) && Number(item.width) > 0 ? Number(item.width) : 150
            const height = Number.isFinite(Number(item.height)) && Number(item.height) > 0 ? Number(item.height) : 65
            const isDecision = item.shape === 'diamond'

            return (
              <g key={key}>
                {isDecision ? (
                  <polygon
                    points={`${x + width / 2},${y} ${x + width},${y + height / 2} ${x + width / 2},${y + height} ${x},${y + height / 2}`}
                    fill={item.fill || 'rgba(251,191,36,0.10)'}
                    stroke={item.color || '#fbbf24'}
                    strokeWidth="3"
                    className="board-animated-shape"
                  />
                ) : (
                  <rect
                    x={x} y={y} width={width} height={height}
                    rx={item.shape === 'terminal' ? 28 : 8}
                    fill={item.fill || 'rgba(56,189,248,0.10)'}
                    stroke={item.color || '#38bdf8'}
                    strokeWidth="3"
                    className="board-animated-shape"
                  />
                )}
                {item.label && (
                  <text
                    x={x + width / 2}
                    y={y + height / 2 + 5}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="15"
                    className="board-animated-text"
                  >{item.label}</text>
                )}
              </g>
            )
          }

          if (item.type === 'logic_gate') {
            const width = Number.isFinite(Number(item.width)) && Number(item.width) > 0 ? Number(item.width) : 100
            const height = Number.isFinite(Number(item.height)) && Number(item.height) > 0 ? Number(item.height) : 75
            const gate = String(item.gate || 'AND').toUpperCase()
            let gatePath = `M ${x} ${y} L ${x + width / 2} ${y} Q ${x + width} ${y + height / 2} ${x + width / 2} ${y + height} L ${x} ${y + height} Z`

            if (gate === 'OR' || gate === 'NOR') {
              gatePath = `M ${x} ${y} Q ${x + width * 0.35} ${y + height / 2} ${x} ${y + height} Q ${x + width * 0.55} ${y + height} ${x + width} ${y + height / 2} Q ${x + width * 0.55} ${y} ${x} ${y} Z`
            }

            if (gate === 'NOT' || gate === 'BUFFER') {
              gatePath = `M ${x} ${y} L ${x + width * 0.8} ${y + height / 2} L ${x} ${y + height} Z`
            }

            return (
              <g key={key}>
                <path
                  d={gatePath}
                  fill="rgba(167,139,250,0.12)"
                  stroke={item.color || '#a78bfa'}
                  strokeWidth="3"
                  className="board-animated-shape"
                />
                {(gate === 'NOT' || gate === 'NAND' || gate === 'NOR') && (
                  <circle
                    cx={x + width + 7}
                    cy={y + height / 2}
                    r="7"
                    fill="#0f172a"
                    stroke={item.color || '#a78bfa'}
                    strokeWidth="2"
                    className="board-animated-shape"
                  />
                )}
                <text
                  x={x + width * 0.35}
                  y={y + height / 2 + 5}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="14"
                  fontWeight="bold"
                  className="board-animated-text"
                >{gate}</text>
                {item.label && (
                  <text x={x} y={y + height + 22} fill="#ffffff" fontSize="13" className="board-animated-text">{item.label}</text>
                )}
              </g>
            )
          }

          if (item.type === 'cartoon') {
            return (
              <g
                key={key}
                className={`board-cartoon ${action ? `board-action-${action}` : ''}`}
                style={{ animationDelay: `${index * 0.25}s` }}
              >
                {/* PERSON */}
                {item.character === 'person' && (
                  <g>
                    <circle cx={x} cy={y} r="19" fill="#fbbf24" />
                    <circle cx={x - 6} cy={y - 3} r="2.5" fill="#1e293b" />
                    <circle cx={x + 6} cy={y - 3} r="2.5" fill="#1e293b" />
                    <path
                      d={`M ${x - 6} ${y + 7} Q ${x} ${y + 12} ${x + 6} ${y + 7}`}
                      fill="none"
                      stroke="#1e293b"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${x} ${y + 20} L ${x} ${y + 67}
                        M ${x} ${y + 32} L ${x - 24} ${y + 48}
                        M ${x} ${y + 32} L ${x + 24} ${y + 48}
                        M ${x} ${y + 67} L ${x - 19} ${y + 94}
                        M ${x} ${y + 67} L ${x + 19} ${y + 94}`}
                      fill="none"
                      stroke={item.color || '#a78bfa'}
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                  </g>
                )}

                {/* BUS */}
                {item.character === 'bus' && (
                  <g>
                    <rect
                      x={x - 85}
                      y={y - 35}
                      width="170"
                      height="75"
                      rx="14"
                      fill="#f59e0b"
                      stroke="#fde68a"
                      strokeWidth="3"
                    />
                    <rect
                      x={x - 67}
                      y={y - 22}
                      width="40"
                      height="28"
                      rx="4"
                      fill="#bae6fd"
                    />
                    <rect
                      x={x - 19}
                      y={y - 22}
                      width="40"
                      height="28"
                      rx="4"
                      fill="#bae6fd"
                    />
                    <rect
                      x={x + 29}
                      y={y - 22}
                      width="38"
                      height="28"
                      rx="4"
                      fill="#bae6fd"
                    />
                    <circle className="board-bus-wheel" cx={x - 52} cy={y + 42} r="13" fill="#334155" stroke="#cbd5e1" strokeWidth="3" />
                    <circle className="board-bus-wheel" cx={x + 53} cy={y + 42} r="13" fill="#334155" stroke="#cbd5e1" strokeWidth="3" />
                  </g>
                )}

                {/* PLANET */}
                {item.character === 'planet' && (
                  <g>
                    <ellipse
                      cx={x}
                      cy={y}
                      rx="53"
                      ry="17"
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth="5"
                      transform={`rotate(-18 ${x} ${y})`}
                    />
                    <circle
                      cx={x}
                      cy={y}
                      r="32"
                      fill="url(#board-planet-gradient)"
                      stroke="#7dd3fc"
                      strokeWidth="2"
                    />
                    <path
                      d={`M ${x - 19} ${y - 10} Q ${x} ${y - 25} ${x + 19} ${y - 9}
                        M ${x - 22} ${y + 9} Q ${x} ${y + 24} ${x + 20} ${y + 10}`}
                      fill="none"
                      stroke="#0369a1"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </g>
                )}

                {/* SUN */}
                {item.character === 'sun' && (
                  <g>
                    {Array.from({ length: 8 }).map((_, ray) => (
                      <line
                        key={ray}
                        x1={x + Math.cos(ray * Math.PI / 4) * 37}
                        y1={y + Math.sin(ray * Math.PI / 4) * 37}
                        x2={x + Math.cos(ray * Math.PI / 4) * 52}
                        y2={y + Math.sin(ray * Math.PI / 4) * 52}
                        stroke="#fbbf24"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                    ))}
                    <circle cx={x} cy={y} r="30" fill="#fbbf24" />
                  </g>
                )}

                {/* HEART */}
                {item.character === 'heart' && (
                  <g>
                    <path
                      d={`M ${x} ${y + 45}
                        C ${x - 75} ${y - 2}, ${x - 38} ${y - 55}, ${x} ${y - 22}
                        C ${x + 38} ${y - 55}, ${x + 75} ${y - 2}, ${x} ${y + 45} Z`}
                      fill="url(#board-heart-gradient)"
                      stroke="#fda4af"
                      strokeWidth="3"
                    />
                    <path
                      d={`M ${x - 25} ${y + 3} L ${x - 8} ${y + 3}
                        L ${x} ${y - 15} L ${x + 10} ${y + 20}
                        L ${x + 20} ${y + 3} L ${x + 31} ${y + 3}`}
                      fill="none"
                      stroke="#fff1f2"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                )}

                {/* BLOOD CELL */}
                {item.character === 'blood_cell' && (
                  <g>
                    <ellipse
                      cx={x}
                      cy={y}
                      rx="25"
                      ry="17"
                      fill="#ef4444"
                      stroke="#fca5a5"
                      strokeWidth="3"
                    />
                    <ellipse
                      cx={x}
                      cy={y}
                      rx="11"
                      ry="6"
                      fill="#991b1b"
                      opacity="0.7"
                    />
                  </g>
                )}

                {/* MOLECULE */}
                {item.character === 'molecule' && (
                  <g>
                    <line x1={x - 25} y1={y} x2={x + 25} y2={y} stroke="#c4b5fd" strokeWidth="7" />
                    <line x1={x} y1={y} x2={x} y2={y - 35} stroke="#c4b5fd" strokeWidth="7" />
                    <circle cx={x - 30} cy={y} r="15" fill="#38bdf8" stroke="#bae6fd" strokeWidth="2" />
                    <circle cx={x + 30} cy={y} r="15" fill="#fb7185" stroke="#fecdd3" strokeWidth="2" />
                    <circle cx={x} cy={y - 40} r="15" fill="#a78bfa" stroke="#ddd6fe" strokeWidth="2" />
                  </g>
                )}

                {/* ATOM */}
                {item.character === 'atom' && (
                  <g>
                    <ellipse cx={x} cy={y} rx="45" ry="18" fill="none" stroke="#38bdf8" strokeWidth="3" />
                    <ellipse cx={x} cy={y} rx="45" ry="18" fill="none" stroke="#a78bfa" strokeWidth="3" transform={`rotate(60 ${x} ${y})`} />
                    <ellipse cx={x} cy={y} rx="45" ry="18" fill="none" stroke="#fbbf24" strokeWidth="3" transform={`rotate(-60 ${x} ${y})`} />
                    <circle cx={x} cy={y} r="9" fill="#fbbf24" />
                  </g>
                )}

                {item.label && (
                  <text
                    x={x}
                    y={y + ({
                      person: 116,
                      bus: 68,
                      planet: 65,
                      sun: 65,
                      heart: 65,
                      blood_cell: 43,
                      molecule: 35,
                      atom: 58
                    }[item.character] || 60)}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="15"
                    fontWeight="650"
                    stroke="#0b1220"
                    strokeWidth="4"
                    paintOrder="stroke"
                    strokeLinejoin="round"
                  >
                    {String(item.label).length > 25
                      ? `${String(item.label).slice(0, 23)}?`
                      : item.label}
                  </text>
                )}
              </g>
            )
          }

          return null
        })}
      </svg>
      {roughNotes.length > 0 && (
        <div className="whiteboard-notes" aria-label="Key formulas and lesson notes">
          {roughNotes.map((note, index) => {
            const start = Number(note.start_percent ?? 0)
            if (timelinePercent < start) return null

            const noteStyle = ["formula", "highlight", "arrow"].includes(note.style)
              ? note.style
              : "default"

            return (
              <div
                key={`rough-note-${index}`}
                className={`whiteboard-note whiteboard-note--${noteStyle}`}
                style={{ "--note-color": note.color || "#fbbf24" }}
              >
                {noteStyle === "arrow" && <span aria-hidden="true">? </span>}
                <span>{note.text}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

const getSavedTutorState = () => {
  try {
    return JSON.parse(
      localStorage.getItem('aptoryx_ai_tutor_state') || '{}'
    )
  } catch {
    return {}
  }
}
function AITutor() {
  const savedTutorState = getSavedTutorState()
  const [selectedCategory, setSelectedCategory] = useState(
  learningCategories.find(
    category => category.title === savedTutorState.selectedCategory
  ) || null
)
  const [selectedSubject, setSelectedSubject] = useState(
  savedTutorState.selectedSubject || ''
)
  const [searchText, setSearchText] = useState('')
  const [selectedTopic, setSelectedTopic] = useState(
  savedTutorState.selectedTopic || ''
)
  const [customTopic, setCustomTopic] = useState(
  savedTutorState.customTopic || ''
)
  const [level, setLevel] = useState(
  savedTutorState.level || 'Beginner'
)
  const [language, setLanguage] = useState(
  savedTutorState.language || 'English'
)
  const [lesson, setLesson] = useState(
  savedTutorState.lesson || ''
)
const [currentStepIndex, setCurrentStepIndex] = useState(savedTutorState.currentStepIndex ?? 0);
const [isPlaying, setIsPlaying] = useState(false)
const [isSpeaking, setIsSpeaking] = useState(false)
const [isVoicePaused, setIsVoicePaused] = useState(false)
const audioRef = useRef(null)
const voiceSessionRef = useRef(0)
const [voiceProgress, setVoiceProgress] = useState(0)
const [voiceDuration, setVoiceDuration] = useState(0)
const [loading, setLoading] = useState(false)
const currentStep = lesson?.steps?.[currentStepIndex]
const [error, setError] = useState('')

const [studentAnswer, setStudentAnswer] = useState('')
const [teacherReply, setTeacherReply] = useState('')
const [nextQuestion, setNextQuestion] = useState('')
const [isChatLoading, setIsChatLoading] = useState(false)
const [answerStatus, setAnswerStatus] = useState('')
const [showQuestion, setShowQuestion] = useState(false)
const [tutorPage, setTutorPage] = useState(() => {
  if (savedTutorState.lesson) return 'lesson'
  if (savedTutorState.selectedSubject) return 'topics'
  if (savedTutorState.selectedCategory) return 'subjects'
  return 'categories'
})

const tutorPageRef = useRef(tutorPage)

useEffect(() => {
  tutorPageRef.current = tutorPage
}, [tutorPage])
useEffect(() => {
  window.history.replaceState(
    { ...window.history.state, aptoryxTutorPage: tutorPageRef.current },
    '',
    window.location.href
  )

  const handleBrowserNavigation = (event) => {
    // Stop all current tutor playback immediately on browser Back/Forward.
    voiceSessionRef.current += 1

    if (audioRef.current) {
      const audio = audioRef.current
      audio.onended = null
      audio.onerror = null
      audio.ontimeupdate = null
      audio.onloadedmetadata = null
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      audioRef.current = null
    }

    setIsPlaying(false)
    setIsSpeaking(false)
    setIsVoicePaused(false)
    setVoiceProgress(0)
    setVoiceDuration(0)
    setShowQuestion(false)

    const page = event.state?.aptoryxTutorPage
    if (!['categories', 'subjects', 'topics', 'lesson'].includes(page)) return

    tutorPageRef.current = page
    setTutorPage(page)

    if (page === 'categories') {
      setSelectedCategory(null)
      setSelectedSubject('')
      setSelectedTopic('')
      setCustomTopic('')
      setSearchText('')
      setCurrentStepIndex(0)
      setIsPlaying(false)
    } else if (page === 'subjects') {
      setSelectedSubject('')
      setSelectedTopic('')
      setCustomTopic('')
      setSearchText('')
      setCurrentStepIndex(0)
      setIsPlaying(false)
    } else if (page === 'topics') {
      setSelectedTopic('')
      setCustomTopic('')
      setCurrentStepIndex(0)
      setIsPlaying(false)
    }
  }

  window.addEventListener('popstate', handleBrowserNavigation)
  return () => window.removeEventListener('popstate', handleBrowserNavigation)
}, [])

useEffect(() => {
  const stopTutorAudio = () => {
    voiceSessionRef.current += 1

    const audio = audioRef.current
    if (audio) {
      audio.onended = null
      audio.onerror = null
      audio.ontimeupdate = null
      audio.onloadedmetadata = null
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      audioRef.current = null
    }
  }

  window.addEventListener('pagehide', stopTutorAudio)

  return () => {
    window.removeEventListener('pagehide', stopTutorAudio)
    stopTutorAudio()
  }
}, [])

useEffect(() => {
  localStorage.setItem(
    'aptoryx_ai_tutor_state',
    JSON.stringify({
      selectedCategory: selectedCategory?.title || null,
      selectedSubject,
      selectedTopic,
      customTopic,
      level,
      language,
      lesson,
      currentStepIndex
    })
  )
}, [
  selectedCategory,
  selectedSubject,
  selectedTopic,
  customTopic,
  level,
  language,
  lesson,
  currentStepIndex
])
  const filteredSubjects = useMemo(() => {
    if (!selectedCategory) return []

    return selectedCategory.subjects.filter(subject =>
      subject.toLowerCase().includes(searchText.toLowerCase())
    )
  }, [selectedCategory, searchText])
const navigateTutorPage = (page) => {
  if (page !== 'lesson') {
    voiceSessionRef.current += 1

    if (audioRef.current) {
      const audio = audioRef.current
      audio.onended = null
      audio.onerror = null
      audio.ontimeupdate = null
      audio.onloadedmetadata = null
      audio.pause()
      audio.src = ''
      audioRef.current = null
    }

    setIsPlaying(false)
    setIsSpeaking(false)
    setIsVoicePaused(false)
    setVoiceProgress(0)
    setVoiceDuration(0)
    setShowQuestion(false)
  }

  window.history.pushState(
    { ...window.history.state, aptoryxTutorPage: page },
    '',
    window.location.href
  )
  tutorPageRef.current = page
  setTutorPage(page)
}
  const openSubject = (subject) => {
    setSelectedSubject(subject)
    setSearchText('')
    setSelectedTopic('')
    setCustomTopic('')
    setLesson('')
    navigateTutorPage('topics')
    setError('')
  }

const playQuestionVoice = async () => {
  const voiceSessionId = voiceSessionRef.current
  const questionText = currentStep?.question?.question

  if (!questionText) {
    setShowQuestion(true)
    return
  }

  setShowQuestion(true)

  try {
    const response = await fetch(`${API_URL}/generate-voice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: questionText,
        voice: language === 'Telugu'
          ? 'te-IN-ShrutiNeural'
          : 'en-US-JennyNeural'
      })
    })

    if (!response.ok) return

    const audioBlob = await response.blob()
    if (voiceSessionId !== voiceSessionRef.current) return
    const audioUrl = URL.createObjectURL(audioBlob)

    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.onended = null
      audioRef.current.onerror = null
      audioRef.current.src = ''
    }

    const audio = new Audio(audioUrl)
    audioRef.current = audio

    audio.onended = () => {
      if (voiceSessionId !== voiceSessionRef.current) return
      setIsSpeaking(false)
      setIsVoicePaused(false)
      URL.revokeObjectURL(audioUrl)
    }

    audio.onerror = () => {
      if (voiceSessionId !== voiceSessionRef.current) return
      setIsSpeaking(false)
      setIsVoicePaused(false)
      URL.revokeObjectURL(audioUrl)
    }

    await audio.play()

    if (voiceSessionId !== voiceSessionRef.current) {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      URL.revokeObjectURL(audioUrl)
      if (audioRef.current === audio) audioRef.current = null
      return
    }

    setIsSpeaking(true)
    setIsVoicePaused(false)
  } catch (err) {
    setIsSpeaking(false)
    console.error('Question voice error:', err)
  }
}

const playStepVoice = async () => {
  const voiceSessionId = voiceSessionRef.current
  if (!currentStep?.narration) return

  try {
    setIsSpeaking(true)

    const response = await fetch(`${API_URL}/generate-voice`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text: currentStep.narration,
        voice: language === 'Telugu'
          ? 'te-IN-ShrutiNeural'
          : 'en-US-JennyNeural'
      })
    })

    if (!response.ok) {
      throw new Error('Voice generation failed.')
    }

    const audioBlob = await response.blob()
    if (voiceSessionId !== voiceSessionRef.current) return
    const audioUrl = URL.createObjectURL(audioBlob)

if (audioRef.current) {
  const previousAudio = audioRef.current

  previousAudio.onended = null
  previousAudio.onerror = null
  previousAudio.ontimeupdate = null
  previousAudio.onloadedmetadata = null

  previousAudio.pause()
  previousAudio.src = ''
  audioRef.current = null
}

    const audio = new Audio(audioUrl)
    audio.ontimeupdate = () => {
    setVoiceProgress(audio.currentTime)
    }

    audio.onloadedmetadata = () => {
    setVoiceDuration(audio.duration)
    setVoiceProgress(0)
    }
    audioRef.current = audio

audio.onended = () => {
  if (voiceSessionId !== voiceSessionRef.current) return
  setIsSpeaking(false)
  setIsVoicePaused(false)
  URL.revokeObjectURL(audioUrl)
  playQuestionVoice()
}

audio.onerror = () => {
  if (voiceSessionId !== voiceSessionRef.current) return
  setIsSpeaking(false)
  setIsVoicePaused(false)
  URL.revokeObjectURL(audioUrl)
  playQuestionVoice()
}

await audio.play()

if (voiceSessionId !== voiceSessionRef.current) {
  audio.pause()
  audio.removeAttribute('src')
  audio.load()
  URL.revokeObjectURL(audioUrl)
  if (audioRef.current === audio) audioRef.current = null
  return
}

setIsSpeaking(true)
setVoiceProgress(0)
setVoiceDuration(0)
setIsVoicePaused(false)
} catch (err) {
  setIsSpeaking(false)

  if (err.name !== 'AbortError') {
    console.error('Voice error:', err)
  }
}
}

const handleStudentAnswer = async (answer = studentAnswer) => {
  if (!answer.trim() || isChatLoading) return

  const voiceSessionId = voiceSessionRef.current
  setIsChatLoading(true)

  try {
    const response = await fetch(`${API_URL}/ai-teach-chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        subject: selectedSubject,
        topic: selectedTopic || customTopic,
        level,
        language,
        current_explanation: currentStep?.narration || '',
        question: currentStep?.question?.question || '',
correct_answer: currentStep?.question?.correct_answer || '',
        student_answer: answer
      })
    })

    const data = await response.json()

    if (voiceSessionId !== voiceSessionRef.current) return

    if (!response.ok) {
      throw new Error(data.detail || 'Unable to check your answer.')
    }

    const shouldContinue =
      data.answer_status === 'correct' &&
      data.continue_lesson === true
setShowQuestion(false)
    setAnswerStatus(data.answer_status)
    setTeacherReply(data.teacher_reply || '')
    setNextQuestion(shouldContinue ? '' : data.next_question || '')
    setStudentAnswer('')

    const continueLesson = () => {
      if (shouldContinue && currentStepIndex < lesson.steps.length - 1) {
        setCurrentStepIndex(index => index + 1)
      }
    }

    if (data.teacher_reply) {
      const voiceResponse = await fetch(`${API_URL}/generate-voice`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text: data.teacher_reply,
          voice: language === 'Telugu'
            ? 'te-IN-ShrutiNeural'
            : 'en-US-JennyNeural'
        })
      })

      if (voiceSessionId !== voiceSessionRef.current) return

      if (voiceResponse.ok) {
        const audioBlob = await voiceResponse.blob()

        if (voiceSessionId !== voiceSessionRef.current) return

        const audioUrl = URL.createObjectURL(audioBlob)

        if (audioRef.current) {
        const previousAudio = audioRef.current

        previousAudio.onended = null
        previousAudio.onerror = null
        previousAudio.pause()
        previousAudio.src = ''
        audioRef.current = null
        }

        const audio = new Audio(audioUrl)
        audioRef.current = audio

        audio.onended = () => {
        if (voiceSessionId !== voiceSessionRef.current) return
        setIsSpeaking(false)
        setIsVoicePaused(false)
        URL.revokeObjectURL(audioUrl)

        if (shouldContinue) {
            continueLesson()
        } else {
            setShowQuestion(true)
        }
        }

audio.onerror = () => {
  if (voiceSessionId !== voiceSessionRef.current) return
  setIsSpeaking(false)
  setIsVoicePaused(false)
  URL.revokeObjectURL(audioUrl)

  if (shouldContinue) {
    continueLesson()
  } else {
    setShowQuestion(true)
  }
}

        await audio.play()

        if (voiceSessionId !== voiceSessionRef.current) return

        setIsSpeaking(true)
      } else {
        if (shouldContinue) {
          continueLesson()
        } else {
          setShowQuestion(true)
        }
      }
    } else {
      if (shouldContinue) {
        continueLesson()
      } else {
        setShowQuestion(true)
      }
    }

} catch (err) {
  if (err.name === 'AbortError') {
    return
  }

  setError(err.message || 'Unable to process your answer.')
} finally {
  setIsChatLoading(false)
}
}

useEffect(() => {
  setShowQuestion(false)
  setStudentAnswer('')
  setAnswerStatus('')
  setTeacherReply('')

  if (lesson && currentStep?.narration) {
    playStepVoice()
  }
}, [lesson, currentStepIndex])
  const explainTopic = async () => {
    const topic = customTopic.trim() || selectedTopic

    if (!topic) {
      setError('Please select or type a topic first.')
      return
    }

    setLoading(true)
    setError('')
    setLesson('')

    try {
      const response = await fetch(`${API_URL}/ai-teach`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          category: selectedCategory.title,
          subject: selectedSubject,
          topic,
          level,
          language
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to generate the lesson.')
      }

if (!data.lesson || !Array.isArray(data.lesson.steps)) {
  throw new Error('Invalid interactive lesson received from AI.')
}

setLesson(data.lesson)
setCurrentStepIndex(0)
setIsPlaying(false)
navigateTutorPage('lesson')
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  if (tutorPage === 'lesson' && lesson) {
    return (
      <div className="ai-tutor-page ai-tutor-fullscreen">
        <div className="ai-tutor-workspace-heading">
          <span><Sparkles size={16} /> APTORYX AI CLASSROOM</span>
          <h2>{lesson.lesson_title}</h2>
          <p>{lesson.subject} · {lesson.topic}</p>
        </div>

        <div className="ai-tutor-lesson-panel">
          <div className="ai-tutor-step-progress">
            Step {currentStepIndex + 1} of {lesson.steps.length}
          </div>

          {currentStep && (
            <div className="ai-tutor-current-step">
              <h3>{currentStep.heading}</h3>
              <p>{currentStep.narration}</p>

<div className="ai-tutor-board">
  <h3>{currentStep.board_action?.title}</h3>

  {(currentStep.visual_elements?.length > 0 || currentStep.rough_notes?.length > 0) ? (
<AnimatedWhiteboard
  elements={currentStep.visual_elements}
  roughNotes={currentStep.rough_notes}
  stepKey={currentStepIndex}
  progress={voiceDuration ? voiceProgress / voiceDuration : 0}
  isVoiceActive={isSpeaking && voiceDuration > 0}
/>
  ) : (
    <>
      <div>{currentStep.board_action?.content}</div>
      <p>{currentStep.board_action?.description}</p>
    </>
  )}
</div>
            </div>
          )}
          {showQuestion && (
<div className="ai-tutor-interactive-panel">
  <h3>🤖 Quick Question Time!</h3>

  <p>
    {currentStep?.question?.question ||
      'What did you understand from this lesson?'}
  </p>

  <div className="ai-tutor-mcq-options">
    {currentStep?.question?.options?.map((option, index) => (
      <button
        key={index}
        className={studentAnswer === option ? 'selected' : ''}
        onClick={() => {
          setStudentAnswer(option)
          handleStudentAnswer(option)
        }}
        disabled={isChatLoading}
      >
        {String.fromCharCode(65 + index)}. {option}
      </button>
    ))}
  </div>

   {teacherReply && (
    <p>{teacherReply}</p>
  )}
</div>
)}
<div className="ai-tutor-voice-controls">
  <button
    onClick={playStepVoice}
    disabled={isSpeaking}
  >
    <Volume2 size={19} />
    {isSpeaking ? 'Generating Voice...' : 'Listen to Explanation'}
  </button>

<button
  onClick={async () => {
    if (!audioRef.current) return

    if (isVoicePaused) {
      await audioRef.current.play()
      setIsVoicePaused(false)
      setIsSpeaking(true)
    } else {
      audioRef.current.pause()
      setIsVoicePaused(true)
      setIsSpeaking(false)
    }
  }}
  disabled={!isSpeaking && !isVoicePaused}
>
  {isVoicePaused ? <Play size={19} /> : <Pause size={19} />}
  {isVoicePaused ? 'Resume' : 'Pause'}
</button>

  <button
    onClick={playStepVoice}
  >
    <RotateCcw size={19} /> Replay
  </button>
</div>

          {currentStepIndex === lesson.steps.length - 1 && lesson.checkpoint && (
            <div className="ai-tutor-checkpoint">
              <h3>Checkpoint Question</h3>
              <p>{lesson.checkpoint.question}</p>
              {lesson.checkpoint.options?.map((option, index) => (
                <p key={index}>{option}</p>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }
  return (
    <div className="ai-tutor-page">
      <div className="ai-tutor-hero">
        <div className="ai-tutor-hero-content">
          <span className="ai-tutor-eyebrow">
            <Sparkles size={15} /> YOUR PERSONAL AI TEACHER
          </span>

          <h1>
            Learn Anything.<br />
            <span>Understand Everything.</span>
          </h1>

          <p>
            From school basics to advanced engineering,
            learn every concept with step-by-step AI teaching.
          </p>
        </div>

        <div className="ai-tutor-hero-icon">
          <GraduationCap size={76} />
        </div>
      </div>

      {!selectedCategory ? (
        <>
          <div className="ai-tutor-section-heading">
            <h2>Choose Your Learning Path</h2>
            <p>Select your education level to get started.</p>
          </div>

          <div className="ai-tutor-category-grid">
            {learningCategories.map(category => {
              const Icon = category.icon

              return (
                <button
                  className="ai-tutor-category-card"
                  key={category.title}
                  onClick={() => {
                    setSelectedCategory(category)
                    navigateTutorPage('subjects')
                    }}
                >
                  <div className="ai-tutor-category-icon">
                    <Icon size={30} />
                  </div>
                  <h3>{category.title}</h3>
                  <p>{category.description}</p>
                  <span>
                    Explore Subjects <ChevronRight size={17} />
                  </span>
                </button>
              )
            })}
          </div>
        </>
      ) : !selectedSubject ? (
        <div className="ai-tutor-subject-section">
          <h2>{selectedCategory.title}</h2>
          <p>Search and choose your subject to open the AI classroom.</p>

          <div className="ai-tutor-search">
            <Search size={20} />
            <input
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              placeholder="Search any subject..."
            />
          </div>

          <div className="ai-tutor-subject-grid">
            {filteredSubjects.map(subject => (
              <button
                key={subject}
                className="ai-tutor-subject-card"
                onClick={() => openSubject(subject)}
              >
                <BookOpen size={20} />
                <span>{subject}</span>
                <ChevronRight size={17} />
              </button>
            ))}
          </div>

          {filteredSubjects.length === 0 && (
            <p>No matching subjects found.</p>
          )}
        </div>
      ) : (
        <div className="ai-tutor-workspace">
          <div className="ai-tutor-workspace-heading">
            <span><Sparkles size={16} /> AI LEARNING CLASSROOM</span>
            <h2>{selectedSubject}</h2>
            <p>Choose a topic or enter your own topic to learn.</p>
          </div>

          <div className="ai-tutor-search">
            <Search size={20} />
            <input
              placeholder="Search or enter any topic..."
              value={customTopic}
              onChange={e => {
                setCustomTopic(e.target.value)
                setSelectedTopic('')
              }}
            />
          </div>

          <div className="ai-tutor-topic-panel">
            <label>Choose a suggested topic</label>
            <select
              value={selectedTopic}
              onChange={e => {
                setSelectedTopic(e.target.value)
                setCustomTopic('')
              }}
            >
              <option value="">Select a topic...</option>
              {topicSuggestions.map(topic => (
                <option key={topic} value={topic}>{topic}</option>
              ))}
            </select>

            <div className="ai-tutor-settings">
              <div>
                <label>Learning Level</label>
                <select value={level} onChange={e => setLevel(e.target.value)}>
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>

              <div>
                <label>Explanation Language</label>
                <select value={language} onChange={e => setLanguage(e.target.value)}>
                  <option>English</option>
                  <option>Telugu</option>
                  <option>Hindi</option>
                </select>
              </div>
            </div>

            <button
              className="ai-tutor-explain-btn"
              onClick={explainTopic}
              disabled={loading || (!selectedTopic && !customTopic.trim())}
            >
              {loading
                ? <><LoaderCircle className="ai-tutor-spinner" size={19} /> Preparing your lesson...</>
                : <><Sparkles size={19} /> Explain with AI <Send size={17} /></>
              }
            </button>

            {error && <p className="ai-tutor-error">{error}</p>}
          </div>

        </div>
      )}
    </div>
  )
}

export default AITutor
