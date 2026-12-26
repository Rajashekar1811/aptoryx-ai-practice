
import { useState, useEffect } from 'react'
import './CodingPractice.css'

const codingCategories = [
  {
    id: 'programming',
    name: 'Programming',
    icon: '💻',
    description: 'Practice popular programming languages',
    languages: ['C', 'C++', 'Python', 'Java', 'JavaScript', 'C#', 'Go', 'Rust', 'PHP']
  },
  {
    id: 'embedded',
    name: 'Embedded Systems & IoT',
    icon: '🔌',
    description: 'Build embedded and microcontroller projects',
    languages: ['Arduino C++', 'Embedded C', 'ESP32', 'ESP8266', 'MicroPython', 'Raspberry Pi']
  },
  {
    id: 'vlsi',
    name: 'VLSI & Digital Design',
    icon: '⚡',
    description: 'Practice hardware description languages',
    languages: ['Verilog', 'SystemVerilog', 'VHDL', 'RTL Design', 'Testbench']
  },
  {
    id: 'web',
    name: 'Web Development',
    icon: '🌐',
    description: 'Build websites and applications',
    languages: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Node.js', 'SQL']
  },
  {
    id: 'aiml',
    name: 'AI & Machine Learning',
    icon: '🤖',
    description: 'Explore artificial intelligence',
    languages: ['Python', 'NumPy', 'Pandas', 'Machine Learning', 'Deep Learning']
  },
  {
    id: 'engineering',
    name: 'Engineering & Simulation',
    icon: '📐',
    description: 'Practice engineering calculations and simulations',
    languages: ['MATLAB', 'GNU Octave', 'Signal Processing', 'Control Systems', 'DSP']
  },
  {
    id: 'robotics',
    name: 'Robotics & Automation',
    icon: '🦾',
    description: 'Learn robotics and automation programming',
    languages: ['ROS', 'Python Robotics', 'PLC', 'Structured Text']
  }
]


const problemsByCategory = {
  programming: [
    {
      id: 1,
      title: 'Two Sum',
      difficulty: 'Easy',
      topic: 'Arrays',
      description: 'Find two numbers whose sum equals the target.',
      example: 'Input: [2,7,11,15], target: 9\nOutput: [0,1]',
      starter: `n = int(input())
nums = list(map(int, input().split()))
target = int(input())

seen = {}

for i, num in enumerate(nums):
    complement = target - num

    if complement in seen:
        print(seen[complement], i)
        break

    seen[num] = i`
    },
    {
      id: 2,
      title: 'Reverse a String',
      difficulty: 'Easy',
      topic: 'Strings',
      description: 'Reverse the given string.',
      example: 'Input: "hello"\nOutput: "olleh"',
      starter: `def reverse_string(s):
    return s[::-1]

s = input()
print(reverse_string(s))`
    }
  ],

  embedded: [
    {
      id: 101,
      title: 'LED Blink',
      difficulty: 'Easy',
      topic: 'Arduino',
      description: 'Write an Arduino program to blink an LED connected to digital pin 13.',
      example: 'LED ON for 1 second\nLED OFF for 1 second',
      starter: `void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  // Write your code here
}`
    },
        {
      id: 102,
      title: 'Read Sensor Value',
      difficulty: 'Easy',
      topic: 'Arduino Sensors',
      description: 'Read an analog sensor value from pin A0 and print it to Serial Monitor.',
      example: 'Output: Sensor Value: 512',
      starter: `void setup() {
  Serial.begin(9600);
}

void loop() {
  int sensorValue = analogRead(0);

  Serial.print("Sensor Value: ");
  Serial.println(sensorValue);
}`
    }
  ],

  vlsi: [
    {
      id: 201,
      title: 'AND Gate',
      difficulty: 'Easy',
      topic: 'Verilog',
      description: 'Design a 2-input AND gate using Verilog.',
      example: 'A=1, B=1 -> Y=1',
     starter: `module and_gate(input A, B, output Y);
assign Y = A & B;
endmodule`
    },
    {
      id: 202,
      title: 'Half Adder',
      difficulty: 'Easy',
      topic: 'Verilog',
      description: 'Design a half adder with Sum and Carry outputs.',
      example: 'A=1, B=1 -> Sum=0, Carry=1',
      starter: `module half_adder(input A, B, output Sum, Carry);
assign Sum = A ^ B;
assign Carry = A & B;
endmodule`
    },
    {
      id: 203,
      title: 'OR Gate',
      difficulty: 'Easy',
      topic: 'Verilog',
      description: 'Design a 2-input OR gate.',
      example: 'A=0, B=1 -> Y=1',
      starter: `module or_gate(input A, B, output Y);
assign Y = A | B;
endmodule`
    },
    {
      id: 204,
      title: 'NOT Gate',
      difficulty: 'Easy',
      topic: 'Verilog',
      description: 'Design a NOT gate.',
      example: 'A=0 -> Y=1',
      starter: `module not_gate(input A, output Y);
assign Y = ~A;
endmodule`
    },
    {
      id: 205,
      title: 'NAND Gate',
      difficulty: 'Easy',
      topic: 'Verilog',
      description: 'Design a 2-input NAND gate.',
      example: 'A=1, B=1 -> Y=0',
      starter: `module nand_gate(input A, B, output Y);
assign Y = ~(A & B);
endmodule`
    },
    {
      id: 206,
      title: 'NOR Gate',
      difficulty: 'Easy',
      topic: 'Verilog',
      description: 'Design a 2-input NOR gate.',
      example: 'A=0, B=0 -> Y=1',
      starter: `module nor_gate(input A, B, output Y);
assign Y = ~(A | B);
endmodule`
    },
    {
      id: 207,
      title: 'XOR Gate',
      difficulty: 'Easy',
      topic: 'Verilog',
      description: 'Design a 2-input XOR gate.',
      example: 'A=1, B=0 -> Y=1',
      starter: `module xor_gate(input A, B, output Y);
assign Y = A ^ B;
endmodule`
    },
    {
      id: 208,
      title: 'XNOR Gate',
      difficulty: 'Easy',
      topic: 'Verilog',
      description: 'Design a 2-input XNOR gate.',
      example: 'A=1, B=1 -> Y=1',
      starter: `module xnor_gate(input A, B, output Y);
assign Y = ~(A ^ B);
endmodule`
    },
    {
      id: 209,
      title: '2:1 Multiplexer',
      difficulty: 'Medium',
      topic: 'Verilog',
      description: 'Design a 2:1 multiplexer using a select line.',
      example: 'S=0 -> Y=A; S=1 -> Y=B',
      starter: `module mux2(input A, B, S, output Y);
assign Y = S ? B : A;
endmodule`
    },
    {
      id: 210,
      title: '1:4 Demultiplexer',
      difficulty: 'Medium',
      topic: 'Verilog',
      description: 'Design a 1:4 demultiplexer.',
      example: 'D=1, S=10 -> Y2=1',
      starter: `module demux1to4(input D, input [1:0] S, output reg [3:0] Y);
always @(*) begin
Y = 4'b0000;
Y[S] = D;
end
endmodule`
    },
    {
      id: 211,
      title: 'Full Adder',
      difficulty: 'Medium',
      topic: 'Verilog',
      description: 'Design a full adder with carry input.',
      example: 'A=1, B=1, Cin=1 -> Sum=1, Cout=1',
      starter: `module full_adder(input A, B, Cin, output Sum, Cout);
assign Sum = A ^ B ^ Cin;
assign Cout = (A & B) | (B & Cin) | (A & Cin);
endmodule`
    },
    {
      id: 212,
      title: 'Half Subtractor',
      difficulty: 'Medium',
      topic: 'Verilog',
      description: 'Design a half subtractor.',
      example: 'A=0, B=1 -> Diff=1, Borrow=1',
      starter: `module half_subtractor(input A, B, output Diff, Borrow);
assign Diff = A ^ B;
assign Borrow = ~A & B;
endmodule`
    },
    {
      id: 213,
      title: 'Full Subtractor',
      difficulty: 'Medium',
      topic: 'Verilog',
      description: 'Design a full subtractor with borrow input.',
      example: 'A=0, B=1, Bin=1 -> Diff=0, Bout=1',
      starter: `module full_subtractor(input A, B, Bin, output Diff, Bout);
assign Diff = A ^ B ^ Bin;
assign Bout = (~A & B) | (~(A ^ B) & Bin);
endmodule`
    },
    {
      id: 214,
      title: '4-bit Adder',
      difficulty: 'Medium',
      topic: 'Verilog',
      description: 'Design a 4-bit binary adder.',
      example: 'A=0011, B=0001 -> Sum=0100',
      starter: `module adder4(input [3:0] A, B, output [4:0] Sum);
assign Sum = A + B;
endmodule`
    },
    {
      id: 215,
      title: '4:1 Multiplexer',
      difficulty: 'Hard',
      topic: 'Verilog',
      description: 'Design a 4:1 multiplexer.',
      example: 'S=10 -> Y=D2',
      starter: `module mux4(input [3:0] D, input [1:0] S, output Y);
assign Y = D[S];
endmodule`
    },
    {
      id: 216,
      title: '4-bit Counter',
      difficulty: 'Hard',
      topic: 'Verilog',
      description: 'Design a 4-bit up counter with reset.',
      example: 'Count: 0, 1, 2, 3...',
      starter: `module counter4(input clk, reset, output reg [3:0] count);
always @(posedge clk or posedge reset) begin
if (reset) count <= 0;
else count <= count + 1;
end
endmodule`
    },
    {
      id: 217,
      title: 'Shift Register',
      difficulty: 'Hard',
      topic: 'Verilog',
      description: 'Design a 4-bit serial-in shift register.',
      example: 'Serial input shifts through four bits.',
     starter: `module shift_register(input clk, reset, serial_in, output reg [3:0] Q);
always @(posedge clk or posedge reset) begin
if (reset) Q <= 4'b0000;
else Q <= {Q[2:0], serial_in};
end
endmodule`
    },
   {
  id: 218,
  title: '4-bit ALU',
  difficulty: 'Hard',
  topic: 'Verilog',
  description: 'Design a 4-bit ALU supporting addition, subtraction, AND and OR operations.',
  example: 'Sel=00: Add | Sel=01: Subtract | Sel=10: AND | Sel=11: OR',
  starter: `module alu4(
    input [3:0] A,
    input [3:0] B,
    input [1:0] Sel,
    output reg [4:0] Y
);

always @(*) begin
    case (Sel)
        2'b00: Y = A + B;
        2'b01: Y = A - B;
        2'b10: Y = {1'b0, (A & B)};
        2'b11: Y = {1'b0, (A | B)};
        default: Y = 5'b00000;
    endcase
end

endmodule`
}
  ],


  web: [
    {
      id: 301,
      title: 'Create a Web Page',
      difficulty: 'Easy',
      topic: 'HTML',
      description: 'Create a simple HTML page with a heading and paragraph.',
      example: 'Output: A heading and welcome paragraph',
      starter: `<!DOCTYPE html>
<html>
<head>
  <title>My Page</title>
</head>
<body>
  <!-- Write your HTML here -->
</body>
</html>`
    }
  ],

  aiml: [
    {
      id: 401,
      title: 'Array Operations',
      difficulty: 'Easy',
      topic: 'Python / NumPy',
      description: 'Create a NumPy array and calculate its sum.',
      example: 'Input: [1,2,3,4]\nOutput: 10',
      starter: `import numpy as np

numbers = np.array([1, 2, 3, 4])

# Calculate the sum`
    }
  ],

  engineering: [
    {
      id: 501,
      title: 'Signal Generation',
      difficulty: 'Easy',
      topic: 'MATLAB / Octave',
      description: 'Generate a sine wave using MATLAB or GNU Octave.',
      example: 'Generate a sine wave from 0 to 2*pi',
      starter: `t = 0:0.01:2*pi;

% Generate a sine wave
% Plot the signal`
    }
  ],

  robotics: [
    {
      id: 601,
      title: 'Robot Movement',
      difficulty: 'Easy',
      topic: 'Python Robotics',
      description: 'Write a basic Python function to move a robot forward.',
      example: 'Output: Robot moving forward',
      starter: `def move_forward():
    print("Robot moving forward")

# Call the function`
    }
  ]
}

const testCasesByProblem = {
  'Two Sum': [
    { stdin: '4\n2 7 11 15\n9', expected_output: '0 1' },
    { stdin: '3\n3 2 4\n6', expected_output: '1 2' },
    { stdin: '4\n3 3 5 8\n6', expected_output: '0 1' }
  ],

  'Reverse a String': [
    { stdin: 'hello', expected_output: 'olleh' },
    { stdin: 'APTORYX', expected_output: 'XYROTPA' },
    { stdin: 'world', expected_output: 'dlrow' }
  ],

  'LED Blink': [
    {
      stdin: '',
      expected_output: 'Arduino Pin 13 configured as OUTPUT\nArduino Serial started at 9600 baud\nLED Blink Test Started\nDigital Pin 13: HIGH (ON)\nDelay: 1000 ms\nDigital Pin 13: LOW (OFF)\nDelay: 1000 ms'
    }
  ],

  'Read Sensor Value': [
    {
      stdin: '',
      expected_output: 'Arduino Serial started at 9600 baud\nReading Analog Pin 0\nSensor Value: 512'
    }
  ],

  'Create a Web Page': [
    { stdin: '', expected_output: 'Web page validation passed' }
  ],

  'Array Operations': [
    { stdin: '', expected_output: '10' }
  ],

  'Signal Generation': [
    { stdin: '', expected_output: 'Signal generated successfully' }
  ],

  'Robot Movement': [
    { stdin: '', expected_output: 'Robot moving forward' }
  ]
}

function CodingPractice() {
  const [selectedProblem, setSelectedProblem] = useState(
    problemsByCategory.programming[0]
    )
  const [language, setLanguage] = useState('Python')
  const [code, setCode] = useState(
  problemsByCategory.programming[0].starter
)
const [customInput, setCustomInput] = useState('')
  const [difficulty, setDifficulty] = useState('All')
  const [output, setOutput] = useState('Your output will appear here...')
  const [solved, setSolved] = useState(() => {
  const savedSolved = localStorage.getItem('aptoryx_solved_problems')
  return savedSolved ? JSON.parse(savedSolved) : []
})
useEffect(() => {
  localStorage.setItem('aptoryx_solved_problems', JSON.stringify(solved))
}, [solved])
  const [submissionResult, setSubmissionResult] = useState(null)
  const [showTestCases, setShowTestCases] = useState(false)
const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('programming')
 const [selectedLanguage, setSelectedLanguage] = useState('Python')
 console.log('Selected Language:', selectedLanguage)
 const activeCategory =
  codingCategories.find(category => category.id === selectedCategory) ||
  codingCategories[0]
  const totalProblems = Object.values(problemsByCategory).reduce(
  (total, categoryProblems) => total + categoryProblems.length,
  0
)
  const activeProblems = problemsByCategory[selectedCategory] || []
   const filteredProblems = activeProblems.filter(problem =>
    difficulty === 'All' || problem.difficulty === difficulty
    )

  
const getStarterCode = (problem, selectedLang) => {
  const templates = {
    Python: 'def solution():\n    # Write your code here\n    pass',
    'C': '#include <stdio.h>\n\nint main() {\n    // Write your code here\n    return 0;\n}',
    'C++': '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your code here\n    return 0;\n}',
    Java: 'public class Main {\n    public static void main(String[] args) {\n        // Write your code here\n    }\n}',
    JavaScript: 'function solution() {\n  // Write your code here\n}\n\nsolution();',
    'Arduino C++': 'void setup() {\n  // Initialize your hardware\n}\n\nvoid loop() {\n  // Write your code here\n}',
    'Embedded C': '#include <stdint.h>\n\nint main(void) {\n    // Embedded program\n    while (1) {\n    }\n    return 0;\n}',
    ESP32: 'void setup() {\n  Serial.begin(115200);\n}\n\nvoid loop() {\n  // ESP32 code\n}',
    ESP8266: 'void setup() {\n  Serial.begin(115200);\n}\n\nvoid loop() {\n  // ESP8266 code\n}',
    MicroPython: 'from machine import Pin\nimport time\n\n# Write your code here',
    Verilog: 'module design(\n  input A,\n  input B,\n  output Y\n);\n\n  // Write your logic here\n\nendmodule',
    SystemVerilog: 'module design(\n  input logic A,\n  input logic B,\n  output logic Y\n);\n\n  // Write your logic here\n\nendmodule',
    VHDL: 'library IEEE;\nuse IEEE.STD_LOGIC_1164.ALL;\n\nentity design is\n  Port ( A : in STD_LOGIC;\n         Y : out STD_LOGIC);\nend design;\n\narchitecture Behavioral of design is\nbegin\n  -- Write your logic here\nend Behavioral;',
    HTML: '<!DOCTYPE html>\n<html>\n<head>\n  <title>My Page</title>\n</head>\n<body>\n  <!-- Write HTML here -->\n</body>\n</html>',
    CSS: '/* Write your CSS here */\nbody {\n  margin: 0;\n}',
    React: 'function App() {\n  return <h1>Hello World</h1>;\n}\n\nexport default App;',
    TypeScript: 'function solution(): void {\n  // Write your code here\n}',
    MATLAB: 't = 0:0.01:2*pi;\n\n% Write MATLAB code here\nplot(t, sin(t));',
    'GNU Octave': 't = 0:0.01:2*pi;\n\n% Write Octave code here\nplot(t, sin(t));',
    ROS: 'import rospy\n\n# Write your ROS node here',
    PLC: 'PROGRAM Main\nVAR\n    (* Declare variables *)\nEND_VAR\n\n(* Write PLC logic *)\nEND_PROGRAM'
  }


const problemLanguages = {
  'Two Sum': 'Python',
  'Reverse a String': 'Python',
  'LED Blink': 'Arduino C++',
  'Read Sensor Value': 'Arduino C++',

  'AND Gate': 'Verilog',
  'Half Adder': 'Verilog',
  'OR Gate': 'Verilog',
  'NOT Gate': 'Verilog',
  'NAND Gate': 'Verilog',
  'NOR Gate': 'Verilog',
  'XOR Gate': 'Verilog',
  'XNOR Gate': 'Verilog',
  '2:1 Multiplexer': 'Verilog',
  '1:4 Demultiplexer': 'Verilog',
  'Full Adder': 'Verilog',
  'Half Subtractor': 'Verilog',
  'Full Subtractor': 'Verilog',
  '4-bit Adder': 'Verilog',
  '4:1 Multiplexer': 'Verilog',
  '4-bit Counter': 'Verilog',
  'Shift Register': 'Verilog',
  '4-bit ALU': 'Verilog',

  'Create a Web Page': 'HTML',
  'Array Operations': 'Python',
  'Signal Generation': 'MATLAB',
  'Robot Movement': 'Python'
}


return problemLanguages[problem.title] === selectedLang
  ? problem.starter
  : templates[selectedLang] || problem.starter || '// Write your code here'
}



const selectProblem = (problem) => {
  setSelectedProblem(problem)

  const problemLanguage = {
    'Two Sum': 'Python',
    'Reverse a String': 'Python',
    'LED Blink': 'Arduino C++',
    'Read Sensor Value': 'Arduino C++',

    'AND Gate': 'Verilog',
    'Half Adder': 'Verilog',
    'OR Gate': 'Verilog',
    'NOT Gate': 'Verilog',
    'NAND Gate': 'Verilog',
    'NOR Gate': 'Verilog',
    'XOR Gate': 'Verilog',
    'XNOR Gate': 'Verilog',
    '2:1 Multiplexer': 'Verilog',
    '1:4 Demultiplexer': 'Verilog',
    'Full Adder': 'Verilog',
    'Half Subtractor': 'Verilog',
    'Full Subtractor': 'Verilog',
    '4-bit Adder': 'Verilog',
    '4:1 Multiplexer': 'Verilog',
    '4-bit Counter': 'Verilog',
    'Shift Register': 'Verilog',
    '4-bit ALU': 'Verilog',

    'Create a Web Page': 'HTML',
    'Array Operations': 'Python',
    'Signal Generation': 'MATLAB',
    'Robot Movement': 'Python'
  }

  const newLanguage = problemLanguage[problem.title] || selectedLanguage

  setSelectedLanguage(newLanguage)
  setLanguage(newLanguage)
  setCode(getStarterCode(problem, newLanguage))
  setOutput('Your output will appear here...')
  setSubmissionResult(null)
}

const runCode = async () => {
 const supportedLanguages = ['Python', 'C', 'C++', 'Arduino C++', 'ESP32', 'Verilog']

if (!supportedLanguages.includes(selectedLanguage)) {
  setOutput(
    `${selectedLanguage} execution is not available yet. Python, C and C++ are currently supported.`
  )
  return
}

  if (!code.trim()) {
    setOutput('Please write some code before running.')
    return
  }

  setOutput('⏳ Running your code...')

  try {
    const endpoint = selectedLanguage === 'Verilog'
  ? 'https://aptoryx-ai-practice.onrender.com/execute-verilog'
  : 'https://aptoryx-ai-practice.onrender.com/execute-code'

const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        language: selectedLanguage,
        version: selectedLanguage === 'Python' ? '3.12.0' : '10.2.0',
 code: code,
stdin: customInput
      })
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.detail || 'Code execution failed.')
    }

    const outputText = [
      result.stdout,
      result.stderr ? `Error:\n${result.stderr}` : ''
    ].filter(Boolean).join('\n')

    setOutput(
      outputText ||
      (result.exit_code === 0
        ? 'Code executed successfully. No output.'
        : `Program exited with code ${result.exit_code}.`)
    )

  } catch (error) {
    setOutput(`Execution Error: ${error.message}`)
  }
}
const submitCode = async () => {
  const supportedLanguages = [
  'Python',
  'C',
  'C++',
  'Arduino C++',
  'ESP32',
  'Verilog'
]

  if (!supportedLanguages.includes(selectedLanguage)) {
    setOutput(`${selectedLanguage} submission is not supported yet.`)
    return
  }

  if (!code.trim()) {
    setOutput('Please write some code before submitting.')
    return
  }

  setIsSubmitting(true)
  setSubmissionResult(null)
  setOutput('⏳ Evaluating test cases...')


if (selectedLanguage === 'Verilog') {
  try {
    const response = await fetch(
      'https://aptoryx-ai-practice.onrender.com/submit-verilog-challenge',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
  problem_id: selectedProblem.id,
  code: code
})
      }
    )

    const result = await response.json()

    if (!response.ok) {
      const errorMessage =
        typeof result.detail === 'string'
          ? result.detail
          : JSON.stringify(result.detail || result)

      throw new Error(errorMessage)
    }

    setSubmissionResult(result)

    if (result.passed === result.total_test_cases) {
      setSolved(previous =>
        previous.includes(selectedProblem.id)
          ? previous
          : [...previous, selectedProblem.id]
      )
    }

    setOutput(
      `Verilog Evaluation Completed!\nScore: ${result.score}%\nPassed: ${result.passed}\nFailed: ${result.failed}`
    )

  } catch (error) {
    setOutput(`Verilog Submission Error: ${error.message}`)
  } finally {
    setIsSubmitting(false)
  }

  return
}

const selectedTests = testCasesByProblem[selectedProblem.title]
console.log('SUBMISSION DEBUG:', {
  language: selectedLanguage,
  problem: selectedProblem.title,
  code: code,
  testCases: selectedTests
})
  if (!selectedTests) {
    setOutput('Automatic test cases are not configured for this challenge yet.')
    setIsSubmitting(false)
    return
  }

  try {
    const response = await fetch('https://aptoryx-ai-practice.onrender.com/submit-code', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        language: selectedLanguage,
        version: selectedLanguage === 'Python' ? '3.12.0' : '10.2.0',
        code,
        test_cases: selectedTests
      })
    })

    const result = await response.json()

    if (!response.ok) {
  throw new Error(
    typeof result.detail === 'string'
      ? result.detail
      : JSON.stringify(result.detail || result)
  )
}

    setSubmissionResult(result)

    if (result.passed === result.total_test_cases && result.total_test_cases > 0) {
      setSolved(previous =>
        previous.includes(selectedProblem.id)
          ? previous
          : [...previous, selectedProblem.id]
      )
    }

    setOutput(
      `Submission completed!\nScore: ${result.score}%\nPassed: ${result.passed}\nFailed: ${result.failed}`
    )
  } catch (error) {
    setOutput(`Submission Error: ${error.message}`)
  } finally {
    setIsSubmitting(false)
  }
}
  return (
    <div className="coding-page">
      <div className="coding-header">
        <div>
          <span className="coding-eyebrow">APTORYX AI WORKSPACE</span>
          <h1>Coding Practice</h1>
          <p>Improve your programming skills with hands-on challenges.</p>
        </div>
        <div className="coding-stats">
          <div><strong>{solved.length}</strong><span>Solved</span></div>
          <div><strong>{totalProblems}</strong><span>Problems</span></div>
        </div>
      </div>

<section className="coding-categories-section">
  <div className="coding-section-heading">
    <div>
      <h2>Explore Coding Labs</h2>
      <p>Choose your domain and start building your skills.</p>
    </div>
    <span className="coding-category-count">
      {codingCategories.length} Categories
    </span>
  </div>

  <div className="coding-category-grid">
    {codingCategories.map(category => (
      <button
        key={category.id}
        className={`coding-category-card ${
          selectedCategory === category.id ? 'selected' : ''
        }`}
        onClick={() => {
  setSelectedCategory(category.id)
  setSelectedLanguage(category.languages[0])
  setLanguage(category.languages[0])

  const categoryProblems = problemsByCategory[category.id] || []

  if (categoryProblems.length > 0) {
    setSelectedProblem(categoryProblems[0])
    setCode(getStarterCode(categoryProblems[0], category.languages[0]))
  }

  setOutput('Your output will appear here...')
  setDifficulty('All')
}}
      >
        <span className="coding-category-icon">{category.icon}</span>
        <strong>{category.name}</strong>
        <p>{category.description}</p>
        <span className="coding-category-languages">
          {category.languages.length} Languages / Tools
        </span>
      </button>
    ))}
  </div>
</section>
<section className="coding-language-section">
  <div className="coding-language-heading">
    <h3>{activeCategory.name} Lab</h3>
    <p>Select your programming language or tool</p>
  </div>

  <div className="coding-language-list">
    {activeCategory.languages.map(item => (
      <button
        key={item}
        className={`coding-language-chip ${
          selectedLanguage === item ? 'active' : ''
        }`}
        onClick={() => {
  setSelectedLanguage(item)
  setLanguage(item)
  setCode(getStarterCode(selectedProblem, item))
  setOutput('Your output will appear here...')
}}
      >
        {item}
      </button>
    ))}
  </div>
</section>
      <div className="coding-layout">
        <aside className="coding-sidebar">
          <div className="coding-list-heading">
            <h3>Challenges</h3>
            <select value={difficulty} onChange={e => setDifficulty(e.target.value)}>
              <option value="All">All Levels</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          {filteredProblems.map(problem => (
            <button
              key={problem.id}
              className={`coding-problem ${selectedProblem.id === problem.id ? 'active' : ''}`}
              onClick={() => selectProblem(problem)}
            >
              <span className="problem-title">{problem.title}</span>
              <span className={`problem-level ${problem.difficulty.toLowerCase()}`}>
                {problem.difficulty}
              </span>
              {solved.includes(problem.id) && <span className="solved-mark">✓ Solved</span>}
            </button>
          ))}
        </aside>

        <main className="coding-workspace">
          <section className="problem-description">
            <div className="problem-meta">
              <span>{selectedProblem.topic}</span>
              <span className={`problem-level ${selectedProblem.difficulty.toLowerCase()}`}>
                {selectedProblem.difficulty}
              </span>
            </div>
            <h2>{selectedProblem.title}</h2>
            <p>{selectedProblem.description}</p>
            <h4>Example</h4>
            <pre>{selectedProblem.example}</pre>
          </section>

          <section className="code-panel">
            <div className="editor-toolbar">
              <strong>Code Editor</strong>
              <select
                value={selectedLanguage}
                onChange={e => {
  const newLanguage = e.target.value
  setSelectedLanguage(newLanguage)
  setLanguage(newLanguage)
  setCode(getStarterCode(selectedProblem, newLanguage))
  setOutput('Your output will appear here...')
}}
                >
                {activeCategory.languages.map(item => (
                    <option key={item} value={item}>
                    {item}
                    </option>
                ))}
                </select>
            </div>

            <textarea
              className="coding-editor"
              value={code}
              onChange={e => setCode(e.target.value)}
              spellCheck="false"
              aria-label="Code editor"
            />
<div className="custom-input-section">
    <div className="testcase-toggle-section">
  <button
    className="testcase-toggle-btn"
    onClick={() => setShowTestCases(!showTestCases)}
  >
    {showTestCases ? '▼ Hide Test Cases' : '▶ Show Test Cases'}
  </button>

  {showTestCases && (
  <div className="testcase-list">
    <h4>Available Test Cases</h4>

    {testCasesByProblem[selectedProblem.title]?.length > 0 ? (
      testCasesByProblem[selectedProblem.title].map((test, index) => (
        <div className="testcase-item" key={index}>
          <strong>Test Case {index + 1}</strong>

          <div className="testcase-input">
  <span>Input:</span>
  <pre>{test.stdin}</pre>
</div>

          <p>
            Expected Output: {test.expected_output}
          </p>
        </div>
      ))
    ) : (
      <p>No test cases available for this challenge yet.</p>
    )}
  </div>
)}
</div>
  <h4>Custom Input (stdin)</h4>
  <textarea
    className="custom-input-editor"
    value={customInput}
    onChange={e => setCustomInput(e.target.value)}
    placeholder="Enter your input here..."
    rows={5}
    spellCheck="false"
  />
</div>
            <div className="editor-actions">
              <button
  className="reset-code"
  onClick={() => setCode(getStarterCode(selectedProblem, selectedLanguage))}
>
                Reset Code
              </button>
              <button className="run-code" onClick={runCode}>
                ▶ Run Code
              </button>

              <button
            className="submit-code"
            onClick={submitCode}
            disabled={isSubmitting}
            >
            {isSubmitting ? '⏳ Submitting...' : '✓ Submit Code'}
            </button>
            </div>

            <div className="coding-output">
              <h4>Console Output</h4>
              <pre>{output}</pre>
            </div>
            {submissionResult && (
  <div className="submission-results">
    <h4>Submission Results</h4>

    <div className="submission-summary">
      <div>
        <strong>{submissionResult.score}%</strong>
        <span>Score</span>
      </div>

      <div>
        <strong>{submissionResult.passed}</strong>
        <span>Passed</span>
      </div>

      <div>
        <strong>{submissionResult.failed}</strong>
        <span>Failed</span>
      </div>
    </div>

    {submissionResult.results.map(test => (
      <div className="test-result" key={test.test_case}>
        <strong>
          Test Case {test.test_case}: {test.status}
        </strong>

        <p>Expected: {test.expected_output}</p>
        <p>Actual: {test.actual_output}</p>
      </div>
    ))}
  </div>
)}
          </section>
        </main>
      </div>
    </div>
  )
}

export default CodingPractice
