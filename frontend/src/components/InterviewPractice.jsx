import { useState, useEffect } from 'react'
import { problemsByCategory, testCasesByProblem, templates, runtimeVersions } from './CodingPractice'

const API_URL = 'http://127.0.0.1:8001'

const interviewDomains = {
  Programming: ['Python', 'C', 'C++', 'Java', 'JavaScript', 'C#', 'Go', 'Kotlin', 'Rust', 'PHP'],
  Embedded: ['Arduino C++', 'Embedded C', 'ESP32', 'ESP8266', 'MicroPython', 'Raspberry Pi'],
  VLSI: ['Verilog', 'SystemVerilog', 'VHDL', 'RTL Design', 'Testbench'],
  Web: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Node.js', 'SQL'],
  'AI/ML': ['Python', 'NumPy', 'Pandas', 'Machine Learning', 'Deep Learning'],
  General: ['General', 'Plain Text', 'Python', 'JavaScript'],
  Engineering: ['MATLAB', 'GNU Octave', 'Signal Processing', 'Control Systems', 'DSP'],
  Robotics: ['ROS', 'Python Robotics', 'PLC', 'Structured Text']
}


const domainCategoryMap = {
  Programming: 'programming',
  Embedded: 'programming',
  VLSI: 'vlsi',
  Web: 'web',
  'AI/ML': 'aiml',
  General: 'prompt',
  Engineering: 'aiml',
  Robotics: 'robotics'
}
const languages = {
  Python: {
    version: '3.12.0',
    starter: '# Read input from stdin\n'
  },
  C: {
    version: '10.2.0',
    starter: '#include <stdio.h>\n\nint main() {\n    // Write your code here\n    return 0;\n}'
  },
  'C++': {
    version: '10.2.0',
    starter: '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your code here\n    return 0;\n}'
  },
  Java: {
    version: '15.0.2',
    starter: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n    }\n}'
  },
  JavaScript: {
    version: '20.11.1',
    starter: '// Read input from stdin\nconst fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").trim();\n'
  },
  'C#': {
    version: '5.0.201',
    starter: 'using System;\n\nclass Program {\n    static void Main() {\n        // Write your code here\n    }\n}'
  },
  Go: {
    version: '1.16.2',
    starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n    // Write your code here\n}'
  },
  PHP: {
    version: '8.2.3',
    starter: '<?php\n// Read input from stdin\n$input = trim(stream_get_contents(STDIN));\n'
  },
  Ruby: {
    version: '3.0.1',
    starter: '# Read input from stdin\ninput = STDIN.read.strip\n'
  },
  Rust: {
    version: '1.68.2',
    starter: 'use std::io::{self, Read};\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n}'
  }
}

const getQuestionsForSelection = (domain, technology) => {
  const category = domainCategoryMap[domain]
  const bank = problemsByCategory[category] || []

  return bank.filter((problem) => {
    const t = problem.topic || ''

    if (domain === 'Programming') {
      if (technology === 'Python') {
        return [
          'Arrays', 'Dictionaries', 'Mathematics',
          'Searching', 'Sequences', 'Sorting', 'Strings'
        ].includes(t)
      }
      return t.startsWith(`${technology} `)
    }

    if (domain === 'Embedded') {
      if (technology === 'Arduino C++') return t === 'Arduino' || t.startsWith('Arduino ')
      if (technology === 'Embedded C') return t.startsWith('Embedded C ')
      if (technology === 'ESP32') return t === 'ESP32' || t.startsWith('ESP32 ')
      if (technology === 'ESP8266') return t.startsWith('ESP8266 ')
      if (technology === 'MicroPython') return t.startsWith('MicroPython ')
      if (technology === 'Raspberry Pi') return t.startsWith('Raspberry Pi ')
    }

    if (domain === 'VLSI') {
      if (technology === 'Verilog') return t === 'Verilog' || t.startsWith('Verilog ')
      if (technology === 'SystemVerilog') return t === 'SystemVerilog' || t.startsWith('SystemVerilog ')
      if (technology === 'VHDL') return t.startsWith('VHDL ')
      if (technology === 'RTL Design') return t.startsWith('RTL ')
      if (technology === 'Testbench') return t === 'Testbench'
    }

    if (domain === 'Web') {
      if (technology === 'HTML') return t === 'HTML' || t.startsWith('HTML')
      if (technology === 'CSS') return t === 'CSS' || t.startsWith('CSS ')
      return t === technology || t.startsWith(`${technology} `)
    }

    if (domain === 'AI/ML') {
      if (technology === 'Python') {
        return ['NumPy', 'Pandas', 'Data Preprocessing', 'Machine Learning', 'Deep Learning'].includes(t)
      }
      if (technology === 'Machine Learning') {
        return ['Machine Learning', 'Data Preprocessing'].includes(t)
      }
      return t === technology
    }

    if (domain === 'Engineering') {
      if (technology === 'MATLAB' || technology === 'GNU Octave') {
        return t === technology || t === 'MATLAB / Octave'
      }
      return t === technology
    }

    if (domain === 'General') {
      if (technology === 'General' || technology === 'Plain Text') return true
      return t === 'Language-Specific Prompting'
    }

    if (domain === 'Robotics') {
      return t === technology
    }

    return false
  })
}

const problems = [
  {
    id: 1,
    title: 'Two Sum — Optimal Hash Map',
    difficulty: 'Easy',
    roles: ['Frontend Developer', 'Full Stack Developer', 'Python Developer', 'Java Developer'],
    description: 'Given an integer array and a target, return the zero-based indices of two distinct elements whose sum equals the target. Return the first valid pair. Input: N, followed by N integers, followed by target. Output: two indices.',
    example: 'Input:\n4\n2 7 11 15\n9\nOutput: 0 1',
    tests: [
      { input: '4\n2 7 11 15\n9', expected: '0 1' },
      { input: '3\n3 2 4\n6', expected: '1 2' },
      { input: '4\n1 5 3 7\n8', expected: '1 2' }
    ],
    solution: {
      Python: 'n = int(input())\nnums = list(map(int, input().split()))\ntarget = int(input())\nseen = {}\nfor i, value in enumerate(nums):\n    needed = target - value\n    if needed in seen:\n        print(seen[needed], i)\n        break\n    seen[value] = i'
    },
    explanation: 'Use a hash map to store each number and its index. For every element, calculate the complement needed to reach the target. If that complement is already stored, the pair is found. Otherwise, store the current element.',
    timeComplexity: 'O(N) — one traversal of the array.',
    spaceComplexity: 'O(N) — hash map storage.'
  },
  {
    id: 2,
    title: 'Valid Parentheses',
    difficulty: 'Medium',
    roles: ['Frontend Developer', 'Full Stack Developer', 'Python Developer', 'Java Developer'],
    description: 'Given a string containing only (, ), {, }, [ and ], determine whether the brackets are correctly matched and properly nested. Print True or False.',
    example: 'Input: {[]}\nOutput: True',
    tests: [
      { input: '{[]}', expected: 'True' },
      { input: '([)]', expected: 'False' },
      { input: '()', expected: 'True' },
      { input: '(((', expected: 'False' }
    ],
    solution: {
      Python: 's = input().strip()\nstack = []\npairs = {\")\": \"(\", \"]\": \"[\", \"}\": \"{\"}\nfor ch in s:\n    if ch in \"([{\":\n        stack.append(ch)\n    elif not stack or stack.pop() != pairs[ch]:\n        print(\"False\")\n        break\nelse:\n    print(not stack)'
    },
    explanation: 'Use a stack. Push every opening bracket. When a closing bracket appears, the top of the stack must be its matching opening bracket. Any mismatch or leftover opening bracket makes the string invalid.',
    timeComplexity: 'O(N) — each bracket is processed once.',
    spaceComplexity: 'O(N) — stack storage in the worst case.'
  },
  {
    id: 3,
    title: 'First Non-Repeating Character',
    difficulty: 'Medium',
    roles: ['Frontend Developer', 'Full Stack Developer', 'Python Developer', 'Data Analyst'],
    description: 'Given a string, find the first character that appears exactly once. Print that character. If no such character exists, print -1. Input contains one line of text.',
    example: 'Input: swiss\nOutput: w',
    tests: [
      { input: 'swiss', expected: 'w' },
      { input: 'aabbcc', expected: '-1' },
      { input: 'leetcode', expected: 'l' }
    ],
    solution: {
      Python: 's = input().strip()\ncounts = {}\nfor ch in s:\n    counts[ch] = counts.get(ch, 0) + 1\nfor ch in s:\n    if counts[ch] == 1:\n        print(ch)\n        break\nelse:\n    print(-1)'
    },
    explanation: 'Count the frequency of every character in a first pass. In a second pass, scan the original string from left to right and return the first character whose frequency is one.',
    timeComplexity: 'O(N) — two linear traversals.',
    spaceComplexity: 'O(K) — frequency map, where K is the number of distinct characters.'
  },
  {
    id: 4,
    title: 'Merge Two Sorted Arrays',
    difficulty: 'Medium',
    roles: ['Frontend Developer', 'Full Stack Developer', 'Python Developer', 'Java Developer'],
    description: 'Given two sorted integer arrays, merge them into one sorted array without using a built-in sorting function. Input: N, N integers, M, M integers. Print the merged array separated by spaces.',
    example: 'Input:\n3\n1 3 5\n3\n2 4 6\nOutput: 1 2 3 4 5 6',
    tests: [
      { input: '3\n1 3 5\n3\n2 4 6', expected: '1 2 3 4 5 6' },
      { input: '2\n1 4\n3\n2 3 5', expected: '1 2 3 4 5' },
      { input: '0\n\n2\n1 2', expected: '1 2' }
    ],
    solution: {
      Python: 'n = int(input())\na = list(map(int, input().split())) if n else []\nm = int(input())\nb = list(map(int, input().split())) if m else []\ni = j = 0\nresult = []\nwhile i < n and j < m:\n    if a[i] <= b[j]:\n        result.append(a[i])\n        i += 1\n    else:\n        result.append(b[j])\n        j += 1\nresult.extend(a[i:])\nresult.extend(b[j:])\nprint(*result)'
    },
    explanation: 'Use two pointers, one for each sorted array. Compare the current values and append the smaller one. When one array is exhausted, append the remaining elements from the other array.',
    timeComplexity: 'O(N + M) — every element is visited once.',
    spaceComplexity: 'O(N + M) — merged output array.'
  },
  {
    id: 5,
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'Hard',
    roles: ['Frontend Developer', 'Full Stack Developer', 'Python Developer', 'Java Developer'],
    description: 'Given a string, find the length of its longest substring that contains no repeated characters. Input: one line of text. Output: one integer.',
    example: 'Input: abcabcbb\nOutput: 3',
    tests: [
      { input: 'abcabcbb', expected: '3' },
      { input: 'bbbbb', expected: '1' },
      { input: 'pwwkew', expected: '3' },
      { input: 'abcdef', expected: '6' }
    ],
    solution: {
      Python: 's = input().strip()\nlast_seen = {}\nleft = 0\nbest = 0\nfor right, ch in enumerate(s):\n    if ch in last_seen and last_seen[ch] >= left:\n        left = last_seen[ch] + 1\n    last_seen[ch] = right\n    best = max(best, right - left + 1)\nprint(best)'
    },
    explanation: 'Use a sliding window with left and right pointers. Track the last position of each character. When a repeated character appears inside the current window, move the left pointer just after its previous position.',
    timeComplexity: 'O(N) — each character is visited once.',
    spaceComplexity: 'O(K) — map of distinct characters.'
  },
  {
    id: 6,
    title: 'Group Anagrams',
    difficulty: 'Medium',
    roles: ['Full Stack Developer', 'Python Developer', 'Java Developer', 'Data Analyst'],
    description: 'Given N lowercase words, group words that are anagrams of each other. Sort the words inside each group and print each group on a separate line. Sort the groups alphabetically by their first word.',
    example: 'Input:\n6\neat tea tan ate nat bat\nOutput:\nate eat tea\nbat\ntan nat',
    tests: [
      { input: '6\neat tea tan ate nat bat', expected: 'ate eat tea\nbat\nnat tan' },
      { input: '3\nabc bca cab', expected: 'abc bca cab' },
      { input: '3\nab cd ba', expected: 'ab ba\ncd' }
    ],
    solution: {
      Python: 'n = int(input())\nwords = input().split()\ngroups = {}\nfor word in words:\n    key = \"\".join(sorted(word))\n    groups.setdefault(key, []).append(word)\nresult = [sorted(group) for group in groups.values()]\nresult.sort(key=lambda group: group[0])\nfor group in result:\n    print(\" \".join(group))'
    },
    explanation: 'Anagrams have the same sorted characters. Use the sorted word as a dictionary key and collect words with the same key. Sort each group and then sort the groups for deterministic output.',
    timeComplexity: 'O(N × K log K) — sorting each word of length K.',
    spaceComplexity: 'O(N × K) — storing the grouped words.'
  },
  {
    id: 7,
    title: 'Merge Overlapping Intervals',
    difficulty: 'Hard',
    roles: ['Full Stack Developer', 'Python Developer', 'Java Developer'],
    description: 'Given N intervals, merge all overlapping intervals. Input: N followed by N lines, each containing start and end. Print each merged interval on a separate line.',
    example: 'Input:\n4\n1 3\n2 6\n8 10\n15 18\nOutput:\n1 6\n8 10\n15 18',
    tests: [
      { input: '4\n1 3\n2 6\n8 10\n15 18', expected: '1 6\n8 10\n15 18' },
      { input: '2\n1 4\n4 5', expected: '1 5' },
      { input: '3\n1 2\n3 4\n5 6', expected: '1 2\n3 4\n5 6' }
    ],
    solution: {
      Python: 'n = int(input())\nintervals = [list(map(int, input().split())) for _ in range(n)]\nintervals.sort()\nmerged = []\nfor start, end in intervals:\n    if not merged or start > merged[-1][1]:\n        merged.append([start, end])\n    else:\n        merged[-1][1] = max(merged[-1][1], end)\nfor start, end in merged:\n    print(start, end)'
    },
    explanation: 'Sort intervals by starting point. Add an interval if it does not overlap the previous merged interval. Otherwise, extend the previous interval to the maximum ending point.',
    timeComplexity: 'O(N log N) — sorting dominates.',
    spaceComplexity: 'O(N) — merged interval storage.'
  },
  {
    id: 8,
    title: 'Top K Frequent Elements',
    difficulty: 'Hard',
    roles: ['Python Developer', 'Full Stack Developer', 'Data Analyst', 'AI Developer'],
    description: 'Given N integers and a value K, print the K most frequent elements. If frequencies tie, the smaller number comes first. Input: N, N integers, then K. Output: K integers separated by spaces.',
    example: 'Input:\n6\n1 1 1 2 2 3\n2\nOutput: 1 2',
    tests: [
      { input: '6\n1 1 1 2 2 3\n2', expected: '1 2' },
      { input: '5\n4 4 3 3 2\n2', expected: '3 4' },
      { input: '4\n5 5 6 6\n1', expected: '5' }
    ],
    solution: {
      Python: 'n = int(input())\nnums = list(map(int, input().split()))\nk = int(input())\ncounts = {}\nfor value in nums:\n    counts[value] = counts.get(value, 0) + 1\nanswer = sorted(counts, key=lambda x: (-counts[x], x))[:k]\nprint(*answer)'
    },
    explanation: 'Build a frequency map, then order distinct values by descending frequency. Use ascending numeric order as the tie-breaker and select the first K values.',
    timeComplexity: 'O(N + U log U) — counting plus sorting U unique values.',
    spaceComplexity: 'O(U) — frequency map.'
  },
  {
    id: 9,
    title: 'Product Inventory Aggregation',
    difficulty: 'Medium',
    roles: ['Full Stack Developer', 'Frontend Developer', 'Python Developer', 'Data Analyst'],
    description: 'A backend service receives product records containing product ID and quantity. Given N records, calculate the total quantity for each product ID. Print results sorted by product ID, one ID and total per line.',
    example: 'Input:\n4\nP101 5\nP102 3\nP101 7\nP103 2\nOutput:\nP101 12\nP102 3\nP103 2',
    tests: [
      { input: '4\nP101 5\nP102 3\nP101 7\nP103 2', expected: 'P101 12\nP102 3\nP103 2' },
      { input: '3\nA 1\nA 4\nB 2', expected: 'A 5\nB 2' },
      { input: '2\nX 0\nY 8', expected: 'X 0\nY 8' }
    ],
    solution: {
      Python: 'n = int(input())\ntotals = {}\nfor _ in range(n):\n    product_id, quantity = input().split()\n    totals[product_id] = totals.get(product_id, 0) + int(quantity)\nfor product_id in sorted(totals):\n    print(product_id, totals[product_id])'
    },
    explanation: 'Use a dictionary keyed by product ID. Add each incoming quantity to the existing total. Finally, sort the product IDs and print their aggregated quantities. This models a common backend data-processing task.',
    timeComplexity: 'O(N + U log U) — aggregation plus sorting U unique product IDs.',
    spaceComplexity: 'O(U) — one total per unique product.'
  }
]


function getStarter(problem, language) {
  if (typeof problem?.starter === 'string') return problem.starter
  if (problem?.starter?.[language]) return problem.starter[language]
  return languages[language]?.starter || ''
}

function InterviewPractice({ onScoreUpdate, onSessionsUpdate }) {
  const [role, setRole] = useState('Frontend Developer')
  const [level, setLevel] = useState('All')
  const [language, setLanguage] = useState('Python')
  const [problemIndex, setProblemIndex] = useState(0)
  const [questionDrafts, setQuestionDrafts] = useState({})
  const [questionReports, setQuestionReports] = useState([])
  const [selectedReportIndex, setSelectedReportIndex] = useState(0)
  const [code, setCode] = useState(getStarter(problems[0], 'Python'))
  const [customInput, setCustomInput] = useState('')
  const [output, setOutput] = useState('Your program output will appear here.')
  const [runLoading, setRunLoading] = useState(false)
  const [submitLoading, setSubmitLoading] = useState(false)
  const [generationLoading, setGenerationLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [started, setStarted] = useState(false)
  const [timeLeft, setTimeLeft] = useState(1800)
  const [filter, setFilter] = useState('All')
    const [domain, setDomain] = useState('Programming')
  const [technology, setTechnology] = useState('Python')
  const [interviewQuestions, setInterviewQuestions] = useState([])
  const [completedQuestions, setCompletedQuestions] = useState([])
  const [sessionComplete, setSessionComplete] = useState(false)
  const availableQuestions = getQuestionsForSelection(domain, technology)

  const filteredProblems = availableQuestions.filter((p) =>
    (filter === 'All' || p.difficulty === filter) &&
    (level === 'All' || p.difficulty === level)
  )

  const currentProblem =
    interviewQuestions[problemIndex] ||
    filteredProblems[problemIndex] ||
    problems[problemIndex]

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('aptoryx_coding_interview_history') || '[]')
      setHistory(saved)
    } catch {
      setHistory([])
    }
  }, [])

useEffect(() => {
  onSessionsUpdate?.(history.length)

  if (history.length) {
    onScoreUpdate?.(Number(history[0].score || 0))
  } else {
    onScoreUpdate?.(null)
  }
}, [history, onScoreUpdate, onSessionsUpdate])


  useEffect(() => {
    if (!started || timeLeft <= 0) return
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000)
    return () => clearTimeout(timer)
  }, [started, timeLeft])

  useEffect(() => {
    if (started && timeLeft === 0) {
      finishInterview()
    }
  }, [timeLeft, started])

  function chooseProblem(index) {
    const selectedProblem = interviewQuestions[index]
    if (!selectedProblem) return

    setProblemIndex(index)
    setCode(getStarter(selectedProblem, technology))
    setOutput('Your program output will appear here.')
    setResult(null)
    setCustomInput('')
  }

  function changeLanguage(value) {
    setLanguage(value)
    setTechnology(value)
    setCode(getStarter(currentProblem, value))
    setResult(null)
    setOutput('Technology changed. Run your code to see output.')
  }

  async function runCode() {
    setRunLoading(true)
    setOutput('Running your code...')
    try {
      const response = await fetch(`${API_URL}/execute-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          version: languages[language].version,
          code,
          stdin: customInput
        })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || data.error || 'Execution failed')
      const text = [data.stdout, data.stderr ? `Error:\n${data.stderr}` : ''].filter(Boolean).join('\n')
      setOutput(text || (data.exit_code === 0 ? 'Program executed successfully. No output.' : 'Program produced no output.'))
    } catch (error) {
      setOutput(`Execution error: ${error.message}`)
    } finally {
      setRunLoading(false)
    }
  }


async function submitSolution() {
  setSubmitLoading(true)
  setResult(null)

  try {
    const reports = []
    let totalPassed = 0
    let totalTests = 0

    for (let index = 0; index < interviewQuestions.length; index++) {
      const problem = interviewQuestions[index]
      const draft = questionDrafts[index]
      const studentCode = index === problemIndex ? code : (draft?.code || getStarter(problem, technology))
      const studentInput = index === problemIndex ? customInput : (draft?.customInput || '')

      const sharedTests = problem?.test_cases?.length
        ? problem.test_cases.map(test => ({
            input: test.stdin ?? '',
            expected: String(test.expected_output ?? '').trim()
          }))
        : (testCasesByProblem[problem?.title] || []).map(test => ({
            input: test.stdin ?? '',
            expected: String(test.expected_output ?? '').trim()
          }))

      const testResults = []

      for (let i = 0; i < sharedTests.length; i++) {
        const test = sharedTests[i]

        const response = await fetch(`${API_URL}/execute-code`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            language,
            version: languages[language].version,
            code: studentCode,
            stdin: test.input
          })
        })

        const data = await response.json()
        if (!response.ok) {
          throw new Error(data.detail || data.error || 'Test execution failed')
        }

        const actual = (data.stdout || '').trim()
        const expected = test.expected

        testResults.push({
          number: i + 1,
          passed: data.exit_code === 0 && actual === expected,
          expected,
          actual: actual || '(No output)'
        })
      }

      const passed = testResults.filter(test => test.passed).length

      let aiEvaluation = null

      try {
        const aiResponse = await fetch(`${API_URL}/evaluate-coding-interview`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            domain,
            technology,
            question: [
              problem.title,
              problem.description || '',
              problem.statement || ''
            ].filter(Boolean).join('\n'),
            language,
            code: studentCode
          })
        })

        const aiData = await aiResponse.json()

        if (aiResponse.ok) {
          aiEvaluation = aiData.evaluation
        } else {
          console.warn('AI evaluation failed:', aiData.detail)
        }
      } catch (aiError) {
        console.warn('AI evaluation unavailable:', aiError.message)
      }

      const score = testResults.length
        ? Math.round((passed / testResults.length) * 100)
        : 0

      totalPassed += passed
      totalTests += testResults.length

      const solutionLanguage = problem.solution?.[language] ? language : 'Python'

      reports.push({
        questionNumber: index + 1,
        title: problem.title,
        difficulty: problem.difficulty,
        studentCode,
        studentInput,
        language,
        score,
        passed,
        total: testResults.length,
        tests: testResults,

        aiStatus: aiEvaluation?.status || 'Not Evaluated',
        aiFeedback: aiEvaluation?.feedback || 'AI evaluation unavailable.',
        mistakes: aiEvaluation?.mistakes || [],
        lineFeedback: aiEvaluation?.line_feedback || [],
        solution: aiEvaluation?.correct_solution || problem.solution?.[solutionLanguage] || 'Reference solution unavailable.',
        solutionLanguage,
        explanation: aiEvaluation?.explanation || problem.explanation || '',
        timeComplexity: aiEvaluation?.time_complexity || problem.timeComplexity || 'N/A',
        spaceComplexity: aiEvaluation?.space_complexity || problem.spaceComplexity || 'N/A'

      })
    }

    const overallScore = totalTests
      ? Math.round((totalPassed / totalTests) * 100)
      : 0
    onScoreUpdate?.(overallScore)
    setQuestionReports(reports)
    setSelectedReportIndex(0)
    setResult({
      score: overallScore,
      passed: totalPassed,
      total: totalTests,
      status: overallScore === 100 ? 'PASS' : 'COMPLETED',
      tests: []
    })

    setCompletedQuestions(reports.map(report => ({
      title: report.title,
      score: report.score,
      passed: report.passed,
      total: report.total
    })))

    const entry = {
      id: Date.now(),
      role,
      title: '15 Question Coding Interview',
      difficulty: level,
      language,
      score: overallScore,
      passed: totalPassed,
      total: totalTests,
      date: new Date().toLocaleString()
    }

    const updated = [entry, ...history]
    setHistory(updated)
    localStorage.setItem(
      'aptoryx_coding_interview_history',
      JSON.stringify(updated)
    )

    setOutput(
      `Interview completed.\nQuestions: ${reports.length}/15\nPassed tests: ${totalPassed}/${totalTests}\nOverall score: ${overallScore}%`
    )

    setStarted(false)
    setSessionComplete(true)

  } catch (error) {
    setOutput(`Submission error: ${error.message}`)
  } finally {
    setSubmitLoading(false)
  }
}

function goToNextQuestion() {
  if (problemIndex >= interviewQuestions.length - 1) {
    return
  }

  const nextIndex = problemIndex + 1
  const nextProblem = interviewQuestions[nextIndex]

  setQuestionDrafts(previous => ({
    ...previous,
    [problemIndex]: {
      code,
      customInput
    }
  }))

  const savedDraft = questionDrafts[nextIndex]

  setProblemIndex(nextIndex)
  setTimeLeft(1200)
  setStarted(true)
  setCode(savedDraft?.code || getStarter(nextProblem, technology))
  setCustomInput(savedDraft?.customInput || '')
  setOutput('Your program output will appear here.')
  setResult(null)
}

function goToPreviousQuestion() {
  if (problemIndex <= 0) return

  const previousIndex = problemIndex - 1
  const previousProblem = interviewQuestions[previousIndex]

  setQuestionDrafts(previous => ({
    ...previous,
    [problemIndex]: {
      code,
      customInput
    }
  }))

  const savedDraft = questionDrafts[previousIndex]

  setProblemIndex(previousIndex)
  setTimeLeft(1200)
  setCode(savedDraft?.code || getStarter(previousProblem, technology))
  setCustomInput(savedDraft?.customInput || '')
  setOutput('Your program output will appear here.')
  setResult(null)
}
function finishInterview() {
  setStarted(false)
  setSessionComplete(false)
  setTimeLeft(0)
  setOutput('Interview session ended.')
}


async function startInterview() {
  setGenerationLoading(true)
  setStarted(true)
  await new Promise(resolve => setTimeout(resolve, 0))
  setInterviewQuestions([])
  setProblemIndex(0)
  setOutput('Generating your 15 AI interview questions...')
  setResult(null)
  setSessionComplete(false)

  try {
    const response = await fetch(`${API_URL}/generate-coding-interview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ domain, technology, difficulty: level })
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Question generation failed')
    }

    if (!data.questions || data.questions.length !== 15) {
      throw new Error('AI did not generate exactly 15 questions.')
    }

    const questions = data.questions.map((question, index) => ({
      ...question,
      id: index + 1,
      starter: question.starter_code || '',
      solution: {
        [technology]: question.reference_solution || ''
      },
      explanation: question.explanation || '',
      timeComplexity: question.time_complexity || 'N/A',
      spaceComplexity: question.space_complexity || 'N/A'
    }))

    setInterviewQuestions(questions)
    setCompletedQuestions([])
    setQuestionDrafts({})
    setQuestionReports([])
    setSelectedReportIndex(0)
    setProblemIndex(0)
    setCode(getStarter(questions[0], technology))
    setCustomInput('')
    setOutput('15 AI-generated questions are ready. Good luck!')
    setTimeLeft(1800)

  } catch (error) {
    setStarted(false)
    setOutput(`Generation error: ${error.message}`)
  } finally {
    setGenerationLoading(false)
  }
}

  const timeDisplay = `${Math.floor(timeLeft / 60).toString().padStart(2, '0')}:${(timeLeft % 60).toString().padStart(2, '0')}`

  return (
    <div className="coding-interview-page">
      <header className="coding-interview-header">
        <div className="coding-interview-stat">

<strong>
  {sessionComplete
    ? 15
    : started && interviewQuestions.length > 0
      ? problemIndex + 1
      : 0}
</strong>
<span>Completed Submissions</span>

        </div>
      </header>
      <section className="coding-interview-setup">
        <div>
          <label>Domain</label>
          <select
            value={domain}
            disabled={started}
            onChange={(e) => {
              const value = e.target.value
              const firstTechnology = interviewDomains[value][0]
              setDomain(value)
              setTechnology(firstTechnology)
              setLanguage(firstTechnology)
            }}
          >
            {Object.keys(interviewDomains).map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>

        <div>
          <label>Technology</label>
          <select
            value={technology}
            disabled={started}
            onChange={(e) => changeLanguage(e.target.value)}
          >
            {interviewDomains[domain].map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>
        <div>
          <label>Difficulty</label>
          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            {['All', 'Easy', 'Medium', 'Hard'].map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>

        {sessionComplete ? (
          <button
            className="coding-interview-start"
            disabled
          >
            ✓ Interview Completed
          </button>
        ) : !started && (
          <button
            className="coding-interview-start"
            onClick={startInterview}
            disabled={generationLoading}
          >
            {generationLoading ? 'Generating Questions...' : 'Start Interview'}
          </button>
        )}
      </section>
      {sessionComplete && questionReports.length > 0 && (
        <section className="coding-interview-performance">
          <h2>Interview Performance Report</h2>

          <div className="coding-interview-performance-summary">
            <div>
              <span>Overall Score</span>
              <strong>{result?.score ?? 0}%</strong>
            </div>
            <div>
              <span>Questions Completed</span>
              <strong>{questionReports.length}/15</strong>
            </div>
            <div>
              <span>Test Cases Passed</span>
              <strong>{result?.passed ?? 0}/{result?.total ?? 0}</strong>
            </div>
          </div>

          <div className="coding-interview-report-layout">
            <div className="coding-interview-report-list">
              <h3>Question-wise Performance</h3>

              {questionReports.map((report, index) => (
                <button
                  key={report.questionNumber}
                  className={
                    selectedReportIndex === index
                      ? 'coding-interview-report-item active'
                      : 'coding-interview-report-item'
                  }
                  onClick={() => setSelectedReportIndex(index)}
                >
                  <span>
                    Q{report.questionNumber}. {report.title}
                  </span>
                  <strong>{report.score}%</strong>
                </button>
              ))}
            </div>

            {questionReports[selectedReportIndex] && (
              <div className="coding-interview-report-detail">
                <h3>
                  Question {questionReports[selectedReportIndex].questionNumber}: {questionReports[selectedReportIndex].title}
                </h3>

                <p>
                  Score: {questionReports[selectedReportIndex].score}% ·
                  Passed: {questionReports[selectedReportIndex].passed}/
                  {questionReports[selectedReportIndex].total}
                </p>


<h4>Your Submitted Code</h4>
<pre className="coding-interview-submitted-code">
  <code>
    {questionReports[selectedReportIndex].studentCode.split('\n').map((line, index) => {
      const lineNumber = index + 1
      const feedback = questionReports[selectedReportIndex].lineFeedback?.find(
        item => Number(item.line_number) === lineNumber
      )

      return (
        <span key={index}>
          <span className={feedback ? 'incorrect-code-line' : ''}>
            {`${String(lineNumber).padStart(2, ' ')} | ${line}`}
          </span>
          {'\n'}
          {feedback && (
            <span className="code-line-issue">
              {`   ⚠ ${feedback.issue}`}
              {'\n'}
            </span>
          )}
        </span>
      )
    })}
  </code>
</pre>

                <h4>Test Case Results</h4>
                {questionReports[selectedReportIndex].tests.map(test => (
                  <div className="coding-interview-test" key={test.number}>
                    <strong className={test.passed ? 'test-passed' : 'test-failed'}>
                      {test.passed ? '✓ PASS' : '✕ FAILED'} — Test {test.number}
                    </strong>
                    {!test.passed && (
                      <div>
                        <p>Expected: <code>{test.expected}</code></p>
                        <p>Actual: <code>{test.actual}</code></p>
                      </div>
                    )}
                  </div>
                ))}

                <h4>Correct Reference Solution ({questionReports[selectedReportIndex].solutionLanguage})</h4>
                <pre>{questionReports[selectedReportIndex].solution}</pre>


<h4>AI Evaluation</h4>
<p>
  Status: {questionReports[selectedReportIndex].aiStatus}
</p>
<p>
  {questionReports[selectedReportIndex].aiFeedback}
</p>

{questionReports[selectedReportIndex].mistakes?.length > 0 && (
  <>
    <h4>Identified Mistakes</h4>
    <ul>
      {questionReports[selectedReportIndex].mistakes.map((mistake, index) => (
        <li key={index}>{mistake}</li>
      ))}
    </ul>
  </>
)}

<h4>Corrected Reference Solution</h4>
<pre>
  {questionReports[selectedReportIndex].solution}
</pre>

<h4>Solution Explanation</h4>
<p>{questionReports[selectedReportIndex].explanation}</p>


                <h4>Complexity Analysis</h4>
                <p>Time: {questionReports[selectedReportIndex].timeComplexity}</p>
                <p>Space: {questionReports[selectedReportIndex].spaceComplexity}</p>
              </div>
            )}
          </div>
        </section>
      )}
      {started && generationLoading ? (

<div className="coding-interview-loading">
  <div className="ai-loading-icon">✦</div>

  <span className="ai-loading-tag">APTORYX AI</span>

  <h2>Preparing Your Interview</h2>

  <p>Our AI is creating 15 personalized coding challenges for you.</p>

  <div className="ai-loading-dots">
    <span></span>
    <span></span>
    <span></span>
  </div>

  <small>GENERATING QUESTIONS · PLEASE WAIT</small>
</div>

) : started && (
        <>
          <section className="coding-interview-toolbar">
        <div>
          <h2>Technical Interview Questions</h2>
          <p>{filteredProblems.length} professional interview questions available</p>
        </div>
      </section>
      <div className="coding-interview-layout">
        <main className="coding-interview-workspace">
          <div className="coding-interview-problem">
            <div className="coding-interview-problem-title">
              <div>
                <span className={`difficulty-${currentProblem.difficulty.toLowerCase()}`}>{currentProblem.difficulty}</span>
                <h2>{currentProblem.title}</h2>
              </div>
              {(
                <div className="coding-interview-timer">
                  <span>TIME LEFT</span>
                  <strong>{timeDisplay}</strong>
                </div>
              )}
            </div>
            <p>{currentProblem.description}</p>
            <pre>{currentProblem.example}</pre>
            <div className="coding-interview-session-actions">
              <button className="coding-interview-end" onClick={finishInterview}>
                End Interview
              </button>
              <span>20-minute professional coding interview</span>
            </div>
          </div>

          <div className="coding-interview-editor-heading">
            <strong>Code Editor</strong>
            <span>{language}</span>
          </div>
          <textarea
            className="coding-interview-editor"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck="false"
            aria-label="Coding interview code editor"
          />

          <div className="coding-interview-input">
            <label>Custom Input (stdin)</label>
            <textarea value={customInput} onChange={(e) => setCustomInput(e.target.value)} placeholder="Enter your input here..." />
          </div>

<div className="coding-interview-actions">
  <button
    onClick={runCode}
    disabled={runLoading || submitLoading}
  >
    {runLoading ? 'Running...' : '▶ Run Code'}
  </button>

  <button
    className="coding-interview-previous"
    onClick={goToPreviousQuestion}
    disabled={problemIndex === 0}
  >
    ← Previous Question
  </button>

  {problemIndex < 14 ? (
    <button
      className="coding-interview-next"
      onClick={goToNextQuestion}
    >
      Next Question →
    </button>
  ) : (
    <button
      className="coding-interview-submit-final"
      onClick={submitSolution}
      disabled={submitLoading || runLoading}
    >
      {submitLoading ? 'Testing...' : '✓ Submit Solution'}
    </button>
  )}
</div>

          <div className="coding-interview-output">
            <h3>Program Output</h3>
            <pre>{output}</pre>
          </div>

          {result && (
            <div className="coding-interview-results">
              <h3>Submission Result — {result.status}</h3>
              <p>{result.passed} of {result.total} test cases passed · Score: {result.score}%</p>

              {result.tests.map((test) => (
                <div className="coding-interview-test" key={test.number}>
                  <strong className={test.passed ? 'test-passed' : 'test-failed'}>
                    {test.passed ? '✓ PASS' : '✕ FAILED'} — Test {test.number}
                  </strong>
                  {!test.passed && (
                    <div>
                      <p>Expected output: <code>{test.expected}</code></p>
                      <p>Your output: <code>{test.actual}</code></p>
                    </div>
                  )}
                </div>
              ))}

              <div className="coding-interview-explanation">
                <h3>Correct Reference Solution ({result.solutionLanguage})</h3>
                <pre>{result.solution}</pre>

                <h3>Solution Explanation</h3>
                <p>{result.explanation}</p>

                <h3>Complexity Analysis</h3>
                <p><strong>Time Complexity:</strong> {result.timeComplexity}</p>
                <p><strong>Space Complexity:</strong> {result.spaceComplexity}</p>
              </div>
            </div>
          )}
        </main>
      </div>

{sessionComplete && (
  <section className="coding-interview-history">
    <div>
      <h2>Submission History</h2>
      <p>Your coding interview performance</p>
    </div>

    {history.length === 0 ? (
      <p className="coding-interview-empty">
        No submissions yet.
      </p>
    ) : (
      history.slice(0, 10).map((item) => (
        <div className="coding-interview-history-item" key={item.id}>
          <div>
            <strong>{item.title}</strong>
            <span>{item.role} · {item.language} · {item.date}</span>
          </div>
          <strong>{item.score}%</strong>
        </div>
      ))
    )}
  </section>
)}

              </>
      )}
    </div>
  )
}

export default InterviewPractice
