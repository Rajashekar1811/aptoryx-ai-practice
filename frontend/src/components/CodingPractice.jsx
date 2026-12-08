import { useState, useEffect } from 'react'
import './CodingPractice.css'
const API_URL = 'https://aptoryx-ai-practice.onrender.com'

const codingCategories = [
  {
    id: 'programming',
    name: 'Programming',
    icon: '💻',
    description: 'Practice popular programming languages',
    languages: ['Python', 'C', 'C++', 'Java', 'JavaScript', 'C#', 'Go', 'Kotlin', 'Rust', 'PHP']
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
      description: 'Find two numbers whose sum equals the target. Print the indexes of the two numbers.',
      example: 'Input:\n4\n2 7 11 15\n9\n\nOutput:\n0 1',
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
      description: 'Read a string and print it in reverse order.',
      example: 'Input: hello\nOutput: olleh',
      starter: `s = input()
print(s[::-1])`
    },
    {
      id: 3,
      title: 'Palindrome Checker',
      difficulty: 'Easy',
      topic: 'Strings',
      description: 'Check whether a string is a palindrome. Ignore spaces and letter case. Print YES or NO.',
      example: 'Input: Madam\nOutput: YES',
      starter: `text = input()

cleaned = ''.join(
    char.lower() for char in text if char.isalnum()
)

if cleaned == cleaned[::-1]:
    print("YES")
else:
    print("NO")`
    },
    {
      id: 4,
      title: 'Prime Number Checker',
      difficulty: 'Easy',
      topic: 'Mathematics',
      description: 'Check whether the given integer is a prime number. Print YES or NO.',
      example: 'Input: 7\nOutput: YES',
      starter: `n = int(input())

is_prime = n >= 2

for i in range(2, int(n ** 0.5) + 1):
    if n % i == 0:
        is_prime = False
        break

print("YES" if is_prime else "NO")`
    },
    {
      id: 5,
      title: 'Factorial Calculator',
      difficulty: 'Easy',
      topic: 'Mathematics',
      description: 'Calculate the factorial of a non-negative integer.',
      example: 'Input: 5\nOutput: 120',
      starter: `n = int(input())

factorial = 1

for i in range(1, n + 1):
    factorial *= i

print(factorial)`
    },
    {
      id: 6,
      title: 'Fibonacci Series',
      difficulty: 'Easy',
      topic: 'Sequences',
      description: 'Print the first N terms of the Fibonacci sequence, starting with 0 and 1.',
      example: 'Input: 7\nOutput: 0 1 1 2 3 5 8',
      starter: `n = int(input())

a, b = 0, 1
result = []

for _ in range(n):
    result.append(a)
    a, b = b, a + b

print(*result)`
    },
    {
      id: 7,
      title: 'Binary Search',
      difficulty: 'Medium',
      topic: 'Searching',
      description: 'Find the target in a sorted array using binary search. Print its zero-based index, or -1 if not found.',
      example: 'Input:\n5\n1 3 5 7 9\n7\n\nOutput:\n3',
      starter: `n = int(input())
nums = list(map(int, input().split()))
target = int(input())

left = 0
right = n - 1
answer = -1

while left <= right:
    mid = (left + right) // 2

    if nums[mid] == target:
        answer = mid
        break
    elif nums[mid] < target:
        left = mid + 1
    else:
        right = mid - 1

print(answer)`
    },
    {
      id: 8,
      title: 'Sorting an Array',
      difficulty: 'Easy',
      topic: 'Sorting',
      description: 'Read an array of integers and print the numbers in ascending order.',
      example: 'Input:\n5\n5 2 8 1 3\n\nOutput:\n1 2 3 5 8',
      starter: `n = int(input())
nums = list(map(int, input().split()))

nums.sort()

print(*nums)`
    },
    {
      id: 9,
      title: 'Frequency Counter',
      difficulty: 'Medium',
      topic: 'Dictionaries',
      description: 'Count how many times each number appears. Print each distinct number and its frequency in ascending order.',
      example: 'Input:\n6\n2 1 2 3 1 2\n\nOutput:\n1: 2\n2: 3\n3: 1',
      starter: `n = int(input())
nums = list(map(int, input().split()))

frequency = {}

for num in nums:
    frequency[num] = frequency.get(num, 0) + 1

for num in sorted(frequency):
    print(f"{num}: {frequency[num]}")`
    },
    {
      id: 10,
      title: 'Anagram Checker',
      difficulty: 'Easy',
      topic: 'Strings',
      description: 'Check whether two strings are anagrams. Ignore spaces and letter case. Print YES or NO.',
      example: 'Input:\nlisten\nsilent\n\nOutput:\nYES',
      starter: `first = input()
second = input()

a = sorted(char.lower() for char in first if char.isalnum())
b = sorted(char.lower() for char in second if char.isalnum())

print("YES" if a == b else "NO")`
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
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
}`
  },
  {
    id: 103,
    title: 'ESP32 LED Blink',
    difficulty: 'Easy',
    topic: 'ESP32',
    description: 'Write an ESP32 program to blink an LED connected to GPIO 2.',
    example: 'LED ON for 1 second\nLED OFF for 1 second',
    starter: `void setup() {
  pinMode(2, OUTPUT);
}

void loop() {
  digitalWrite(2, HIGH);
  Serial.println("ESP32 LED ON");
  delay(1000);
  digitalWrite(2, LOW);
  Serial.println("ESP32 LED OFF");
  delay(1000);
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
  int sensorValue = analogRead(A0);
  Serial.print("Sensor Value: ");
  Serial.println(sensorValue);
  delay(500);
}`
  },
  {
    id: 104,
    title: 'ESP32 Analog Sensor',
    difficulty: 'Easy',
    topic: 'ESP32 Sensors',
    description: 'Read an analog sensor value from ESP32 GPIO 34 and print it.',
    example: 'Output: Sensor Value: 2048',
    starter: `void setup() {
  Serial.begin(115200);
}

void loop() {
  int sensorValue = analogRead(34);
  Serial.print("Sensor Value: ");
  Serial.println(sensorValue);
  delay(1000);
}`
  },
  {
    id: 105,
    title: 'ESP32 Temperature Sensor',
    difficulty: 'Medium',
    topic: 'ESP32 Sensors',
    description: 'Simulate a temperature sensor reading and print the temperature in Celsius.',
    example: 'Output: Temperature: 25 C',
    starter: `void setup() {
  Serial.begin(115200);
}

void loop() {
  float temperature = 25.0;
  Serial.print("Temperature: ");
  Serial.print((int)temperature);
  Serial.println(" C");
  delay(1000);
}`
  },
  {
    id: 106,
    title: 'Ultrasonic Distance Sensor',
    difficulty: 'Medium',
    topic: 'Arduino Sensors',
    description: 'Calculate and print the distance measured by a simulated ultrasonic sensor.',
    example: 'Output: Distance: 50 cm',
    starter: `void setup() {
  Serial.begin(9600);
}

void loop() {
  float duration = 2900;
  float distance = duration * 0.0343 / 2;

  Serial.print("Distance: ");
  Serial.print((int)distance);
  Serial.println(" cm");

  delay(1000);
}`
  },
  {
    id: 107,
    title: 'LED Traffic Light',
    difficulty: 'Easy',
    topic: 'Arduino',
    description: 'Simulate a traffic light using red, yellow and green LEDs.',
    example: 'Red ON\nYellow ON\nGreen ON',
    starter: `void setup() {
  pinMode(10, OUTPUT);
  pinMode(9, OUTPUT);
  pinMode(8, OUTPUT);
}

void loop() {
  digitalWrite(10, HIGH);
  Serial.println("Red ON");
  delay(3000);
  digitalWrite(10, LOW);

  digitalWrite(9, HIGH);
  Serial.println("Yellow ON");
  delay(1000);
  digitalWrite(9, LOW);

  digitalWrite(8, HIGH);
  Serial.println("Green ON");
  delay(3000);
  digitalWrite(8, LOW);
}`
  },
  {
    id: 108,
    title: 'Button Control LED',
    difficulty: 'Easy',
    topic: 'Arduino Digital I/O',
    description: 'Read a simulated push button and control an LED based on its state.',
    example: 'Button Pressed\nLED ON',
    starter: `void setup() {
  pinMode(2, INPUT);
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int buttonState = digitalRead(2);

  if (buttonState == HIGH) {
    digitalWrite(13, HIGH);
    Serial.println("Button Pressed");
    Serial.println("LED ON");
  } else {
    digitalWrite(13, LOW);
    Serial.println("Button Released");
    Serial.println("LED OFF");
  }

  delay(500);
}`
  },
  {
    id: 109,
    title: 'PWM LED Brightness',
    difficulty: 'Medium',
    topic: 'Arduino PWM',
    description: 'Control LED brightness using simulated PWM output.',
    example: 'LED Brightness: 128',
    starter: `void setup() {
  Serial.begin(9600);
}

void loop() {
  int brightness = 128;
  analogWrite(9, brightness);

  Serial.print("LED Brightness: ");
  Serial.println(brightness);

  delay(1000);
}`
  },
  {
    id: 110,
    title: 'Servo Motor Control',
    difficulty: 'Medium',
    topic: 'Arduino Actuators',
    description: 'Simulate servo motor movement at 0, 90 and 180 degrees.',
    example: 'Servo Angle: 0\nServo Angle: 90\nServo Angle: 180',
    starter: `void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.println("Servo Angle: 0");
  delay(1000);

  Serial.println("Servo Angle: 90");
  delay(1000);

  Serial.println("Servo Angle: 180");
  delay(1000);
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
  if (reset)
    count <= 0;
  else
    count <= count + 1;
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
  if (reset)
    Q <= 4'b0000;
  else
    Q <= {Q[2:0], serial_in};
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
      example: 'Create a page containing an h1 heading and a welcome paragraph.',
      starter: `<!DOCTYPE html>
<html>
<head>
  <title>My Page</title>
</head>
<body>
  <h1>Welcome to My Website</h1>
  <p>This is my first web page.</p>
</body>
</html>`
    }
  ],

  aiml: [
    {
      id: 401,
      title: 'Array Operations',
      difficulty: 'Easy',
      topic: 'Python',
      description: 'Read a list of numbers and calculate their sum using Python.',
      example: 'Input:\n4\n1 2 3 4\n\nOutput:\n10',
      starter: `n = int(input())
numbers = list(map(int, input().split()))

total = sum(numbers)

print(total)`
    }
  ],

  
engineering: [
  {
    id: 501,
    title: 'Signal Generation',
    difficulty: 'Easy',
    topic: 'MATLAB / Octave',
    description: 'Generate a sine wave from 0 to 2*pi and calculate its samples and peak amplitude.',
    example: 'Output:\nSamples: 629\nFirst: 0.0000\nPeak: 1.0000',
    starter: `t = 0:0.01:2*pi;

signal = sin(t);

fprintf('Samples: %d\\n', numel(signal));
fprintf('First: %.4f\\n', signal(1));
fprintf('Peak: %.4f\\n', max(signal));`
  }
],

  robotics: [
    {
      id: 601,
      title: 'Robot Movement',
      difficulty: 'Easy',
      topic: 'Python Robotics',
      description: 'Write a Python function that prints a robot movement command.',
      example: 'Output: Robot moving forward',
      starter: `def move_forward():
    print("Robot moving forward")

move_forward()`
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

  'Palindrome Checker': [
    { stdin: 'Madam', expected_output: 'YES' },
    { stdin: 'hello', expected_output: 'NO' },
    { stdin: 'A man a plan a canal Panama', expected_output: 'YES' }
  ],

  'Prime Number Checker': [
    { stdin: '7', expected_output: 'YES' },
    { stdin: '10', expected_output: 'NO' },
    { stdin: '1', expected_output: 'NO' }
  ],

  'Factorial Calculator': [
    { stdin: '5', expected_output: '120' },
    { stdin: '0', expected_output: '1' },
    { stdin: '6', expected_output: '720' }
  ],

  'Fibonacci Series': [
    { stdin: '7', expected_output: '0 1 1 2 3 5 8' },
    { stdin: '5', expected_output: '0 1 1 2 3' },
    { stdin: '1', expected_output: '0' }
  ],

  'Binary Search': [
    { stdin: '5\n1 3 5 7 9\n7', expected_output: '3' },
    { stdin: '5\n1 3 5 7 9\n4', expected_output: '-1' },
    { stdin: '4\n2 4 6 8\n2', expected_output: '0' }
  ],

  'Sorting an Array': [
    { stdin: '5\n5 2 8 1 3', expected_output: '1 2 3 5 8' },
    { stdin: '4\n9 4 2 1', expected_output: '1 2 4 9' },
    { stdin: '3\n-5 10 0', expected_output: '-5 0 10' }
  ],

  'Frequency Counter': [
    { stdin: '6\n2 1 2 3 1 2', expected_output: '1: 2\n2: 3\n3: 1' },
    { stdin: '4\n5 5 5 5', expected_output: '5: 4' },
    { stdin: '5\n-1 2 -1 2 0', expected_output: '-1: 2\n0: 1\n2: 2' }
  ],

  'Anagram Checker': [
    { stdin: 'listen\nsilent', expected_output: 'YES' },
    { stdin: 'hello\nworld', expected_output: 'NO' },
    { stdin: 'Dormitory\ndirty room', expected_output: 'YES' }
  ],

  'LED Blink': [
    {
      stdin: '',
      expected_output: 'Arduino Pin 13 configured as OUTPUT\nDigital Pin 13: HIGH (ON)\nDelay: 1000 ms\nDigital Pin 13: LOW (OFF)\nDelay: 1000 ms'
    }
  ],
'ESP32 LED Blink': [
  {
    stdin: '',
    expected_output: `ESP32 GPIO 2 configured as OUTPUT
ESP32 GPIO 2: HIGH (ON)
ESP32 LED ON
Delay: 1000 ms
ESP32 GPIO 2: LOW (OFF)
ESP32 LED OFF
Delay: 1000 ms`
  }
],
  'Read Sensor Value': [
    {
      stdin: '',
      expected_output: 'Arduino Serial started at 9600 baud\nReading Analog Pin 14\nSensor Value: 512\nDelay: 500 ms'
    }
  ],

  'ESP32 Analog Sensor': [
    {
      stdin: '',
      expected_output: 'ESP32 Serial started at 115200 baud\nReading analog value from GPIO 34\nSensor Value: 2048\nDelay: 1000 ms'
    }
  ],

  'ESP32 Temperature Sensor': [
    {
      stdin: '',
      expected_output: 'ESP32 Serial started at 115200 baud\nTemperature: 25 C\nDelay: 1000 ms'
    }
  ],

'Ultrasonic Distance Sensor': [
  {
    stdin: '',
    expected_output: 'Arduino Serial started at 9600 baud\nDistance: 49 cm\nDelay: 1000 ms'
  }
],

  'LED Traffic Light': [
    {
      stdin: '',
      expected_output: 'Arduino Pin 10 configured as OUTPUT\nArduino Pin 9 configured as OUTPUT\nArduino Pin 8 configured as OUTPUT\nDigital Pin 10: HIGH (ON)\nRed ON\nDelay: 3000 ms\nDigital Pin 10: LOW (OFF)\nDigital Pin 9: HIGH (ON)\nYellow ON\nDelay: 1000 ms\nDigital Pin 9: LOW (OFF)\nDigital Pin 8: HIGH (ON)\nGreen ON\nDelay: 3000 ms\nDigital Pin 8: LOW (OFF)'
    }
  ],

'Button Control LED': [
  {
    stdin: '',
    expected_output: 'Arduino Pin 2 configured as INPUT\nArduino Pin 13 configured as OUTPUT\nArduino Serial started at 9600 baud\nReading Digital Pin 2\nDigital Pin 13: HIGH (ON)\nButton Pressed\nLED ON\nDelay: 500 ms'
  }
],

'PWM LED Brightness': [
  {
    stdin: '',
    expected_output: 'Arduino Serial started at 9600 baud\nPWM Pin 9 Brightness: 128/255\nLED Brightness: 128\nDelay: 1000 ms'
  }
],

  'Servo Motor Control': [
    {
      stdin: '',
      expected_output: 'Arduino Serial started at 9600 baud\nServo Angle: 0\nDelay: 1000 ms\nServo Angle: 90\nDelay: 1000 ms\nServo Angle: 180\nDelay: 1000 ms'
    }
  ],

  'Array Operations': [
    { stdin: '4\n1 2 3 4', expected_output: '10' },
    { stdin: '5\n10 20 30 40 50', expected_output: '150' },
    { stdin: '3\n-5 10 5', expected_output: '10' }
  ],

  'Robot Movement': [
    { stdin: '', expected_output: 'Robot moving forward' }
  ],

'Signal Generation': [
  {
    stdin: 'assert(numel(signal) == 629);',
    expected_output: 'Samples: 629\nFirst: 0.0000\nPeak: 1.0000'
  },
  {
    stdin: 'assert(abs(signal(1)) < 1e-10);',
    expected_output: 'Samples: 629\nFirst: 0.0000\nPeak: 1.0000'
  },
  {
    stdin: 'assert(abs(max(signal) - 1) < 0.001);',
    expected_output: 'Samples: 629\nFirst: 0.0000\nPeak: 1.0000'
  }
],

}

const defaultLanguageByProblem = {
  'Two Sum': 'Python',
  'Reverse a String': 'Python',
  'Palindrome Checker': 'Python',
  'Prime Number Checker': 'Python',
  'Factorial Calculator': 'Python',
  'Fibonacci Series': 'Python',
  'Binary Search': 'Python',
  'Sorting an Array': 'Python',
  'Frequency Counter': 'Python',
  'Anagram Checker': 'Python',
  'LED Blink': 'Arduino C++',
  'ESP32 LED Blink': 'ESP32',
  'Read Sensor Value': 'Arduino C++',
  'ESP32 Analog Sensor': 'ESP32',
  'ESP32 Temperature Sensor': 'ESP32',
  'Ultrasonic Distance Sensor': 'Arduino C++',
  'LED Traffic Light': 'Arduino C++',
  'Button Control LED': 'Arduino C++',
  'PWM LED Brightness': 'Arduino C++',
  'Servo Motor Control': 'Arduino C++',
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

const templates = {
  Python: `# Write your Python code here
`,
  C: `#include <stdio.h>

int main() {
    // Write your code here
    return 0;
}`,
  'C++': `#include <iostream>
using namespace std;

int main() {
    // Write your code here
    return 0;
}`,
  Java: `public class Main {
    public static void main(String[] args) {
        // Write your code here
    }
}`,
  JavaScript: `function solution() {
  // Write your code here
}

solution();`,

  'Node.js': `console.log("Hello from Node.js!");`,

  'C#': `using System;

class Program {
    static void Main() {
        Console.WriteLine("Hello APTORYX AI!");
    }
}`,

  Go: `package main

import "fmt"

func main() {
    fmt.Println("Hello APTORYX AI!")
}`,

  Kotlin: `fun main() {
    println("Hello APTORYX AI!")
}`,

  PHP: `<?php
echo "Hello APTORYX AI!";
?>`,

  Ruby: `puts "Hello APTORYX AI!"`,

  Rust: `fn main() {
    println!("Hello APTORYX AI!");
}`,
  'Arduino C++': `void setup() {
  // Initialize your hardware
}

void loop() {
  // Write your code here
}`,
  'Embedded C': `#include <stdint.h>

int main(void) {
    // Embedded program
    while (1) {
    }
    return 0;
}`,
  ESP32: `void setup() {
  Serial.begin(115200);
}

void loop() {
  // ESP32 code
}`,
  ESP8266: `void setup() {
  Serial.begin(115200);
}

void loop() {
  // ESP8266 code
}`,
  MicroPython: `from machine import Pin
import time

# Write your code here`,
  Verilog: `module design(
  input A,
  input B,
  output Y
);

  // Write your logic here

endmodule`,
  SystemVerilog: `module design(
  input logic A,
  input logic B,
  output logic Y
);

  // Write your logic here

endmodule`,
  VHDL: `library IEEE;
use IEEE.STD_LOGIC_1164.ALL;

entity design is
  Port ( A : in STD_LOGIC;
         Y : out STD_LOGIC);
end design;

architecture Behavioral of design is
begin
  -- Write your logic here
end Behavioral;`,
  HTML: `<!DOCTYPE html>
<html>
<head>
  <title>My Page</title>
</head>
<body>
  <!-- Write HTML here -->
</body>
</html>`,
  CSS: `/* Write your CSS here */
body {
  margin: 0;
}`,
  React: `function App() {
  return <h1>Hello World</h1>;
}

export default App;`,
  TypeScript: `function solution(): void {
  // Write your code here
}`,

  SQL: `CREATE TABLE students (
    id INTEGER PRIMARY KEY,
    name TEXT,
    marks INTEGER
);

INSERT INTO students (name, marks) VALUES
('Arun', 85),
('Priya', 92);

SELECT * FROM students;`,

  MATLAB: `t = 0:0.01:2*pi;

% Write MATLAB code here
plot(t, sin(t));`,
  'GNU Octave': `t = 0:0.01:2*pi;

% Write Octave code here
plot(t, sin(t));`,
  ROS: `import rospy

# Write your ROS node here`,
  PLC: `PROGRAM Main
VAR
    (* Declare variables *)
END_VAR

(* Write PLC logic *)
END_PROGRAM`
}

const executableLanguages = [
  'Python',
  'C',
  'C++',
  'Java',
  'C#',
  'Node.js',
  'SQL',
  'JavaScript',
  'Go',
  'Kotlin',
  'PHP',
  'Ruby',
  'Rust',
  'Verilog',
  'MATLAB',
  'GNU Octave',
  'Arduino C++',
  'ESP32'
]

const submissionLanguages = [
  'Python',
  'C',
  'C++',
  'Verilog',
  'MATLAB',
  'GNU Octave',
  'Arduino C++',
  'ESP32'
]
const runtimeVersions = {
  Python: '3.12.0',
  C: '10.2.0',
  'C++': '10.2.0',
  Java: '15.0.2',
  'C#': '5.0.201',
  JavaScript: '20.11.1',
  'Node.js': '20.11.1',
  Go: '1.16.2',
  Kotlin: '1.8.20',
  PHP: '8.2.3',
  Ruby: '3.0.1',
  Rust: '1.68.2',
  'Arduino C++': '10.2.0',
  ESP32: '10.2.0'
}
function getStarterCode(problem, selectedLang) {
  const defaultLang = defaultLanguageByProblem[problem.title]

  if (defaultLang === selectedLang) {
    return problem.starter
  }

  return templates[selectedLang] || '// Write your code here'
}
let typeScriptCompilerPromise

const loadTypeScriptCompiler = () => {
  if (window.ts?.transpileModule) {
    return Promise.resolve(window.ts)
  }

  if (!typeScriptCompilerPromise) {
    typeScriptCompilerPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')

      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/typescript/5.7.3/typescript.min.js'

      script.onload = () => {
        if (window.ts?.transpileModule) {
          resolve(window.ts)
        } else {
          reject(new Error('TypeScript compiler failed to initialize.'))
        }
      }

      script.onerror = () => {
        reject(new Error('Could not load TypeScript compiler.'))
      }

      document.head.appendChild(script)
    })
  }

  return typeScriptCompilerPromise
}
function CodingPractice() {
  const [selectedProblem, setSelectedProblem] = useState(
    problemsByCategory.programming[0]
  )
  const [isFreePractice, setIsFreePractice] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('programming')
  const [selectedLanguage, setSelectedLanguage] = useState('Python')
  const [code, setCode] = useState(problemsByCategory.programming[0].starter)
  const [customInput, setCustomInput] = useState('')
  const [difficulty, setDifficulty] = useState('All')
  const [output, setOutput] = useState('Your output will appear here...')
  const [webPreview, setWebPreview] = useState('')
  const [solved, setSolved] = useState(() => {
    try {
      const saved = localStorage.getItem('aptoryx_solved_problems')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })
  const [submissionResult, setSubmissionResult] = useState(null)
  const [showTestCases, setShowTestCases] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isRunning, setIsRunning] = useState(false)

  useEffect(() => {
    localStorage.setItem('aptoryx_solved_problems', JSON.stringify(solved))
  }, [solved])

  const activeCategory =
    codingCategories.find(category => category.id === selectedCategory) ||
    codingCategories[0]

  const totalProblems = Object.values(problemsByCategory).reduce(
    (total, items) => total + items.length,
    0
  )

  const activeProblems = problemsByCategory[selectedCategory] || []

  const filteredProblems = activeProblems.filter(problem =>
    difficulty === 'All' || problem.difficulty === difficulty
  )

  const webPreviewLanguages = ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript']

const canRun =
  executableLanguages.includes(selectedLanguage) ||
  webPreviewLanguages.includes(selectedLanguage)
  const canSubmit = submissionLanguages.includes(selectedLanguage)
const selectProblem = (problem) => {
  const newLanguage = defaultLanguageByProblem[problem.title] || selectedLanguage

  setSelectedProblem(problem)
  setIsFreePractice(false)
    setSelectedLanguage(newLanguage)
    setCode(getStarterCode(problem, newLanguage))
    setOutput('Your output will appear here...')
    setSubmissionResult(null)
    setCustomInput('')
    setShowTestCases(false)
  }

  const selectCategory = (category) => {
    const categoryProblems = problemsByCategory[category.id] || []

    setSelectedCategory(category.id)
    setIsFreePractice(false)
    setDifficulty('All')
    setOutput('Your output will appear here...')
    setSubmissionResult(null)
    setCustomInput('')
    setShowTestCases(false)

    if (categoryProblems.length > 0) {
      const firstProblem = categoryProblems[0]
      const newLanguage = defaultLanguageByProblem[firstProblem.title] || category.languages[0]

      setSelectedProblem(firstProblem)
      setSelectedLanguage(newLanguage)
      setCode(getStarterCode(firstProblem, newLanguage))
    } else {
      const newLanguage = category.languages[0]
      setSelectedLanguage(newLanguage)
      setCode(templates[newLanguage] || '// Write your code here')
    }
  }

  const selectLanguage = (newLanguage) => {
    setSelectedLanguage(newLanguage)
    setCode(
  isFreePractice
    ? (templates[newLanguage] || '// Write your code here')
    : getStarterCode(selectedProblem, newLanguage)
)
    setOutput('Your output will appear here...')
    setSubmissionResult(null)
  }

  const runCode = async () => {
    if (!canRun) {
      setOutput(`${selectedLanguage} execution is coming soon. This language does not have a verified runtime yet.`)
      return
    }

    if (!code.trim()) {
      setOutput('Please write some code before running.')
      return
    }
if (selectedLanguage === 'HTML') {
  setWebPreview(code)
  setOutput('✅ HTML preview generated successfully!')
  return
}

if (selectedLanguage === 'CSS') {
  setWebPreview(`
    <!DOCTYPE html>
    <html>
      <head>
        <style>${code}</style>
      </head>
      <body>
        <h1>Welcome to APTORYX AI</h1>
        <p>CSS live preview is working!</p>
        <button>Click Me</button>
      </body>
    </html>
  `)
  setOutput('✅ CSS preview generated successfully!')
  return
}
if (selectedLanguage === 'JavaScript') {
  setWebPreview(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>APTORYX JavaScript Preview</title>
      </head>
      <body>
        <h1>APTORYX JavaScript Preview</h1>
        <div id="app">JavaScript is running...</div>
        <script>
          ${code}
        <\/script>
      </body>
    </html>
  `)
  setOutput('✅ JavaScript executed in browser preview!')
  return
}
if (selectedLanguage === 'TypeScript') {
  try {
    const compiler = await loadTypeScriptCompiler()

    const result = compiler.transpileModule(code, {
      compilerOptions: {
        target: compiler.ScriptTarget.ES2020,
        module: compiler.ModuleKind.None
      },
      reportDiagnostics: true
    })

    const errors = (result.diagnostics || []).filter(
      diagnostic => diagnostic.category === compiler.DiagnosticCategory.Error
    )

    if (errors.length > 0) {
      const message = compiler.flattenDiagnosticMessageText(
        errors[0].messageText,
        '\n'
      )
      throw new Error(message)
    }

    setWebPreview(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>APTORYX TypeScript Preview</title>
        </head>
        <body>
          <h1>APTORYX TypeScript Preview</h1>
          <div id="app"></div>
          <script>
            ${result.outputText}
          <\/script>
        </body>
      </html>
    `)

    setOutput('✅ TypeScript compiled successfully! Check Web Preview.')
  } catch (error) {
    setOutput('❌ TypeScript Error: ' + error.message)
  }

  return
}
if (selectedLanguage === 'React') {
  setWebPreview(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>APTORYX React Preview</title>
<script src="https://unpkg.com/react@18.3.1/umd/react.development.js"><\/script>
<script src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.development.js"><\/script>
<script src="https://unpkg.com/@babel/standalone/babel.min.js"><\/script>
      </head>
      <body>
        <div id="root"></div>

        <script type="text/babel">
          ${code}

          const root = ReactDOM.createRoot(document.getElementById('root'));
          root.render(<App />);
        <\/script>
      </body>
    </html>
  `)

  setOutput('React preview generated. Check the Web Preview panel.')
  return
}
    setIsRunning(true)
    setOutput('⏳ Running your code...')
    setSubmissionResult(null)

    try {
const isSQL = selectedLanguage === 'SQL'
const isVerilog = selectedLanguage === 'Verilog'
const isOctave = ['MATLAB', 'GNU Octave'].includes(selectedLanguage)

const endpoint = isSQL
  ? `${API_URL}/execute-sql`
  : isVerilog
    ? `${API_URL}/execute-verilog`
    : isOctave
      ? `${API_URL}/execute-octave`
      : `${API_URL}/execute-code`


      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          language: selectedLanguage,
          version: isOctave
  ? '*'
  : runtimeVersions[selectedLanguage] || '*',
          code,
          stdin: customInput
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
    } finally {
      setIsRunning(false)
    }
  }

  const submitCode = async () => {
    if (!canSubmit) {
      setOutput(`${selectedLanguage} submission is coming soon. This language does not have a verified evaluation system yet.`)
      return
    }

    if (!code.trim()) {
      setOutput('Please write some code before submitting.')
      return
    }

    if (selectedLanguage !== 'Verilog' && !testCasesByProblem[selectedProblem.title]) {
      setOutput('Automatic test cases are not configured for this challenge yet.')
      return
    }

    setIsSubmitting(true)
    setSubmissionResult(null)
    setOutput('⏳ Evaluating your code...')

    try {
     
const isVerilog = selectedLanguage === 'Verilog'
const isOctave = ['MATLAB', 'GNU Octave'].includes(selectedLanguage)

const endpoint = isVerilog
  ? `${API_URL}/submit-verilog-challenge`
  : isOctave
    ? `${API_URL}/submit-octave-challenge`
    : `${API_URL}/submit-code`

      
const payload = isVerilog
  ? {
      problem_id: selectedProblem.id,
      code
    }
  : {
      language: selectedLanguage,
      version: isOctave
        ? '*'
        : selectedLanguage === 'Python'
          ? '3.12.0'
          : '10.2.0',
      code,
      test_cases: testCasesByProblem[selectedProblem.title]
    }


      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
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


const passed = Number(result.passed ?? 0)
const total = Number(
  result.total_tests ??
  result.total_test_cases ??
  result.results?.length ??
  0
)


      if (total > 0 && passed === total) {
        setSolved(previous =>
          previous.includes(selectedProblem.id)
            ? previous
            : [...previous, selectedProblem.id]
        )
      }

      setOutput(
        `Submission completed!\nScore: ${result.score}%\nPassed: ${passed}\nFailed: ${result.failed}`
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
          <div>
            <strong>{solved.length}</strong>
            <span>Solved</span>
          </div>
          <div>
            <strong>{totalProblems}</strong>
            <span>Problems</span>
          </div>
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
              onClick={() => selectCategory(category)}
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
              onClick={() => selectLanguage(item)}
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
            <select
              value={difficulty}
              onChange={event => setDifficulty(event.target.value)}
            >
              <option value="All">All Levels</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
<button
  className={`coding-problem free-practice-item ${
    isFreePractice ? 'active' : ''
  }`}
  onClick={() => {
    setIsFreePractice(true)
    setCode(templates[selectedLanguage] || '// Write your code here')
    setOutput('Your output will appear here...')
    setSubmissionResult(null)
    setCustomInput('')
    setShowTestCases(false)
  }}
>
  <span className="problem-title">Free Coding Practice</span>
  <span className="problem-level easy">Practice</span>
</button>
          {filteredProblems.length > 0 ? (
            filteredProblems.map(problem => (
              <button
                key={problem.id}
                className={`coding-problem ${
                  selectedProblem.id === problem.id ? 'active' : ''
                }`}
                onClick={() => selectProblem(problem)}
              >
                <span className="problem-title">{problem.title}</span>
                <span className={`problem-level ${problem.difficulty.toLowerCase()}`}>
                  {problem.difficulty}
                </span>
                {solved.includes(problem.id) && (
                  <span className="solved-mark">✓ Solved</span>
                )}
              </button>
            ))
          ) : (
            <p className="no-challenges-message">
              No challenges are available for this difficulty level.
            </p>
          )}
        </aside>

        <main className="coding-workspace">
<section className="problem-description">
  {isFreePractice ? (
    <>
      <div className="problem-meta">
        <span>Free Practice Mode</span>
        <span className="problem-level easy">No Restrictions</span>
      </div>

      <h2>Free Coding Practice</h2>
      <p>
        Write and run your own programs without predefined challenges
        or test cases. Choose a supported language and start coding!
      </p>

      <h4>How to Practice</h4>
      <p>1. Select your programming language.</p>
      <p>2. Write your own code in the editor.</p>
      <p>3. Add custom input if required.</p>
      <p>4. Click Run Code to execute your program.</p>
    </>
  ) : (
    <>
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
    </>
  )}
</section>

          <section className="code-panel">
            <div className="editor-toolbar">
              <strong>Code Editor</strong>

              <select
                value={selectedLanguage}
                onChange={event => selectLanguage(event.target.value)}
              >
                {activeCategory.languages.map(item => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className={`runtime-status ${canRun ? 'available' : 'coming-soon'}`}>
              {canRun
                ? `✓ ${selectedLanguage} execution available`
                : `◷ ${selectedLanguage} — Coming Soon`}
            </div>

            <textarea
              className="coding-editor"
              value={code}
              onChange={event => setCode(event.target.value)}
              spellCheck="false"
              aria-label="Code editor"
            />

          
<div className="custom-input-section">
  {!isFreePractice && (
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
                  <pre>{test.stdin || '(No input)'}</pre>
                </div>
                <p>Expected Output: {test.expected_output}</p>
              </div>
            ))
          ) : selectedLanguage === 'Verilog' ? (
            <p>Verilog test cases are evaluated by the backend testbench.</p>
          ) : (
            <p>No automatic test cases are available for this challenge yet.</p>
          )}
        </div>
      )}
    </div>
  )}

  <h4>Custom Input (stdin)</h4>
  <textarea
    className="custom-input-editor"
    value={customInput}
    onChange={event => setCustomInput(event.target.value)}
    placeholder="Enter your input here..."
    rows={5}
    spellCheck="false"
  />

  <div className="editor-actions">
    <button
      className="reset-code"
      onClick={() => {
        setCode(
          isFreePractice
            ? (templates[selectedLanguage] || '// Write your code here')
            : getStarterCode(selectedProblem, selectedLanguage)
        )
        setOutput('Code reset to starter template.')
        setSubmissionResult(null)
      }}
    >
      Reset Code
    </button>

    <button
      className="run-code"
      onClick={runCode}
      disabled={!canRun || isRunning}
      title={!canRun ? 'Execution coming soon' : 'Run your code'}
    >
      {isRunning ? '⏳ Running...' : '▶ Run Code'}
    </button>

    {!isFreePractice && (
      <button
        className="submit-code"
        onClick={submitCode}
        disabled={!canSubmit || isSubmitting}
        title={!canSubmit ? 'Submission coming soon' : 'Submit your code'}
      >
        {isSubmitting ? '⏳ Submitting...' : '✓ Submit Code'}
      </button>
    )}
  </div>

  <div className="coding-output">
    <h4>Console Output</h4>
    <pre>{output}</pre>
  </div>
{webPreview && (
  <div className="coding-output">
    <h4>Web Preview</h4>
    <iframe
      title="APTORYX Web Preview"
      srcDoc={webPreview}
      sandbox="allow-scripts"
      style={{
        width: '100%',
        minHeight: '350px',
        background: '#ffffff',
        border: '1px solid #ddd',
        borderRadius: '8px'
      }}
    />
  </div>
)}
  {!isFreePractice && submissionResult && (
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

      {(submissionResult.results || []).map((test, index) => (
        <div className="test-result" key={test.test_case ?? index}>
          <strong>
            Test Case {test.test_case ?? index + 1}: {
              typeof test.passed === 'boolean'
                ? (test.passed ? 'Passed' : 'Failed')
                : test.status
            }
          </strong>
          <p>Expected: {test.expected_output}</p>
          <p>Actual: {test.actual_output}</p>
        </div>
      ))}
    </div>
  )}
</div>
</section>
</main>
</div>
</div>
)
}

export default CodingPractice
