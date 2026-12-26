import { useState, useEffect, useRef } from 'react'
import Editor from '@monaco-editor/react'
import { Mic, MessageCircle, PencilRuler, ClipboardList, CheckCircle2, ChevronDown, ChevronRight, Play, LoaderCircle, Send, Bug, Activity, Eye, Variable, Layers, GitBranch } from 'lucide-react'
import './CodingPractice.css'
const API_URL = 'http://127.0.0.1:8001'

export const codingCategories = [
  {
    id: 'programming',
    name: 'Programming',
    icon: '\u{1F4BB}',
    description: 'Practice popular programming languages',
    languages: ['Python', 'C', 'C++', 'Java', 'JavaScript', 'C#', 'Go', 'Kotlin', 'Rust', 'PHP']
  },
  {
    id: 'embedded',
    name: 'Embedded Systems & IoT',
    icon: '\u{1F50C}',
    description: 'Build embedded and microcontroller projects',
    languages: ['Arduino C++', 'Embedded C', 'ESP32', 'ESP8266', 'MicroPython', 'Raspberry Pi']
  },
  {
    id: 'vlsi',
    name: 'VLSI & Digital Design',
    icon: '\u{26A1}',
    description: 'Practice hardware description languages',
    languages: ['Verilog', 'SystemVerilog', 'VHDL', 'RTL Design', 'Testbench']
  },
  {
    id: 'web',
    name: 'Web Development',
    icon: '\u{1F310}',
    description: 'Build websites and applications',
    languages: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Node.js', 'SQL']
  },
  {
    id: 'aiml',
    name: 'AI & Machine Learning',
    icon: '\u{1F916}',
    description: 'Explore artificial intelligence',
    languages: ['Python', 'NumPy', 'Pandas', 'Machine Learning', 'Deep Learning']
  },
  {
    id: 'prompt',
    name: 'Prompt Engineering',
    icon: '\u{2728}',
    description: 'Master AI prompting techniques',
    languages: ['General', 'Plain Text', 'Python', 'JavaScript']
  },
  {
    id: 'engineering',
    name: 'Engineering & Simulation',
    icon: '\u{1F4CA}',
    description: 'Practice engineering calculations and simulations',
    languages: ['MATLAB', 'GNU Octave', 'Signal Processing', 'Control Systems', 'DSP']
  },
  {
    id: 'robotics',
    name: 'Robotics & Automation',
    icon: '\u{1F916}',
    description: 'Learn robotics and automation programming',
    languages: ['ROS', 'Python Robotics', 'PLC', 'Structured Text']
  }
]

export const problemsByCategory = {
  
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
    },

      // C Programming Challenges (161ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“170)
  {
    id: 161,
    title: 'C Sum of Two Numbers',
    difficulty: 'Easy',
    topic: 'C Basics',
    description: 'Write a C program to add two integers and display their sum.',
    example: 'Sum: 30',
    starter: `#include <stdio.h>

int main() {
    int a = 10, b = 20;
    int sum = a + b;

    printf("Sum: %d\\n", sum);
    return 0;
}`
  },
  {
    id: 162,
    title: 'C Even or Odd',
    difficulty: 'Easy',
    topic: 'C Conditions',
    description: 'Check whether a given integer is even or odd.',
    example: 'Number: 8\nEven',
    starter: `#include <stdio.h>

int main() {
    int number = 8;

    if (number % 2 == 0) {
        printf("Even\\n");
    } else {
        printf("Odd\\n");
    }

    return 0;
}`
  },
  {
    id: 163,
    title: 'C Factorial',
    difficulty: 'Easy',
    topic: 'C Loops',
    description: 'Calculate the factorial of a positive integer using a loop.',
    example: 'Factorial: 120',
    starter: `#include <stdio.h>

int main() {
    int number = 5;
    int factorial = 1;

    for (int i = 1; i <= number; i++) {
        factorial *= i;
    }

    printf("Factorial: %d\\n", factorial);
    return 0;
}`
  },
  {
    id: 164,
    title: 'C Fibonacci Series',
    difficulty: 'Medium',
    topic: 'C Loops',
    description: 'Generate the first 7 numbers of the Fibonacci sequence.',
    example: '0 1 1 2 3 5 8',
    starter: `#include <stdio.h>

int main() {
    int a = 0, b = 1, next;

    for (int i = 0; i < 7; i++) {
        printf("%d ", a);
        next = a + b;
        a = b;
        b = next;
    }

    printf("\\n");
    return 0;
}`
  },
  {
    id: 165,
    title: 'C Prime Number Checker',
    difficulty: 'Medium',
    topic: 'C Number Logic',
    description: 'Check whether a given number is prime.',
    example: 'Number: 17\nPrime',
    starter: `#include <stdio.h>

int main() {
    int number = 17;
    int isPrime = 1;

    if (number <= 1) {
        isPrime = 0;
    }

    for (int i = 2; i * i <= number; i++) {
        if (number % i == 0) {
            isPrime = 0;
            break;
        }
    }

    printf("%s\\n", isPrime ? "Prime" : "Not Prime");
    return 0;
}`
  },
  {
    id: 166,
    title: 'C Reverse an Array',
    difficulty: 'Medium',
    topic: 'C Arrays',
    description: 'Reverse the elements of an integer array and display the result.',
    example: 'Reversed: 5 4 3 2 1',
    starter: `#include <stdio.h>

int main() {
    int arr[] = {1, 2, 3, 4, 5};
    int size = 5;

    for (int i = size - 1; i >= 0; i--) {
        printf("%d ", arr[i]);
    }

    printf("\\n");
    return 0;
}`
  },
  {
    id: 167,
    title: 'C Find Largest Array Element',
    difficulty: 'Easy',
    topic: 'C Arrays',
    description: 'Find the largest value in an integer array.',
    example: 'Largest: 90',
    starter: `#include <stdio.h>

int main() {
    int arr[] = {12, 45, 90, 34, 67};
    int largest = arr[0];

    for (int i = 1; i < 5; i++) {
        if (arr[i] > largest) {
            largest = arr[i];
        }
    }

    printf("Largest: %d\\n", largest);
    return 0;
}`
  },
  {
    id: 168,
    title: 'C Linear Search',
    difficulty: 'Easy',
    topic: 'C Searching',
    description: 'Search for a target value in an array using linear search.',
    example: 'Element found at index: 2',
    starter: `#include <stdio.h>

int main() {
    int arr[] = {10, 20, 30, 40, 50};
    int target = 30;
    int found = -1;

    for (int i = 0; i < 5; i++) {
        if (arr[i] == target) {
            found = i;
            break;
        }
    }

    if (found != -1) {
        printf("Element found at index: %d\\n", found);
    } else {
        printf("Element not found\\n");
    }

    return 0;
}`
  },
  {
    id: 169,
    title: 'C String Palindrome',
    difficulty: 'Medium',
    topic: 'C Strings',
    description: 'Check whether a string is a palindrome.',
    example: 'madam is a palindrome',
    starter: `#include <stdio.h>
#include <string.h>

int main() {
    char str[] = "madam";
    int length = strlen(str);
    int palindrome = 1;

    for (int i = 0; i < length / 2; i++) {
        if (str[i] != str[length - i - 1]) {
            palindrome = 0;
            break;
        }
    }

    printf("%s\\n", palindrome ? "Palindrome" : "Not Palindrome");
    return 0;
}`
  },
  {
    id: 170,
    title: 'C Swap Two Numbers',
    difficulty: 'Easy',
    topic: 'C Variables',
    description: 'Swap two integer values using a temporary variable.',
    example: 'Before: 10 20\nAfter: 20 10',
    starter: `#include <stdio.h>

int main() {
    int a = 10, b = 20;
    int temp;

    printf("Before: %d %d\\n", a, b);

    temp = a;
    a = b;
    b = temp;

    printf("After: %d %d\\n", a, b);
    return 0;
}`
  },

  // C++ Programming Challenges (171ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“180)
  {
    id: 171,
    title: 'C++ Hello World',
    difficulty: 'Easy',
    topic: 'C++ Basics',
    description: 'Print Hello, World! using C++.',
    example: 'Hello, World!',
    starter: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}`
  },
  {
    id: 172,
    title: 'C++ Sum of Two Numbers',
    difficulty: 'Easy',
    topic: 'C++ Variables',
    description: 'Add two integers and display their sum.',
    example: 'Sum: 30',
    starter: `#include <iostream>
using namespace std;

int main() {
    int a = 10, b = 20;
    cout << "Sum: " << a + b << endl;
    return 0;
}`
  },
  {
    id: 173,
    title: 'C++ Even or Odd',
    difficulty: 'Easy',
    topic: 'C++ Conditions',
    description: 'Check whether a number is even or odd.',
    example: 'Even',
    starter: `#include <iostream>
using namespace std;

int main() {
    int n = 8;
    if (n % 2 == 0)
        cout << "Even" << endl;
    else
        cout << "Odd" << endl;
    return 0;
}`
  },
  {
    id: 174,
    title: 'C++ Factorial',
    difficulty: 'Easy',
    topic: 'C++ Loops',
    description: 'Calculate factorial using a for loop.',
    example: 'Factorial: 120',
    starter: `#include <iostream>
using namespace std;

int main() {
    int n = 5, fact = 1;
    for (int i = 1; i <= n; i++)
        fact *= i;
    cout << "Factorial: " << fact << endl;
    return 0;
}`
  },
  {
    id: 175,
    title: 'C++ Fibonacci Series',
    difficulty: 'Medium',
    topic: 'C++ Loops',
    description: 'Print the first seven Fibonacci numbers.',
    example: '0 1 1 2 3 5 8',
    starter: `#include <iostream>
using namespace std;

int main() {
    int a = 0, b = 1;
    for (int i = 0; i < 7; i++) {
        cout << a << " ";
        int next = a + b;
        a = b;
        b = next;
    }
    cout << endl;
    return 0;
}`
  },
  {
    id: 176,
    title: 'C++ Prime Number Checker',
    difficulty: 'Medium',
    topic: 'C++ Number Logic',
    description: 'Check whether a number is prime.',
    example: 'Prime',
    starter: `#include <iostream>
using namespace std;

int main() {
    int n = 17;
    bool prime = n > 1;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) {
            prime = false;
            break;
        }
    }
    cout << (prime ? "Prime" : "Not Prime") << endl;
    return 0;
}`
  },
  {
    id: 177,
    title: 'C++ Reverse an Array',
    difficulty: 'Medium',
    topic: 'C++ Arrays',
    description: 'Display an integer array in reverse order.',
    example: '5 4 3 2 1',
    starter: `#include <iostream>
using namespace std;

int main() {
    int arr[] = {1, 2, 3, 4, 5};
    for (int i = 4; i >= 0; i--)
        cout << arr[i] << " ";
    cout << endl;
    return 0;
}`
  },
  {
    id: 178,
    title: 'C++ Largest Array Element',
    difficulty: 'Easy',
    topic: 'C++ Arrays',
    description: 'Find the largest element in an array.',
    example: 'Largest: 90',
    starter: `#include <iostream>
using namespace std;

int main() {
    int arr[] = {12, 45, 90, 34, 67};
    int largest = arr[0];
    for (int i = 1; i < 5; i++) {
        if (arr[i] > largest)
            largest = arr[i];
    }
    cout << "Largest: " << largest << endl;
    return 0;
}`
  },
  {
    id: 179,
    title: 'C++ Linear Search',
    difficulty: 'Easy',
    topic: 'C++ Searching',
    description: 'Find a target element using linear search.',
    example: 'Found at index: 2',
    starter: `#include <iostream>
using namespace std;

int main() {
    int arr[] = {10, 20, 30, 40, 50};
    int target = 30, found = -1;
    for (int i = 0; i < 5; i++) {
        if (arr[i] == target) {
            found = i;
            break;
        }
    }
    if (found != -1)
        cout << "Found at index: " << found << endl;
    else
        cout << "Not found" << endl;
    return 0;
}`
  },
  {
    id: 180,
    title: 'C++ String Palindrome',
    difficulty: 'Medium',
    topic: 'C++ Strings',
    description: 'Check whether a string is a palindrome.',
    example: 'Palindrome',
    starter: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string s = "madam";
    string reversed = s;
    for (int i = 0, j = (int)s.length() - 1; i < j; i++, j--)
        swap(reversed[i], reversed[j]);
    cout << (s == reversed ? "Palindrome" : "Not Palindrome") << endl;
    return 0;
}`
  },

  // Java Programming Challenges (181ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“190)
  {
    id: 181,
    title: 'Java Hello World',
    difficulty: 'Easy',
    topic: 'Java Basics',
    description: 'Print Hello, World! using Java.',
    example: 'Hello, World!',
    starter: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`
  },
  {
    id: 182,
    title: 'Java Sum of Two Numbers',
    difficulty: 'Easy',
    topic: 'Java Variables',
    description: 'Add two integers and display their sum.',
    example: 'Sum: 30',
    starter: `public class Main {
    public static void main(String[] args) {
        int a = 10, b = 20;
        System.out.println("Sum: " + (a + b));
    }
}`
  },
  {
    id: 183,
    title: 'Java Even or Odd',
    difficulty: 'Easy',
    topic: 'Java Conditions',
    description: 'Check whether a number is even or odd.',
    example: 'Even',
    starter: `public class Main {
    public static void main(String[] args) {
        int n = 8;
        if (n % 2 == 0)
            System.out.println("Even");
        else
            System.out.println("Odd");
    }
}`
  },
  {
    id: 184,
    title: 'Java Factorial',
    difficulty: 'Easy',
    topic: 'Java Loops',
    description: 'Calculate factorial using a loop.',
    example: 'Factorial: 120',
    starter: `public class Main {
    public static void main(String[] args) {
        int n = 5, fact = 1;
        for (int i = 1; i <= n; i++)
            fact *= i;
        System.out.println("Factorial: " + fact);
    }
}`
  },
  {
    id: 185,
    title: 'Java Fibonacci Series',
    difficulty: 'Medium',
    topic: 'Java Loops',
    description: 'Print the first seven Fibonacci numbers.',
    example: '0 1 1 2 3 5 8',
    starter: `public class Main {
    public static void main(String[] args) {
        int a = 0, b = 1;
        for (int i = 0; i < 7; i++) {
            System.out.print(a + " ");
            int next = a + b;
            a = b;
            b = next;
        }
        System.out.println();
    }
}`
  },
  {
    id: 186,
    title: 'Java Prime Number Checker',
    difficulty: 'Medium',
    topic: 'Java Number Logic',
    description: 'Check whether a number is prime.',
    example: 'Prime',
    starter: `public class Main {
    public static void main(String[] args) {
        int n = 17;
        boolean prime = n > 1;
        for (int i = 2; i * i <= n; i++) {
            if (n % i == 0) {
                prime = false;
                break;
            }
        }
        System.out.println(prime ? "Prime" : "Not Prime");
    }
}`
  },
  {
    id: 187,
    title: 'Java Reverse an Array',
    difficulty: 'Medium',
    topic: 'Java Arrays',
    description: 'Display an integer array in reverse order.',
    example: '5 4 3 2 1',
    starter: `public class Main {
    public static void main(String[] args) {
        int[] arr = {1, 2, 3, 4, 5};
        for (int i = arr.length - 1; i >= 0; i--)
            System.out.print(arr[i] + " ");
        System.out.println();
    }
}`
  },
  {
    id: 188,
    title: 'Java Largest Array Element',
    difficulty: 'Easy',
    topic: 'Java Arrays',
    description: 'Find the largest element in an integer array.',
    example: 'Largest: 90',
    starter: `public class Main {
    public static void main(String[] args) {
        int[] arr = {12, 45, 90, 34, 67};
        int largest = arr[0];
        for (int i = 1; i < arr.length; i++) {
            if (arr[i] > largest)
                largest = arr[i];
        }
        System.out.println("Largest: " + largest);
    }
}`
  },
  {
    id: 189,
    title: 'Java Linear Search',
    difficulty: 'Easy',
    topic: 'Java Searching',
    description: 'Find a target element using linear search.',
    example: 'Found at index: 2',
    starter: `public class Main {
    public static void main(String[] args) {
        int[] arr = {10, 20, 30, 40, 50};
        int target = 30, found = -1;
        for (int i = 0; i < arr.length; i++) {
            if (arr[i] == target) {
                found = i;
                break;
            }
        }
        if (found != -1)
            System.out.println("Found at index: " + found);
        else
            System.out.println("Not found");
    }
}`
  },
  {
    id: 190,
    title: 'Java String Palindrome',
    difficulty: 'Medium',
    topic: 'Java Strings',
    description: 'Check whether a string is a palindrome.',
    example: 'Palindrome',
    starter: `public class Main {
    public static void main(String[] args) {
        String s = "madam";
        String reversed = new StringBuilder(s).reverse().toString();
        System.out.println(s.equals(reversed) ? "Palindrome" : "Not Palindrome");
    }
}`
  },

  // JavaScript Programming Challenges (191ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“200)
  {
    id: 191,
    title: 'JavaScript Hello World',
    difficulty: 'Easy',
    topic: 'JavaScript Basics',
    description: 'Print Hello, World! using JavaScript.',
    example: 'Hello, World!',
    starter: `console.log("Hello, World!");`
  },
  {
    id: 192,
    title: 'JavaScript Sum of Two Numbers',
    difficulty: 'Easy',
    topic: 'JavaScript Variables',
    description: 'Add two numbers and display their sum.',
    example: 'Sum: 30',
    starter: `const a = 10;
const b = 20;
console.log("Sum:", a + b);`
  },
  {
    id: 193,
    title: 'JavaScript Even or Odd',
    difficulty: 'Easy',
    topic: 'JavaScript Conditions',
    description: 'Check whether a number is even or odd.',
    example: 'Even',
    starter: `const number = 8;

if (number % 2 === 0) {
    console.log("Even");
} else {
    console.log("Odd");
}`
  },
  {
    id: 194,
    title: 'JavaScript Factorial',
    difficulty: 'Easy',
    topic: 'JavaScript Loops',
    description: 'Calculate factorial using a loop.',
    example: 'Factorial: 120',
    starter: `const number = 5;
let factorial = 1;

for (let i = 1; i <= number; i++) {
    factorial *= i;
}

console.log("Factorial:", factorial);`
  },
  {
    id: 195,
    title: 'JavaScript Fibonacci Series',
    difficulty: 'Medium',
    topic: 'JavaScript Loops',
    description: 'Generate the first seven Fibonacci numbers.',
    example: '0 1 1 2 3 5 8',
    starter: `let a = 0;
let b = 1;
const result = [];

for (let i = 0; i < 7; i++) {
    result.push(a);
    const next = a + b;
    a = b;
    b = next;
}

console.log(result.join(" "));`
  },
  {
    id: 196,
    title: 'JavaScript Prime Number Checker',
    difficulty: 'Medium',
    topic: 'JavaScript Number Logic',
    description: 'Check whether a number is prime.',
    example: 'Prime',
    starter: `const number = 17;
let isPrime = number > 1;

for (let i = 2; i * i <= number; i++) {
    if (number % i === 0) {
        isPrime = false;
        break;
    }
}

console.log(isPrime ? "Prime" : "Not Prime");`
  },
  {
    id: 197,
    title: 'JavaScript Reverse an Array',
    difficulty: 'Easy',
    topic: 'JavaScript Arrays',
    description: 'Reverse an array without changing the original array.',
    example: '5 4 3 2 1',
    starter: `const numbers = [1, 2, 3, 4, 5];
const reversed = [...numbers].reverse();

console.log(reversed.join(" "));`
  },
  {
    id: 198,
    title: 'JavaScript Largest Array Element',
    difficulty: 'Easy',
    topic: 'JavaScript Arrays',
    description: 'Find the largest number in an array.',
    example: 'Largest: 90',
    starter: `const numbers = [12, 45, 90, 34, 67];
const largest = Math.max(...numbers);

console.log("Largest:", largest);`
  },
  {
    id: 199,
    title: 'JavaScript Linear Search',
    difficulty: 'Easy',
    topic: 'JavaScript Searching',
    description: 'Find the index of a target value in an array.',
    example: 'Found at index: 2',
    starter: `const numbers = [10, 20, 30, 40, 50];
const target = 30;
const index = numbers.indexOf(target);

if (index !== -1) {
    console.log("Found at index:", index);
} else {
    console.log("Not found");
}`
  },
  {
    id: 200,
    title: 'JavaScript String Palindrome',
    difficulty: 'Medium',
    topic: 'JavaScript Strings',
    description: 'Check whether a string is a palindrome.',
    example: 'Palindrome',
    starter: `const str = "madam";
const reversed = str.split("").reverse().join("");

console.log(
    str === reversed ? "Palindrome" : "Not Palindrome"
);`
  },

  // C# Programming Challenges (261ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“270)
  {
    id: 261,
    title: 'C# Hello World',
    difficulty: 'Easy',
    topic: 'C# Basics',
    description: 'Print Hello, World! using C#.',
    example: 'Hello, World!',
    starter: `using System;

class Program {
    static void Main() {
        Console.WriteLine("Hello, World!");
    }
}`
  },
  {
    id: 262,
    title: 'C# Sum of Two Numbers',
    difficulty: 'Easy',
    topic: 'C# Variables',
    description: 'Add two integers and display their sum.',
    example: 'Sum: 30',
    starter: `using System;

class Program {
    static void Main() {
        int a = 10, b = 20;
        Console.WriteLine("Sum: " + (a + b));
    }
}`
  },
  {
    id: 263,
    title: 'C# Even or Odd',
    difficulty: 'Easy',
    topic: 'C# Conditions',
    description: 'Check whether a number is even or odd.',
    example: 'Even',
    starter: `using System;

class Program {
    static void Main() {
        int number = 8;
        if (number % 2 == 0)
            Console.WriteLine("Even");
        else
            Console.WriteLine("Odd");
    }
}`
  },
  {
    id: 264,
    title: 'C# Factorial',
    difficulty: 'Easy',
    topic: 'C# Loops',
    description: 'Calculate factorial using a loop.',
    example: 'Factorial: 120',
    starter: `using System;

class Program {
    static void Main() {
        int number = 5;
        int factorial = 1;

        for (int i = 1; i <= number; i++)
            factorial *= i;

        Console.WriteLine("Factorial: " + factorial);
    }
}`
  },
  {
    id: 265,
    title: 'C# Fibonacci Series',
    difficulty: 'Medium',
    topic: 'C# Loops',
    description: 'Generate the first seven Fibonacci numbers.',
    example: '0 1 1 2 3 5 8',
    starter: `using System;

class Program {
    static void Main() {
        int a = 0, b = 1;

        for (int i = 0; i < 7; i++) {
            Console.Write(a + " ");
            int next = a + b;
            a = b;
            b = next;
        }

        Console.WriteLine();
    }
}`
  },
  {
    id: 266,
    title: 'C# Prime Number Checker',
    difficulty: 'Medium',
    topic: 'C# Number Logic',
    description: 'Check whether a number is prime.',
    example: 'Prime',
    starter: `using System;

class Program {
    static void Main() {
        int number = 17;
        bool isPrime = number > 1;

        for (int i = 2; i * i <= number; i++) {
            if (number % i == 0) {
                isPrime = false;
                break;
            }
        }

        Console.WriteLine(isPrime ? "Prime" : "Not Prime");
    }
}`
  },
  {
    id: 267,
    title: 'C# Reverse an Array',
    difficulty: 'Medium',
    topic: 'C# Arrays',
    description: 'Display an integer array in reverse order.',
    example: '5 4 3 2 1',
    starter: `using System;

class Program {
    static void Main() {
        int[] numbers = {1, 2, 3, 4, 5};

        for (int i = numbers.Length - 1; i >= 0; i--)
            Console.Write(numbers[i] + " ");

        Console.WriteLine();
    }
}`
  },
  {
    id: 268,
    title: 'C# Largest Array Element',
    difficulty: 'Easy',
    topic: 'C# Arrays',
    description: 'Find the largest element in an array.',
    example: 'Largest: 90',
    starter: `using System;

class Program {
    static void Main() {
        int[] numbers = {12, 45, 90, 34, 67};
        int largest = numbers[0];

        foreach (int number in numbers) {
            if (number > largest)
                largest = number;
        }

        Console.WriteLine("Largest: " + largest);
    }
}`
  },
  {
    id: 269,
    title: 'C# Linear Search',
    difficulty: 'Easy',
    topic: 'C# Searching',
    description: 'Find a target element using linear search.',
    example: 'Found at index: 2',
    starter: `using System;

class Program {
    static void Main() {
        int[] numbers = {10, 20, 30, 40, 50};
        int target = 30;
        int found = -1;

        for (int i = 0; i < numbers.Length; i++) {
            if (numbers[i] == target) {
                found = i;
                break;
            }
        }

        Console.WriteLine(found != -1
            ? "Found at index: " + found
            : "Not found");
    }
}`
  },
  {
    id: 270,
    title: 'C# String Palindrome',
    difficulty: 'Medium',
    topic: 'C# Strings',
    description: 'Check whether a string is a palindrome.',
    example: 'Palindrome',
    starter: `using System;

class Program {
    static void Main() {
        string value = "madam";
        char[] characters = value.ToCharArray();
        Array.Reverse(characters);
        string reversed = new string(characters);

        Console.WriteLine(value == reversed
            ? "Palindrome"
            : "Not Palindrome");
    }
}`
  },

  // Go Programming Challenges (271ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“280)
  {
    id: 271,
    title: 'Go Hello World',
    difficulty: 'Easy',
    topic: 'Go Basics',
    description: 'Print Hello, World! using Go.',
    example: 'Hello, World!',
    starter: `package main

import "fmt"

func main() {
    fmt.Println("Hello, World!")
}`
  },
  {
    id: 272,
    title: 'Go Sum of Two Numbers',
    difficulty: 'Easy',
    topic: 'Go Variables',
    description: 'Add two integers and display their sum.',
    example: 'Sum: 30',
    starter: `package main

import "fmt"

func main() {
    a, b := 10, 20
    fmt.Println("Sum:", a+b)
}`
  },
  {
    id: 273,
    title: 'Go Even or Odd',
    difficulty: 'Easy',
    topic: 'Go Conditions',
    description: 'Check whether a number is even or odd.',
    example: 'Even',
    starter: `package main

import "fmt"

func main() {
    number := 8
    if number%2 == 0 {
        fmt.Println("Even")
    } else {
        fmt.Println("Odd")
    }
}`
  },
  {
    id: 274,
    title: 'Go Factorial',
    difficulty: 'Easy',
    topic: 'Go Loops',
    description: 'Calculate factorial using a loop.',
    example: 'Factorial: 120',
    starter: `package main

import "fmt"

func main() {
    number := 5
    factorial := 1

    for i := 1; i <= number; i++ {
        factorial *= i
    }

    fmt.Println("Factorial:", factorial)
}`
  },
  {
    id: 275,
    title: 'Go Fibonacci Series',
    difficulty: 'Medium',
    topic: 'Go Loops',
    description: 'Generate the first seven Fibonacci numbers.',
    example: '0 1 1 2 3 5 8',
    starter: `package main

import "fmt"

func main() {
    a, b := 0, 1

    for i := 0; i < 7; i++ {
        fmt.Print(a, " ")
        a, b = b, a+b
    }

    fmt.Println()
}`
  },
  {
    id: 276,
    title: 'Go Prime Number Checker',
    difficulty: 'Medium',
    topic: 'Go Number Logic',
    description: 'Check whether a number is prime.',
    example: 'Prime',
    starter: `package main

import "fmt"

func main() {
    number := 17
    isPrime := number > 1

    for i := 2; i*i <= number; i++ {
        if number%i == 0 {
            isPrime = false
            break
        }
    }

    if isPrime {
        fmt.Println("Prime")
    } else {
        fmt.Println("Not Prime")
    }
}`
  },
  {
    id: 277,
    title: 'Go Reverse an Array',
    difficulty: 'Medium',
    topic: 'Go Arrays',
    description: 'Display an integer array in reverse order.',
    example: '5 4 3 2 1',
    starter: `package main

import "fmt"

func main() {
    numbers := [5]int{1, 2, 3, 4, 5}

    for i := len(numbers) - 1; i >= 0; i-- {
        fmt.Print(numbers[i], " ")
    }

    fmt.Println()
}`
  },
  {
    id: 278,
    title: 'Go Largest Array Element',
    difficulty: 'Easy',
    topic: 'Go Arrays',
    description: 'Find the largest element in an array.',
    example: 'Largest: 90',
    starter: `package main

import "fmt"

func main() {
    numbers := []int{12, 45, 90, 34, 67}
    largest := numbers[0]

    for _, number := range numbers {
        if number > largest {
            largest = number
        }
    }

    fmt.Println("Largest:", largest)
}`
  },
  {
    id: 279,
    title: 'Go Linear Search',
    difficulty: 'Easy',
    topic: 'Go Searching',
    description: 'Find a target element using linear search.',
    example: 'Found at index: 2',
    starter: `package main

import "fmt"

func main() {
    numbers := []int{10, 20, 30, 40, 50}
    target := 30
    found := -1

    for i, number := range numbers {
        if number == target {
            found = i
            break
        }
    }

    if found != -1 {
        fmt.Println("Found at index:", found)
    } else {
        fmt.Println("Not found")
    }
}`
  },
  {
    id: 280,
    title: 'Go String Palindrome',
    difficulty: 'Medium',
    topic: 'Go Strings',
    description: 'Check whether a string is a palindrome.',
    example: 'Palindrome',
    starter: `package main

import "fmt"

func main() {
    value := "madam"
    isPalindrome := true

    for i, j := 0, len(value)-1; i < j; i, j = i+1, j-1 {
        if value[i] != value[j] {
            isPalindrome = false
            break
        }
    }

    if isPalindrome {
        fmt.Println("Palindrome")
    } else {
        fmt.Println("Not Palindrome")
    }
}`
  },

  // Kotlin Programming Challenges (281ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“290)
  {
    id: 281,
    title: 'Kotlin Hello World',
    difficulty: 'Easy',
    topic: 'Kotlin Basics',
    description: 'Print Hello, World! using Kotlin.',
    example: 'Hello, World!',
    starter: `fun main() {
    println("Hello, World!")
}`
  },
  {
    id: 282,
    title: 'Kotlin Sum of Two Numbers',
    difficulty: 'Easy',
    topic: 'Kotlin Variables',
    description: 'Add two integers and display their sum.',
    example: 'Sum: 30',
    starter: `fun main() {
    val a = 10
    val b = 20
    println("Sum: \${a + b}")
}`
  },
  {
    id: 283,
    title: 'Kotlin Even or Odd',
    difficulty: 'Easy',
    topic: 'Kotlin Conditions',
    description: 'Check whether a number is even or odd.',
    example: 'Even',
    starter: `fun main() {
    val number = 8
    if (number % 2 == 0) {
        println("Even")
    } else {
        println("Odd")
    }
}`
  },
  {
    id: 284,
    title: 'Kotlin Factorial',
    difficulty: 'Easy',
    topic: 'Kotlin Loops',
    description: 'Calculate factorial using a loop.',
    example: 'Factorial: 120',
    starter: `fun main() {
    val number = 5
    var factorial = 1

    for (i in 1..number) {
        factorial *= i
    }

    println("Factorial: $factorial")
}`
  },
  {
    id: 285,
    title: 'Kotlin Fibonacci Series',
    difficulty: 'Medium',
    topic: 'Kotlin Loops',
    description: 'Generate the first seven Fibonacci numbers.',
    example: '0 1 1 2 3 5 8',
    starter: `fun main() {
    var a = 0
    var b = 1

    for (i in 0 until 7) {
        print("$a ")
        val next = a + b
        a = b
        b = next
    }

    println()
}`
  },
  {
    id: 286,
    title: 'Kotlin Prime Number Checker',
    difficulty: 'Medium',
    topic: 'Kotlin Number Logic',
    description: 'Check whether a number is prime.',
    example: 'Prime',
    starter: `fun main() {
    val number = 17
    var isPrime = number > 1

    for (i in 2..number / 2) {
        if (number % i == 0) {
            isPrime = false
            break
        }
    }

    println(if (isPrime) "Prime" else "Not Prime")
}`
  },
  {
    id: 287,
    title: 'Kotlin Reverse an Array',
    difficulty: 'Medium',
    topic: 'Kotlin Arrays',
    description: 'Display an integer array in reverse order.',
    example: '5 4 3 2 1',
    starter: `fun main() {
    val numbers = intArrayOf(1, 2, 3, 4, 5)

    for (i in numbers.indices.reversed()) {
        print("\${numbers[i]} ")
    }

    println()
}`
  },
  {
    id: 288,
    title: 'Kotlin Largest Array Element',
    difficulty: 'Easy',
    topic: 'Kotlin Arrays',
    description: 'Find the largest element in an array.',
    example: 'Largest: 90',
    starter: `fun main() {
    val numbers = intArrayOf(12, 45, 90, 34, 67)
    var largest = numbers[0]

    for (number in numbers) {
        if (number > largest) {
            largest = number
        }
    }

    println("Largest: $largest")
}`
  },
  {
    id: 289,
    title: 'Kotlin Linear Search',
    difficulty: 'Easy',
    topic: 'Kotlin Searching',
    description: 'Find a target element using linear search.',
    example: 'Found at index: 2',
    starter: `fun main() {
    val numbers = intArrayOf(10, 20, 30, 40, 50)
    val target = 30
    var found = -1

    for (i in numbers.indices) {
        if (numbers[i] == target) {
            found = i
            break
        }
    }

    if (found != -1) {
        println("Found at index: $found")
    } else {
        println("Not found")
    }
}`
  },
  {
    id: 290,
    title: 'Kotlin String Palindrome',
    difficulty: 'Medium',
    topic: 'Kotlin Strings',
    description: 'Check whether a string is a palindrome.',
    example: 'Palindrome',
    starter: `fun main() {
    val value = "madam"
    val reversed = value.reversed()

    println(if (value == reversed) "Palindrome" else "Not Palindrome")
}`
  },

  // Rust Programming Challenges (291ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“300)
  {
    id: 291,
    title: 'Rust Hello World',
    difficulty: 'Easy',
    topic: 'Rust Basics',
    description: 'Print Hello, World! using Rust.',
    example: 'Hello, World!',
    starter: `fn main() {
    println!("Hello, World!");
}`
  },
  {
    id: 292,
    title: 'Rust Sum of Two Numbers',
    difficulty: 'Easy',
    topic: 'Rust Variables',
    description: 'Add two integers and display their sum.',
    example: 'Sum: 30',
    starter: `fn main() {
    let a = 10;
    let b = 20;
    println!("Sum: {}", a + b);
}`
  },
  {
    id: 293,
    title: 'Rust Even or Odd',
    difficulty: 'Easy',
    topic: 'Rust Conditions',
    description: 'Check whether a number is even or odd.',
    example: 'Even',
    starter: `fn main() {
    let number = 8;

    if number % 2 == 0 {
        println!("Even");
    } else {
        println!("Odd");
    }
}`
  },
  {
    id: 294,
    title: 'Rust Factorial',
    difficulty: 'Easy',
    topic: 'Rust Loops',
    description: 'Calculate factorial using a loop.',
    example: 'Factorial: 120',
    starter: `fn main() {
    let number = 5;
    let mut factorial = 1;

    for i in 1..=number {
        factorial *= i;
    }

    println!("Factorial: {}", factorial);
}`
  },
  {
    id: 295,
    title: 'Rust Fibonacci Series',
    difficulty: 'Medium',
    topic: 'Rust Loops',
    description: 'Generate the first seven Fibonacci numbers.',
    example: '0 1 1 2 3 5 8',
    starter: `fn main() {
    let mut a = 0;
    let mut b = 1;

    for _ in 0..7 {
        print!("{} ", a);
        let next = a + b;
        a = b;
        b = next;
    }

    println!();
}`
  },
  {
    id: 296,
    title: 'Rust Prime Number Checker',
    difficulty: 'Medium',
    topic: 'Rust Number Logic',
    description: 'Check whether a number is prime.',
    example: 'Prime',
    starter: `fn main() {
    let number = 17;
    let mut is_prime = number > 1;

    for i in 2..number {
        if number % i == 0 {
            is_prime = false;
            break;
        }
    }

    println!("{}", if is_prime { "Prime" } else { "Not Prime" });
}`
  },
  {
    id: 297,
    title: 'Rust Reverse an Array',
    difficulty: 'Medium',
    topic: 'Rust Arrays',
    description: 'Display an integer array in reverse order.',
    example: '5 4 3 2 1',
    starter: `fn main() {
    let numbers = [1, 2, 3, 4, 5];

    for number in numbers.iter().rev() {
        print!("{} ", number);
    }

    println!();
}`
  },
  {
    id: 298,
    title: 'Rust Largest Array Element',
    difficulty: 'Easy',
    topic: 'Rust Arrays',
    description: 'Find the largest element in an array.',
    example: 'Largest: 90',
    starter: `fn main() {
    let numbers = [12, 45, 90, 34, 67];
    let mut largest = numbers[0];

    for number in numbers.iter() {
        if *number > largest {
            largest = *number;
        }
    }

    println!("Largest: {}", largest);
}`
  },
  {
    id: 299,
    title: 'Rust Linear Search',
    difficulty: 'Easy',
    topic: 'Rust Searching',
    description: 'Find a target element using linear search.',
    example: 'Found at index: 2',
    starter: `fn main() {
    let numbers = [10, 20, 30, 40, 50];
    let target = 30;

    match numbers.iter().position(|&x| x == target) {
        Some(index) => println!("Found at index: {}", index),
        None => println!("Not found"),
    }
}`
  },
  {
    id: 300,
    title: 'Rust String Palindrome',
    difficulty: 'Medium',
    topic: 'Rust Strings',
    description: 'Check whether a string is a palindrome.',
    example: 'Palindrome',
    starter: `fn main() {
    let value = "madam";
    let reversed: String = value.chars().rev().collect();

    if value == reversed {
        println!("Palindrome");
    } else {
        println!("Not Palindrome");
    }
}`
  },

  // PHP Programming Challenges (301ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“310)
  {
    id: 301,
    title: 'PHP Hello World',
    difficulty: 'Easy',
    topic: 'PHP Basics',
    description: 'Print Hello, World! using PHP.',
    example: 'Hello, World!',
    starter: `<?php
echo "Hello, World!\\n";
?>`
  },
  {
    id: 302,
    title: 'PHP Sum of Two Numbers',
    difficulty: 'Easy',
    topic: 'PHP Variables',
    description: 'Add two integers and display their sum.',
    example: 'Sum: 30',
    starter: `<?php
$a = 10;
$b = 20;
echo "Sum: " . ($a + $b) . "\\n";
?>`
  },
  {
    id: 303,
    title: 'PHP Even or Odd',
    difficulty: 'Easy',
    topic: 'PHP Conditions',
    description: 'Check whether a number is even or odd.',
    example: 'Even',
    starter: `<?php
$number = 8;

if ($number % 2 == 0) {
    echo "Even\\n";
} else {
    echo "Odd\\n";
}
?>`
  },
  {
    id: 304,
    title: 'PHP Factorial',
    difficulty: 'Easy',
    topic: 'PHP Loops',
    description: 'Calculate factorial using a loop.',
    example: 'Factorial: 120',
    starter: `<?php
$number = 5;
$factorial = 1;

for ($i = 1; $i <= $number; $i++) {
    $factorial *= $i;
}

echo "Factorial: " . $factorial . "\\n";
?>`
  },
  {
    id: 305,
    title: 'PHP Fibonacci Series',
    difficulty: 'Medium',
    topic: 'PHP Loops',
    description: 'Generate the first seven Fibonacci numbers.',
    example: '0 1 1 2 3 5 8',
    starter: `<?php
$a = 0;
$b = 1;

for ($i = 0; $i < 7; $i++) {
    echo $a . " ";
    $next = $a + $b;
    $a = $b;
    $b = $next;
}

echo "\\n";
?>`
  },
  {
    id: 306,
    title: 'PHP Prime Number Checker',
    difficulty: 'Medium',
    topic: 'PHP Number Logic',
    description: 'Check whether a number is prime.',
    example: 'Prime',
    starter: `<?php
$number = 17;
$isPrime = $number > 1;

for ($i = 2; $i * $i <= $number; $i++) {
    if ($number % $i == 0) {
        $isPrime = false;
        break;
    }
}

echo $isPrime ? "Prime\\n" : "Not Prime\\n";
?>`
  },
  {
    id: 307,
    title: 'PHP Reverse an Array',
    difficulty: 'Medium',
    topic: 'PHP Arrays',
    description: 'Display an integer array in reverse order.',
    example: '5 4 3 2 1',
    starter: `<?php
$numbers = [1, 2, 3, 4, 5];
$reversed = array_reverse($numbers);

echo implode(" ", $reversed) . "\\n";
?>`
  },
  {
    id: 308,
    title: 'PHP Largest Array Element',
    difficulty: 'Easy',
    topic: 'PHP Arrays',
    description: 'Find the largest element in an array.',
    example: 'Largest: 90',
    starter: `<?php
$numbers = [12, 45, 90, 34, 67];
$largest = max($numbers);

echo "Largest: " . $largest . "\\n";
?>`
  },
  {
    id: 309,
    title: 'PHP Linear Search',
    difficulty: 'Easy',
    topic: 'PHP Searching',
    description: 'Find a target element using linear search.',
    example: 'Found at index: 2',
    starter: `<?php
$numbers = [10, 20, 30, 40, 50];
$target = 30;
$found = array_search($target, $numbers);

if ($found !== false) {
    echo "Found at index: " . $found . "\\n";
} else {
    echo "Not found\\n";
}
?>`
  },
  {
    id: 310,
    title: 'PHP String Palindrome',
    difficulty: 'Medium',
    topic: 'PHP Strings',
    description: 'Check whether a string is a palindrome.',
    example: 'Palindrome',
    starter: `<?php
$value = "madam";
$reversed = strrev($value);

if ($value === $reversed) {
    echo "Palindrome\\n";
} else {
    echo "Not Palindrome\\n";
}
?>`
  },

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
    id: 119,
    title: 'ESP32 Digital Input Monitor',
    difficulty: 'Easy',
    topic: 'ESP32 GPIO',
    description: 'Read a simulated digital input from an ESP32 GPIO pin and display whether the input is HIGH or LOW.',
    example: 'GPIO Input: HIGH',
    starter: `void setup() {
  Serial.begin(115200);
}

void loop() {
  int inputState = HIGH;

  if (inputState == HIGH) {
    Serial.println("GPIO Input: HIGH");
  } else {
    Serial.println("GPIO Input: LOW");
  }

  delay(1000);
}`
  },
  {
    id: 120,
    title: 'ESP32 PWM LED Control',
    difficulty: 'Medium',
    topic: 'ESP32 PWM',
    description: 'Control LED brightness using PWM values from 0 to 255.',
    example: 'PWM Brightness: 128',
    starter: `void setup() {
  Serial.begin(115200);
  ledcAttach(2, 5000, 8);
}

void loop() {
  int brightness = 128;
  ledcWrite(2, brightness);

  Serial.print("PWM Brightness: ");
  Serial.println(brightness);

  delay(1000);
}`
  },
  {
    id: 121,
    title: 'ESP32 Touch Sensor',
    difficulty: 'Medium',
    topic: 'ESP32 Touch',
    description: 'Read a simulated capacitive touch sensor value and detect touch input.',
    example: 'Touch Detected',
    starter: `void setup() {
  Serial.begin(115200);
}

void loop() {
  int touchValue = 20;

  if (touchValue < 30) {
    Serial.println("Touch Detected");
  } else {
    Serial.println("No Touch");
  }

  delay(1000);
}`
  },
  {
    id: 122,
    title: 'ESP32 Ultrasonic Distance',
    difficulty: 'Medium',
    topic: 'ESP32 Sensors',
    description: 'Calculate distance using a simulated ultrasonic sensor echo duration.',
    example: 'Distance: 50 cm',
    starter: `void setup() {
  Serial.begin(115200);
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
    id: 123,
    title: 'ESP32 RGB LED Control',
    difficulty: 'Easy',
    topic: 'ESP32 GPIO',
    description: 'Simulate controlling red, green and blue LED channels.',
    example: 'Red: 255\nGreen: 0\nBlue: 0',
    starter: `void setup() {
  Serial.begin(115200);
}

void loop() {
  int red = 255;
  int green = 0;
  int blue = 0;

  Serial.print("Red: ");
  Serial.println(red);
  Serial.print("Green: ");
  Serial.println(green);
  Serial.print("Blue: ");
  Serial.println(blue);

  delay(1000);
}`
  },
  {
    id: 124,
    title: 'ESP32 Relay Control',
    difficulty: 'Easy',
    topic: 'ESP32 Automation',
    description: 'Control a simulated relay module to switch an electrical device ON and OFF.',
    example: 'Relay ON\nRelay OFF',
    starter: `void setup() {
  Serial.begin(115200);
}

void loop() {
  int relayState = HIGH;

  if (relayState == HIGH) {
    Serial.println("Relay ON");
  } else {
    Serial.println("Relay OFF");
  }

  delay(1000);
  relayState = LOW;

  if (relayState == LOW) {
    Serial.println("Relay OFF");
  }

  delay(1000);
}`
  },
  {
    id: 125,
    title: 'ESP32 Potentiometer Reading',
    difficulty: 'Easy',
    topic: 'ESP32 ADC',
    description: 'Read a simulated potentiometer ADC value and convert it into a percentage.',
    example: 'ADC Value: 2048\nPercentage: 50%',
    starter: `void setup() {
  Serial.begin(115200);
}

void loop() {
  int adcValue = 2048;
  int percentage = (adcValue * 100) / 4095;

  Serial.print("ADC Value: ");
  Serial.println(adcValue);

  Serial.print("Percentage: ");
  Serial.print(percentage);
  Serial.println("%");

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
  },
  {
    id: 111,
    title: 'Embedded C LED Control',
    difficulty: 'Easy',
    topic: 'Embedded C GPIO',
    description: 'Write an Embedded C program to simulate LED ON and OFF control using GPIO.',
    example: 'LED ON\nLED OFF',
    starter: `#include <stdio.h>

int main() {
    int led = 1;

    if (led == 1) {
        printf("LED ON\\n");
    } else {
        printf("LED OFF\\n");
    }

    return 0;
}`
  },
  {
    id: 112,
    title: 'Embedded C Digital Input',
    difficulty: 'Easy',
    topic: 'Embedded C GPIO',
    description: 'Read a simulated digital input and control an LED based on the input state.',
    example: 'Button Pressed\nLED ON',
    starter: `#include <stdio.h>

int main() {
    int buttonState = 1;

    if (buttonState == 1) {
        printf("Button Pressed\\n");
        printf("LED ON\\n");
    } else {
        printf("Button Released\\n");
        printf("LED OFF\\n");
    }

    return 0;
}`
  },
  {
    id: 113,
    title: 'Embedded C ADC Sensor',
    difficulty: 'Medium',
    topic: 'Embedded C ADC',
    description: 'Read a simulated ADC sensor value and display the result.',
    example: 'ADC Sensor Value: 512',
    starter: `#include <stdio.h>

int main() {
    int adcValue = 512;

    printf("ADC Sensor Value: %d\\n", adcValue);

    return 0;
}`
  },
  {
    id: 114,
    title: 'Embedded C PWM Control',
    difficulty: 'Medium',
    topic: 'Embedded C PWM',
    description: 'Simulate PWM signal generation and display LED brightness percentage.',
    example: 'PWM Duty Cycle: 50%\nLED Brightness: 50%',
    starter: `#include <stdio.h>

int main() {
    int dutyCycle = 50;

    printf("PWM Duty Cycle: %d%%\\n", dutyCycle);
    printf("LED Brightness: %d%%\\n", dutyCycle);

    return 0;
}`
  },
  {
    id: 115,
    title: 'Embedded C Bitwise Operations',
    difficulty: 'Medium',
    topic: 'Embedded C Registers',
    description: 'Use bitwise operations to set, clear and toggle a simulated hardware register bit.',
    example: 'Register after SET: 1\nRegister after CLEAR: 0',
    starter: `#include <stdio.h>

int main() {
    unsigned char reg = 0;

    reg |= (1 << 0);
    printf("Register after SET: %d\\n", reg);

    reg &= ~(1 << 0);
    printf("Register after CLEAR: %d\\n", reg);

    return 0;
}`
  },


  {
    id: 126,
    title: 'Embedded C Bit Manipulation',
    difficulty: 'Medium',
    topic: 'Embedded C Registers',
    description: 'Set, clear, toggle and check individual bits in an 8-bit hardware register.',
    example: 'After SET: 4\nAfter TOGGLE: 0',
    starter: `#include <stdio.h>

int main() {
    unsigned char reg = 0;

    reg |= (1 << 2);
    printf("After SET: %d\\n", reg);

    reg ^= (1 << 2);
    printf("After TOGGLE: %d\\n", reg);

    return 0;
}`
  },
  {
    id: 127,
    title: 'Embedded C Sensor Threshold',
    difficulty: 'Easy',
    topic: 'Embedded C Sensors',
    description: 'Read a simulated sensor value and activate an alert when it exceeds a threshold.',
    example: 'Sensor Value: 750\nWarning: Threshold Exceeded',
    starter: `#include <stdio.h>

int main() {
    int sensorValue = 750;
    int threshold = 500;

    printf("Sensor Value: %d\\n", sensorValue);

    if (sensorValue > threshold) {
        printf("Warning: Threshold Exceeded\\n");
    } else {
        printf("Sensor Value Normal\\n");
    }

    return 0;
}`
  },
  {
    id: 128,
    title: 'Embedded C LED Sequence',
    difficulty: 'Easy',
    topic: 'Embedded C GPIO',
    description: 'Simulate a sequence of three LEDs switching ON one after another.',
    example: 'LED 1 ON\nLED 2 ON\nLED 3 ON',
    starter: `#include <stdio.h>

int main() {
    int ledPins[] = {1, 2, 3};

    for (int i = 0; i < 3; i++) {
        printf("LED %d ON\\n", ledPins[i]);
    }

    return 0;
}`
  },
  {
    id: 129,
    title: 'Embedded C Counter',
    difficulty: 'Easy',
    topic: 'Embedded C Timers',
    description: 'Implement a simulated embedded counter that counts from 1 to 5.',
    example: 'Counter: 1\nCounter: 2\nCounter: 3\nCounter: 4\nCounter: 5',
    starter: `#include <stdio.h>

int main() {
    int counter = 0;

    while (counter < 5) {
        counter++;
        printf("Counter: %d\\n", counter);
    }

    return 0;
}`
  },
  {
    id: 130,
    title: 'Embedded C Temperature Conversion',
    difficulty: 'Easy',
    topic: 'Embedded C Sensors',
    description: 'Convert a simulated temperature reading from Celsius to Fahrenheit.',
    example: 'Celsius: 25.0\nFahrenheit: 77.0',
    starter: `#include <stdio.h>

int main() {
    float celsius = 25.0;
    float fahrenheit = (celsius * 9.0 / 5.0) + 32.0;

    printf("Celsius: %.1f\\n", celsius);
    printf("Fahrenheit: %.1f\\n", fahrenheit);

    return 0;
}`
  },

  {
    id: 116,
    title: 'Temperature Sensor Monitoring',
    difficulty: 'Medium',
    topic: 'Arduino Sensors',
    description: 'Read an analog temperature sensor and calculate the temperature in Celsius using a simulated sensor voltage.',
    example: 'Temperature: 25.00 C',
    starter: `void setup() {
  Serial.begin(9600);
}

void loop() {
  float sensorValue = 51.15;
  float voltage = sensorValue * (5.0 / 1023.0);
  float temperature = voltage * 100.0;

  Serial.print("Temperature: ");
  Serial.print(temperature);

  delay(1000);
}`
  },
  {
    id: 117,
    title: 'Automatic Street Light',
    difficulty: 'Easy',
    topic: 'Arduino Automation',
    description: 'Read an LDR sensor value and automatically switch an LED ON in darkness and OFF in daylight.',
    example: 'Darkness Detected\nStreet Light ON',
    starter: `void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int lightValue = 300;

  if (lightValue < 500) {
    digitalWrite(13, HIGH);
    Serial.println("Darkness Detected");
    Serial.println("Street Light ON");
  } else {
    digitalWrite(13, LOW);
    Serial.println("Daylight Detected");
    Serial.println("Street Light OFF");
  }

  delay(1000);
}`
  },
  {
    id: 118,
    title: 'Buzzer Alarm System',
    difficulty: 'Easy',
    topic: 'Arduino Actuators',
    description: 'Read a simulated button input and activate a buzzer when the button is pressed.',
    example: 'Button Pressed\nBuzzer ON',
    starter: `void setup() {
  pinMode(2, INPUT);
  pinMode(8, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int buttonState = 1;

  if (buttonState == HIGH) {
    digitalWrite(8, HIGH);
    Serial.println("Button Pressed");
    Serial.println("Buzzer ON");
  } else {
    digitalWrite(8, LOW);
    Serial.println("Buzzer OFF");
  }

  delay(500);
}`
  },

    {
    id: 131,
    title: 'ESP8266 LED Blink',
    difficulty: 'Easy',
    topic: 'ESP8266 GPIO',
    description: 'Blink an LED connected to an ESP8266 GPIO pin.',
    example: 'LED ON\nLED OFF',
    starter: `#define LED_PIN 2

void setup() {
    pinMode(LED_PIN, OUTPUT);
}

void loop() {
    digitalWrite(LED_PIN, HIGH);
    Serial.println("LED ON");
    delay(1000);

    digitalWrite(LED_PIN, LOW);
    Serial.println("LED OFF");
    delay(1000);
}`
  },
  {
    id: 132,
    title: 'ESP8266 Analog Sensor',
    difficulty: 'Easy',
    topic: 'ESP8266 Sensors',
    description: 'Read an analog sensor value using the ESP8266 ADC pin.',
    example: 'Analog Value: 512',
    starter: `void setup() {
    Serial.begin(9600);
}

void loop() {
    int sensorValue = analogRead(A0);
    Serial.print("Analog Value: ");
    Serial.println(sensorValue);
    delay(1000);
}`
  },
  {
    id: 133,
    title: 'ESP8266 Button Input',
    difficulty: 'Easy',
    topic: 'ESP8266 GPIO',
    description: 'Read a push button connected to an ESP8266 digital pin.',
    example: 'Button Pressed',
    starter: `#define BUTTON_PIN 4

void setup() {
    Serial.begin(9600);
    pinMode(BUTTON_PIN, INPUT_PULLUP);
}

void loop() {
    if (digitalRead(BUTTON_PIN) == LOW) {
        Serial.println("Button Pressed");
    }
    delay(200);
}`
  },
  {
    id: 134,
    title: 'ESP8266 PWM LED Brightness',
    difficulty: 'Medium',
    topic: 'ESP8266 PWM',
    description: 'Control LED brightness using analogWrite PWM output.',
    example: 'Brightness: 512',
    starter: `#define LED_PIN 5

void setup() {
    Serial.begin(9600);
    pinMode(LED_PIN, OUTPUT);
}

void loop() {
    int brightness = 512;
    analogWrite(LED_PIN, brightness);
    Serial.print("Brightness: ");
    Serial.println(brightness);
    delay(1000);
}`
  },
  {
    id: 135,
    title: 'ESP8266 Temperature Monitor',
    difficulty: 'Medium',
    topic: 'ESP8266 Sensors',
    description: 'Display a simulated temperature reading on the serial monitor.',
    example: 'Temperature: 28.5 C',
    starter: `void setup() {
    Serial.begin(9600);
}

void loop() {
    float temperature = 28.5;
    Serial.print("Temperature: ");
    Serial.print(temperature, 1);
    Serial.println(" C");
    delay(1000);
}`
  },

  {
    id: 136,
    title: 'ESP8266 Ultrasonic Distance',
    difficulty: 'Medium',
    topic: 'ESP8266 Sensors',
    description: 'Calculate distance using a simulated ultrasonic sensor reading.',
    example: 'Distance: 25.0 cm',
    starter: `void setup() {
    Serial.begin(9600);
}

void loop() {
    float duration = 1450.0;
    float distance = duration * 0.0343 / 2.0;

    Serial.print("Distance: ");
    Serial.print(distance, 1);
    Serial.println(" cm");

    delay(1000);
}`
  },
  {
    id: 137,
    title: 'ESP8266 Relay Control',
    difficulty: 'Easy',
    topic: 'ESP8266 GPIO',
    description: 'Control a relay module using an ESP8266 digital output pin.',
    example: 'Relay ON',
    starter: `#define RELAY_PIN 5

void setup() {
    Serial.begin(9600);
    pinMode(RELAY_PIN, OUTPUT);
}

void loop() {
    digitalWrite(RELAY_PIN, HIGH);
    Serial.println("Relay ON");
    delay(1000);

    digitalWrite(RELAY_PIN, LOW);
    Serial.println("Relay OFF");
    delay(1000);
}`
  },
  {
    id: 138,
    title: 'ESP8266 WiFi Status',
    difficulty: 'Medium',
    topic: 'ESP8266 WiFi',
    description: 'Connect to a WiFi network and display the connection status.',
    example: 'Connecting to WiFi...\nWiFi Connected',
    starter: `#include <ESP8266WiFi.h>

const char* ssid = "YOUR_WIFI_NAME";
const char* password = "YOUR_PASSWORD";

void setup() {
    Serial.begin(9600);
    WiFi.begin(ssid, password);

    Serial.println("Connecting to WiFi...");

    while (WiFi.status() != WL_CONNECTED) {
        delay(500);
    }

    Serial.println("WiFi Connected");
}

void loop() {
}`
  },
  {
    id: 139,
    title: 'ESP8266 LED Traffic Signal',
    difficulty: 'Easy',
    topic: 'ESP8266 Automation',
    description: 'Simulate a traffic signal using three ESP8266 GPIO pins.',
    example: 'RED ON\nYELLOW ON\nGREEN ON',
    starter: `void setup() {
    Serial.begin(9600);
    pinMode(5, OUTPUT);
    pinMode(4, OUTPUT);
    pinMode(0, OUTPUT);
}

void loop() {
    digitalWrite(5, HIGH);
    Serial.println("RED ON");
    delay(1000);
    digitalWrite(5, LOW);

    digitalWrite(4, HIGH);
    Serial.println("YELLOW ON");
    delay(1000);
    digitalWrite(4, LOW);

    digitalWrite(0, HIGH);
    Serial.println("GREEN ON");
    delay(1000);
    digitalWrite(0, LOW);
}`
  },
  {
    id: 140,
    title: 'ESP8266 Potentiometer Reading',
    difficulty: 'Easy',
    topic: 'ESP8266 Analog Input',
    description: 'Read a potentiometer value from the ESP8266 analog input.',
    example: 'Potentiometer: 650',
    starter: `void setup() {
    Serial.begin(9600);
}

void loop() {
    int value = analogRead(A0);

    Serial.print("Potentiometer: ");
    Serial.println(value);

    delay(1000);
}`
  },

  // MicroPython Challenges (141ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“150)
  {
    id: 141,
    title: 'MicroPython LED Blink',
    difficulty: 'Easy',
    topic: 'MicroPython GPIO',
    description: 'Blink an LED connected to GPIO 2 using MicroPython.',
    example: 'LED ON\nLED OFF',
    starter: `from machine import Pin
from time import sleep

led = Pin(2, Pin.OUT)

while True:
    led.value(1)
    print("LED ON")
    sleep(1)

    led.value(0)
    print("LED OFF")
    sleep(1)`
  },
  {
    id: 142,
    title: 'MicroPython Button Input',
    difficulty: 'Easy',
    topic: 'MicroPython GPIO',
    description: 'Read a push button input and display its state.',
    example: 'Button Pressed',
    starter: `from machine import Pin

button = Pin(14, Pin.IN, Pin.PULL_UP)

while True:
    if button.value() == 0:
        print("Button Pressed")
    else:
        print("Button Released")`
  },
  {
    id: 143,
    title: 'MicroPython Analog Sensor',
    difficulty: 'Easy',
    topic: 'MicroPython ADC',
    description: 'Read an analog sensor value using the ADC interface.',
    example: 'ADC Value: 2048',
    starter: `from machine import ADC, Pin

sensor = ADC(Pin(34))

while True:
    value = sensor.read_u16()
    print("ADC Value:", value)`
  },
  {
    id: 144,
    title: 'MicroPython PWM LED Brightness',
    difficulty: 'Medium',
    topic: 'MicroPython PWM',
    description: 'Control LED brightness using PWM duty cycle.',
    example: 'LED Brightness: 50%',
    starter: `from machine import Pin, PWM
from time import sleep

led = PWM(Pin(2))
led.freq(1000)

while True:
    led.duty_u16(32768)
    print("LED Brightness: 50%")
    sleep(1)

    led.duty_u16(0)
    print("LED OFF")
    sleep(1)`
  },
  {
    id: 145,
    title: 'MicroPython Temperature Monitor',
    difficulty: 'Easy',
    topic: 'MicroPython Sensors',
    description: 'Display a simulated temperature sensor reading in Celsius.',
    example: 'Temperature: 28.5 C',
    starter: `from time import sleep

while True:
    temperature = 28.5
    print("Temperature:", temperature, "C")
    sleep(1)`
  },
  {
    id: 146,
    title: 'MicroPython Ultrasonic Distance',
    difficulty: 'Medium',
    topic: 'MicroPython Sensors',
    description: 'Calculate distance from a simulated ultrasonic sensor echo duration.',
    example: 'Distance: 50 cm',
    starter: `from time import sleep

while True:
    duration = 2900
    distance = duration * 0.0343 / 2

    print("Distance:", int(distance), "cm")
    sleep(1)`
  },
  {
    id: 147,
    title: 'MicroPython Relay Control',
    difficulty: 'Easy',
    topic: 'MicroPython GPIO',
    description: 'Switch a relay ON and OFF using a GPIO output.',
    example: 'Relay ON\nRelay OFF',
    starter: `from machine import Pin
from time import sleep

relay = Pin(5, Pin.OUT)

while True:
    relay.value(1)
    print("Relay ON")
    sleep(1)

    relay.value(0)
    print("Relay OFF")
    sleep(1)`
  },
  {
    id: 148,
    title: 'MicroPython Buzzer Control',
    difficulty: 'Easy',
    topic: 'MicroPython Actuators',
    description: 'Control a buzzer using a GPIO output pin.',
    example: 'Buzzer ON\nBuzzer OFF',
    starter: `from machine import Pin
from time import sleep

buzzer = Pin(15, Pin.OUT)

while True:
    buzzer.value(1)
    print("Buzzer ON")
    sleep(1)

    buzzer.value(0)
    print("Buzzer OFF")
    sleep(1)`
  },
  {
    id: 149,
    title: 'MicroPython LED Sequence',
    difficulty: 'Medium',
    topic: 'MicroPython GPIO',
    description: 'Switch three LEDs ON one after another using GPIO pins.',
    example: 'LED 1 ON\nLED 2 ON\nLED 3 ON',
    starter: `from machine import Pin
from time import sleep

leds = [
    Pin(2, Pin.OUT),
    Pin(4, Pin.OUT),
    Pin(5, Pin.OUT)
]

while True:
    for index, led in enumerate(leds):
        led.value(1)
        print("LED", index + 1, "ON")
        sleep(1)
        led.value(0)`
  },
  {
    id: 150,
    title: 'MicroPython Servo Motor Control',
    difficulty: 'Medium',
    topic: 'MicroPython Actuators',
    description: 'Control a servo motor by generating PWM signals for different angles.',
    example: 'Servo Angle: 0\nServo Angle: 90\nServo Angle: 180',
    starter: `from machine import Pin, PWM
from time import sleep

servo = PWM(Pin(15))
servo.freq(50)

while True:
    for angle in [0, 90, 180]:
        duty = int(1638 + (angle / 180) * 6553)
        servo.duty_u16(duty)
        print("Servo Angle:", angle)
        sleep(1)`
  },

  // Raspberry Pi Challenges (151ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“160)
  {
    id: 151,
    title: 'Raspberry Pi LED Blink',
    difficulty: 'Easy',
    topic: 'Raspberry Pi GPIO',
    description: 'Blink an LED connected to GPIO 17 using Python GPIO control.',
    example: 'LED ON\nLED OFF',
    starter: `from gpiozero import LED
from time import sleep

led = LED(17)

while True:
    led.on()
    print("LED ON")
    sleep(1)

    led.off()
    print("LED OFF")
    sleep(1)`
  },
  {
    id: 152,
    title: 'Raspberry Pi Button Input',
    difficulty: 'Easy',
    topic: 'Raspberry Pi GPIO',
    description: 'Read a push button connected to GPIO 2.',
    example: 'Button Pressed',
    starter: `from gpiozero import Button
from time import sleep

button = Button(2)

while True:
    if button.is_pressed:
        print("Button Pressed")
    else:
        print("Button Released")
    sleep(0.5)`
  },
  {
    id: 153,
    title: 'Raspberry Pi Buzzer Control',
    difficulty: 'Easy',
    topic: 'Raspberry Pi Actuators',
    description: 'Switch a buzzer ON and OFF using a GPIO pin.',
    example: 'Buzzer ON\nBuzzer OFF',
    starter: `from gpiozero import Buzzer
from time import sleep

buzzer = Buzzer(18)

while True:
    buzzer.on()
    print("Buzzer ON")
    sleep(1)

    buzzer.off()
    print("Buzzer OFF")
    sleep(1)`
  },
  {
    id: 154,
    title: 'Raspberry Pi Traffic Light',
    difficulty: 'Easy',
    topic: 'Raspberry Pi GPIO',
    description: 'Control red, yellow and green LEDs in a traffic signal sequence.',
    example: 'RED ON\nYELLOW ON\nGREEN ON',
    starter: `from gpiozero import LED
from time import sleep

red = LED(17)
yellow = LED(27)
green = LED(22)

while True:
    red.on()
    print("RED ON")
    sleep(2)
    red.off()

    yellow.on()
    print("YELLOW ON")
    sleep(1)
    yellow.off()

    green.on()
    print("GREEN ON")
    sleep(2)
    green.off()`
  },
  {
    id: 155,
    title: 'Raspberry Pi PWM LED Brightness',
    difficulty: 'Medium',
    topic: 'Raspberry Pi PWM',
    description: 'Adjust LED brightness using software PWM.',
    example: 'Brightness: 50%',
    starter: `from gpiozero import PWMLED
from time import sleep

led = PWMLED(18)

while True:
    led.value = 0.5
    print("Brightness: 50%")
    sleep(2)

    led.value = 0
    print("LED OFF")
    sleep(2)`
  },
  {
    id: 156,
    title: 'Raspberry Pi Temperature Monitor',
    difficulty: 'Easy',
    topic: 'Raspberry Pi Sensors',
    description: 'Display a simulated temperature sensor reading.',
    example: 'Temperature: 28.5 C',
    starter: `from time import sleep

while True:
    temperature = 28.5
    print("Temperature:", temperature, "C")
    sleep(1)`
  },
  {
    id: 157,
    title: 'Raspberry Pi Ultrasonic Distance',
    difficulty: 'Medium',
    topic: 'Raspberry Pi Sensors',
    description: 'Measure distance using a simulated ultrasonic sensor echo duration.',
    example: 'Distance: 50 cm',
    starter: `from time import sleep

while True:
    duration = 2900
    distance = duration * 0.0343 / 2

    print("Distance:", int(distance), "cm")
    sleep(1)`
  },
  {
    id: 158,
    title: 'Raspberry Pi Motion Detection',
    difficulty: 'Medium',
    topic: 'Raspberry Pi Sensors',
    description: 'Read a simulated PIR motion sensor and display the detection status.',
    example: 'Motion Detected',
    starter: `from time import sleep

while True:
    motion_detected = True

    if motion_detected:
        print("Motion Detected")
    else:
        print("No Motion")

    sleep(1)`
  },
  {
    id: 159,
    title: 'Raspberry Pi Relay Control',
    difficulty: 'Easy',
    topic: 'Raspberry Pi GPIO',
    description: 'Control a relay module using a Raspberry Pi GPIO output.',
    example: 'Relay ON\nRelay OFF',
    starter: `from gpiozero import OutputDevice
from time import sleep

relay = OutputDevice(23)

while True:
    relay.on()
    print("Relay ON")
    sleep(1)

    relay.off()
    print("Relay OFF")
    sleep(1)`
  },
  {
    id: 160,
    title: 'Raspberry Pi Servo Motor Control',
    difficulty: 'Medium',
    topic: 'Raspberry Pi Actuators',
    description: 'Move a servo motor to minimum, middle and maximum positions.',
    example: 'Servo: 0 degrees\nServo: 90 degrees\nServo: 180 degrees',
    starter: `from gpiozero import AngularServo
from time import sleep

servo = AngularServo(18, min_angle=0, max_angle=180)

while True:
    for angle in [0, 90, 180]:
        servo.angle = angle
        print("Servo:", angle, "degrees")
        sleep(1)`
  },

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
    },

        {
      id: 219,
      title: '8-bit Comparator',
      difficulty: 'Medium',
      topic: 'Verilog',
      description: 'Design an 8-bit magnitude comparator to check whether A is greater than, less than or equal to B.',
      example: 'A=10, B=5 -> A Greater\nA=5, B=5 -> A Equal',
      starter: `module comparator8(
    input [7:0] A, B,
    output Greater, Less, Equal
);
assign Greater = (A > B);
assign Less = (A < B);
assign Equal = (A == B);
endmodule`
    },
    {
      id: 220,
      title: 'Sequence Detector',
      difficulty: 'Hard',
      topic: 'Verilog FSM',
      description: 'Design a sequential circuit that detects the binary sequence 1011.',
      example: 'Input sequence: 1011\nDetection: 1',
      starter: `module sequence_detector(
    input clk, reset, data_in,
    output reg detected
);
reg [3:0] shift_reg;

always @(posedge clk or posedge reset) begin
    if (reset) begin
        shift_reg <= 0;
        detected <= 0;
    end else begin
        shift_reg <= {shift_reg[2:0], data_in};
        detected <= ({shift_reg[2:0], data_in} == 4'b1011);
    end
end
endmodule`
    },

        {
      id: 221,
      title: 'SystemVerilog Data Types',
      difficulty: 'Easy',
      topic: 'SystemVerilog',
      description: 'Declare and display common SystemVerilog data types.',
      example: 'Count: 10\nFlag: 1',
      starter: `module data_types;
  bit flag = 1;
  int count = 10;

  initial begin
    $display("Count: %0d", count);
    $display("Flag: %0b", flag);
  end
endmodule`
    },
    {
      id: 222,
      title: 'SystemVerilog Array',
      difficulty: 'Easy',
      topic: 'SystemVerilog Arrays',
      description: 'Declare an unpacked array and display its elements.',
      example: 'Values: 10 20 30 40',
      starter: `module array_example;
  int values[4] = '{10, 20, 30, 40};

  initial begin
    $write("Values: ");
    foreach (values[i])
      $write("%0d ", values[i]);
    $display("");
  end
endmodule`
    },
    {
      id: 223,
      title: 'SystemVerilog Loop',
      difficulty: 'Easy',
      topic: 'SystemVerilog Control Flow',
      description: 'Use a for loop to display numbers from 1 to 5.',
      example: '1 2 3 4 5',
      starter: `module loop_example;
  initial begin
    for (int i = 1; i <= 5; i++)
      $write("%0d ", i);
    $display("");
  end
endmodule`
    },
    {
      id: 224,
      title: 'SystemVerilog Function',
      difficulty: 'Medium',
      topic: 'SystemVerilog Functions',
      description: 'Create a function that returns the sum of two integers.',
      example: 'Sum: 30',
      starter: `module function_example;
  function automatic int add(input int a, b);
    return a + b;
  endfunction

  initial begin
    $display("Sum: %0d", add(10, 20));
  end
endmodule`
    },
    {
      id: 225,
      title: 'SystemVerilog Task',
      difficulty: 'Medium',
      topic: 'SystemVerilog Tasks',
      description: 'Create a task that displays a message with a given number.',
      example: 'Value: 25',
      starter: `module task_example;
  task automatic display_value(input int value);
    $display("Value: %0d", value);
  endtask

  initial begin
    display_value(25);
  end
endmodule`
    },

    {
      id: 226,
      title: 'SystemVerilog Struct',
      difficulty: 'Medium',
      topic: 'SystemVerilog Data Structures',
      description: 'Define a packed structure containing address and data fields.',
      example: 'Address: 10\nData: 255',
      starter: `module struct_example;
  typedef struct packed {
    logic [7:0] address;
    logic [7:0] data;
  } packet_t;

  packet_t packet;

  initial begin
    packet.address = 8'd10;
    packet.data = 8'd255;
    $display("Address: %0d", packet.address);
    $display("Data: %0d", packet.data);
  end
endmodule`
    },
    {
      id: 227,
      title: 'SystemVerilog Enum',
      difficulty: 'Easy',
      topic: 'SystemVerilog Data Types',
      description: 'Create an enumeration for traffic light states.',
      example: 'Traffic Light: GREEN',
      starter: `module enum_example;
  typedef enum {RED, YELLOW, GREEN} light_t;
  light_t light;

  initial begin
    light = GREEN;
    $display("Traffic Light: %s", light.name());
  end
endmodule`
    },
    {
      id: 228,
      title: 'SystemVerilog Queue',
      difficulty: 'Medium',
      topic: 'SystemVerilog Collections',
      description: 'Create a queue, insert values and display its size.',
      example: 'Queue Size: 3\nFront: 10',
      starter: `module queue_example;
  int values[$];

  initial begin
    values.push_back(10);
    values.push_back(20);
    values.push_back(30);

    $display("Queue Size: %0d", values.size());
    $display("Front: %0d", values[0]);
  end
endmodule`
    },
    {
      id: 229,
      title: 'SystemVerilog Class',
      difficulty: 'Medium',
      topic: 'SystemVerilog OOP',
      description: 'Create a class with a data member and a method to display it.',
      example: 'Student ID: 101',
      starter: `class Student;
  int id;

  function new(int student_id);
    id = student_id;
  endfunction

  function void display();
    $display("Student ID: %0d", id);
  endfunction
endclass

module class_example;
  initial begin
    Student s = new(101);
    s.display();
  end
endmodule`
    },
    {
      id: 230,
      title: 'SystemVerilog Interface',
      difficulty: 'Hard',
      topic: 'SystemVerilog Interfaces',
      description: 'Define an interface to group a clock, reset and data signal.',
      example: 'Data: 1010',
      starter: `interface simple_bus;
  logic clk;
  logic reset;
  logic [3:0] data;
endinterface

module interface_example;
  simple_bus bus();

  initial begin
    bus.data = 4'b1010;
    $display("Data: %b", bus.data);
  end
endmodule`
    },

    {
      id: 231,
      title: 'VHDL AND Gate',
      difficulty: 'Easy',
      topic: 'VHDL Logic Gates',
      description: 'Design a 2-input AND gate using VHDL.',
      example: 'A=1, B=1 -> Y=1',
      starter: `library IEEE;
use IEEE.STD_LOGIC_1164.ALL;

entity and_gate is
    Port ( A, B : in STD_LOGIC;
           Y : out STD_LOGIC);
end and_gate;

architecture Behavioral of and_gate is
begin
    Y <= A AND B;
end Behavioral;`
    },
    {
      id: 232,
      title: 'VHDL OR Gate',
      difficulty: 'Easy',
      topic: 'VHDL Logic Gates',
      description: 'Design a 2-input OR gate using VHDL.',
      example: 'A=0, B=1 -> Y=1',
      starter: `library IEEE;
use IEEE.STD_LOGIC_1164.ALL;

entity or_gate is
    Port ( A, B : in STD_LOGIC;
           Y : out STD_LOGIC);
end or_gate;

architecture Behavioral of or_gate is
begin
    Y <= A OR B;
end Behavioral;`
    },
    {
      id: 233,
      title: 'VHDL NOT Gate',
      difficulty: 'Easy',
      topic: 'VHDL Logic Gates',
      description: 'Design a NOT gate using VHDL.',
      example: 'A=0 -> Y=1',
      starter: `library IEEE;
use IEEE.STD_LOGIC_1164.ALL;

entity not_gate is
    Port ( A : in STD_LOGIC;
           Y : out STD_LOGIC);
end not_gate;

architecture Behavioral of not_gate is
begin
    Y <= NOT A;
end Behavioral;`
    },
    {
      id: 234,
      title: 'VHDL XOR Gate',
      difficulty: 'Easy',
      topic: 'VHDL Logic Gates',
      description: 'Design a 2-input XOR gate using VHDL.',
      example: 'A=1, B=0 -> Y=1',
      starter: `library IEEE;
use IEEE.STD_LOGIC_1164.ALL;

entity xor_gate is
    Port ( A, B : in STD_LOGIC;
           Y : out STD_LOGIC);
end xor_gate;

architecture Behavioral of xor_gate is
begin
    Y <= A XOR B;
end Behavioral;`
    },
    {
      id: 235,
      title: 'VHDL Half Adder',
      difficulty: 'Easy',
      topic: 'VHDL Arithmetic Circuits',
      description: 'Design a half adder with Sum and Carry outputs.',
      example: 'A=1, B=1 -> Sum=0, Carry=1',
      starter: `library IEEE;
use IEEE.STD_LOGIC_1164.ALL;

entity half_adder is
    Port ( A, B : in STD_LOGIC;
           Sum, Carry : out STD_LOGIC);
end half_adder;

architecture Behavioral of half_adder is
begin
    Sum <= A XOR B;
    Carry <= A AND B;
end Behavioral;`
    },

    {
      id: 236,
      title: 'VHDL Full Adder',
      difficulty: 'Medium',
      topic: 'VHDL Arithmetic Circuits',
      description: 'Design a full adder with carry input and carry output.',
      example: 'A=1, B=1, Cin=1 -> Sum=1, Cout=1',
      starter: `library IEEE;
use IEEE.STD_LOGIC_1164.ALL;

entity full_adder is
    Port ( A, B, Cin : in STD_LOGIC;
           Sum, Cout : out STD_LOGIC);
end full_adder;

architecture Behavioral of full_adder is
begin
    Sum <= A XOR B XOR Cin;
    Cout <= (A AND B) OR (B AND Cin) OR (A AND Cin);
end Behavioral;`
    },
    {
      id: 237,
      title: 'VHDL 2:1 Multiplexer',
      difficulty: 'Medium',
      topic: 'VHDL Combinational Circuits',
      description: 'Design a 2:1 multiplexer using a select signal.',
      example: 'S=0 -> Y=A; S=1 -> Y=B',
      starter: `library IEEE;
use IEEE.STD_LOGIC_1164.ALL;

entity mux2 is
    Port ( A, B, S : in STD_LOGIC;
           Y : out STD_LOGIC);
end mux2;

architecture Behavioral of mux2 is
begin
    Y <= A WHEN S = '0' ELSE B;
end Behavioral;`
    },
    {
      id: 238,
      title: 'VHDL 4-bit Adder',
      difficulty: 'Medium',
      topic: 'VHDL Arithmetic Circuits',
      description: 'Design a 4-bit adder using numeric_std.',
      example: 'A=0011, B=0001 -> Sum=0100',
      starter: `library IEEE;
use IEEE.STD_LOGIC_1164.ALL;
use IEEE.NUMERIC_STD.ALL;

entity adder4 is
    Port ( A, B : in STD_LOGIC_VECTOR(3 downto 0);
           Sum : out STD_LOGIC_VECTOR(4 downto 0));
end adder4;

architecture Behavioral of adder4 is
begin
    Sum <= STD_LOGIC_VECTOR(
        ('0' & UNSIGNED(A)) + ('0' & UNSIGNED(B))
    );
end Behavioral;`
    },
    {
      id: 239,
      title: 'VHDL D Flip-Flop',
      difficulty: 'Medium',
      topic: 'VHDL Sequential Circuits',
      description: 'Design a positive-edge-triggered D flip-flop with asynchronous reset.',
      example: 'D=1 -> Q=1 at rising clock edge',
      starter: `library IEEE;
use IEEE.STD_LOGIC_1164.ALL;

entity d_flip_flop is
    Port ( clk, reset, D : in STD_LOGIC;
           Q : out STD_LOGIC);
end d_flip_flop;

architecture Behavioral of d_flip_flop is
begin
    process(clk, reset)
    begin
        if reset = '1' then
            Q <= '0';
        elsif rising_edge(clk) then
            Q <= D;
        end if;
    end process;
end Behavioral;`
    },
    {
      id: 240,
      title: 'VHDL 4-bit Counter',
      difficulty: 'Hard',
      topic: 'VHDL Sequential Circuits',
      description: 'Design a 4-bit synchronous up counter with reset.',
      example: 'Count: 0, 1, 2, 3...',
      starter: `library IEEE;
use IEEE.STD_LOGIC_1164.ALL;
use IEEE.NUMERIC_STD.ALL;

entity counter4 is
    Port ( clk, reset : in STD_LOGIC;
           count : out STD_LOGIC_VECTOR(3 downto 0));
end counter4;

architecture Behavioral of counter4 is
    signal temp : UNSIGNED(3 downto 0) := (others => '0');
begin
    process(clk)
    begin
        if rising_edge(clk) then
            if reset = '1' then
                temp <= (others => '0');
            else
                temp <= temp + 1;
            end if;
        end if;
    end process;

    count <= STD_LOGIC_VECTOR(temp);
end Behavioral;`
    },

    {
      id: 241,
      title: 'RTL 2:1 Multiplexer',
      difficulty: 'Easy',
      topic: 'RTL Design',
      description: 'Implement a 2:1 multiplexer using synthesizable RTL Verilog.',
      example: 'S=0 -> Y=A; S=1 -> Y=B',
      starter: `module mux2_rtl(
    input wire A, B, S,
    output wire Y
);
assign Y = S ? B : A;
endmodule`
    },
    {
      id: 242,
      title: 'RTL Priority Encoder',
      difficulty: 'Medium',
      topic: 'RTL Combinational Logic',
      description: 'Design a 4-to-2 priority encoder with input 3 as the highest priority.',
      example: 'D=1000 -> Y=11, Valid=1',
      starter: `module priority_encoder(
    input wire [3:0] D,
    output reg [1:0] Y,
    output reg Valid
);
always @(*) begin
    Valid = 1'b1;
    casex (D)
        4'b1xxx: Y = 2'b11;
        4'b01xx: Y = 2'b10;
        4'b001x: Y = 2'b01;
        4'b0001: Y = 2'b00;
        default: begin
            Y = 2'b00;
            Valid = 1'b0;
        end
    endcase
end
endmodule`
    },
    {
      id: 243,
      title: 'RTL Binary Up Counter',
      difficulty: 'Medium',
      topic: 'RTL Sequential Logic',
      description: 'Design a parameterized-width synchronous binary up counter with reset.',
      example: 'Count: 0, 1, 2, 3...',
      starter: `module up_counter #(
    parameter WIDTH = 4
)(
    input wire clk, reset,
    output reg [WIDTH-1:0] count
);
always @(posedge clk) begin
    if (reset)
        count <= 0;
    else
        count <= count + 1'b1;
end
endmodule`
    },
    {
      id: 244,
      title: 'RTL Shift Register',
      difficulty: 'Medium',
      topic: 'RTL Sequential Logic',
      description: 'Design an 8-bit serial-in serial-out shift register.',
      example: 'Serial input shifts into the register.',
      starter: `module shift_register8(
    input wire clk, reset, serial_in,
    output reg [7:0] data
);
always @(posedge clk) begin
    if (reset)
        data <= 8'b0;
    else
        data <= {data[6:0], serial_in};
end
endmodule`
    },
    {
      id: 245,
      title: 'RTL Finite State Machine',
      difficulty: 'Hard',
      topic: 'RTL FSM',
      description: 'Implement a simple two-state FSM that toggles its output on each input pulse.',
      example: 'Pulse: 1 -> State toggles',
      starter: `module toggle_fsm(
    input wire clk, reset, pulse,
    output reg state
);
always @(posedge clk) begin
    if (reset)
        state <= 1'b0;
    else if (pulse)
        state <= ~state;
end
endmodule`
    },

    {
      id: 246,
      title: 'RTL Up Down Counter',
      difficulty: 'Medium',
      topic: 'RTL Sequential Logic',
      description: 'Design a 4-bit counter that counts up or down based on a direction input.',
      example: 'UP: 0, 1, 2, 3\nDOWN: 3, 2, 1, 0',
      starter: `module up_down_counter(
    input wire clk, reset, up,
    output reg [3:0] count
);
always @(posedge clk) begin
    if (reset)
        count <= 4'd0;
    else if (up)
        count <= count + 1'b1;
    else
        count <= count - 1'b1;
end
endmodule`
    },
    {
      id: 247,
      title: 'RTL Register with Enable',
      difficulty: 'Easy',
      topic: 'RTL Sequential Logic',
      description: 'Design an 8-bit register that updates only when enable is high.',
      example: 'Enable=1 -> Register captures input',
      starter: `module register_enable(
    input wire clk, reset, enable,
    input wire [7:0] data_in,
    output reg [7:0] data_out
);
always @(posedge clk) begin
    if (reset)
        data_out <= 8'b0;
    else if (enable)
        data_out <= data_in;
end
endmodule`
    },
    {
      id: 248,
      title: 'RTL Barrel Shifter',
      difficulty: 'Medium',
      topic: 'RTL Combinational Logic',
      description: 'Design an 8-bit logical left shifter controlled by a 3-bit shift amount.',
      example: 'Data=00000011, Shift=2 -> Result=00001100',
      starter: `module barrel_shifter(
    input wire [7:0] data_in,
    input wire [2:0] shift,
    output wire [7:0] data_out
);
assign data_out = data_in << shift;
endmodule`
    },
    {
      id: 249,
      title: 'RTL Clock Divider',
      difficulty: 'Hard',
      topic: 'RTL Sequential Logic',
      description: 'Create a simple clock divider that toggles an output after a counter reaches a parameterized limit.',
      example: 'Output toggles after terminal count.',
      starter: `module clock_divider #(
    parameter LIMIT = 4
)(
    input wire clk, reset,
    output reg clk_out
);
reg [31:0] count;

always @(posedge clk) begin
    if (reset) begin
        count <= 0;
        clk_out <= 0;
    end else if (count == LIMIT - 1) begin
        count <= 0;
        clk_out <= ~clk_out;
    end else begin
        count <= count + 1;
    end
end
endmodule`
    },
    {
      id: 250,
      title: 'RTL ALU',
      difficulty: 'Hard',
      topic: 'RTL Combinational Logic',
      description: 'Design an 8-bit ALU supporting addition, subtraction, AND and OR operations.',
      example: 'Sel=00: ADD | Sel=01: SUB\nSel=10: AND | Sel=11: OR',
      starter: `module alu8(
    input wire [7:0] A, B,
    input wire [1:0] Sel,
    output reg [7:0] Y
);
always @(*) begin
    case (Sel)
        2'b00: Y = A + B;
        2'b01: Y = A - B;
        2'b10: Y = A & B;
        2'b11: Y = A | B;
        default: Y = 8'b0;
    endcase
end
endmodule`
    },

    {
      id: 251,
      title: 'Verilog Testbench AND Gate',
      difficulty: 'Easy',
      topic: 'Testbench',
      description: 'Create a testbench to verify all input combinations of a 2-input AND gate.',
      example: '4 test cases executed',
      starter: `module and_gate(input A, B, output Y);
assign Y = A & B;
endmodule

module tb_and_gate;
reg A, B;
wire Y;

and_gate dut(A, B, Y);

initial begin
    A=0; B=0; #10;
    $display("A=%b B=%b Y=%b", A, B, Y);
    A=0; B=1; #10;
    $display("A=%b B=%b Y=%b", A, B, Y);
    A=1; B=0; #10;
    $display("A=%b B=%b Y=%b", A, B, Y);
    A=1; B=1; #10;
    $display("A=%b B=%b Y=%b", A, B, Y);
    $finish;
end
endmodule`
    },
    {
      id: 252,
      title: 'Verilog Testbench OR Gate',
      difficulty: 'Easy',
      topic: 'Testbench',
      description: 'Verify an OR gate using all possible input combinations.',
      example: '4 test cases executed',
      starter: `module or_gate(input A, B, output Y);
assign Y = A | B;
endmodule

module tb_or_gate;
reg A, B;
wire Y;

or_gate dut(A, B, Y);

initial begin
    for (integer i = 0; i < 4; i = i + 1) begin
        {A, B} = i;
        #10;
        $display("A=%b B=%b Y=%b", A, B, Y);
    end
    $finish;
end
endmodule`
    },
    {
      id: 253,
      title: 'Verilog Testbench Half Adder',
      difficulty: 'Easy',
      topic: 'Testbench',
      description: 'Test the Sum and Carry outputs of a half adder.',
      example: 'A=1 B=1 -> Sum=0 Carry=1',
      starter: `module half_adder(input A, B, output Sum, Carry);
assign Sum = A ^ B;
assign Carry = A & B;
endmodule

module tb_half_adder;
reg A, B;
wire Sum, Carry;

half_adder dut(A, B, Sum, Carry);

initial begin
    {A, B} = 2'b00; #10;
    $display("Sum=%b Carry=%b", Sum, Carry);
    {A, B} = 2'b01; #10;
    $display("Sum=%b Carry=%b", Sum, Carry);
    {A, B} = 2'b10; #10;
    $display("Sum=%b Carry=%b", Sum, Carry);
    {A, B} = 2'b11; #10;
    $display("Sum=%b Carry=%b", Sum, Carry);
    $finish;
end
endmodule`
    },
    {
      id: 254,
      title: 'Verilog Testbench Full Adder',
      difficulty: 'Medium',
      topic: 'Testbench',
      description: 'Verify all eight combinations of a full adder.',
      example: '8 test cases executed',
      starter: `module full_adder(input A, B, Cin, output Sum, Cout);
assign Sum = A ^ B ^ Cin;
assign Cout = (A & B) | (B & Cin) | (A & Cin);
endmodule

module tb_full_adder;
reg A, B, Cin;
wire Sum, Cout;

full_adder dut(A, B, Cin, Sum, Cout);

initial begin
    for (integer i = 0; i < 8; i = i + 1) begin
        {A, B, Cin} = i;
        #10;
        $display("A=%b B=%b Cin=%b Sum=%b Cout=%b",
                 A, B, Cin, Sum, Cout);
    end
    $finish;
end
endmodule`
    },
    {
      id: 255,
      title: 'Verilog Testbench Multiplexer',
      difficulty: 'Medium',
      topic: 'Testbench',
      description: 'Verify a 2:1 multiplexer with both select-line values.',
      example: 'S=0 -> Y=A\nS=1 -> Y=B',
      starter: `module mux2(input A, B, S, output Y);
assign Y = S ? B : A;
endmodule

module tb_mux2;
reg A, B, S;
wire Y;

mux2 dut(A, B, S, Y);

initial begin
    A=0; B=1; S=0; #10;
    $display("S=%b Y=%b", S, Y);
    S=1; #10;
    $display("S=%b Y=%b", S, Y);
    $finish;
end
endmodule`
    },

    {
      id: 256,
      title: 'Verilog Testbench Counter',
      difficulty: 'Medium',
      topic: 'Testbench',
      description: 'Verify a 4-bit up counter through reset and multiple clock cycles.',
      example: 'Count: 0, 1, 2, 3, 4',
      starter: `module counter4(input clk, reset, output reg [3:0] count);
always @(posedge clk or posedge reset) begin
    if (reset) count <= 0;
    else count <= count + 1;
end
endmodule

module tb_counter4;
reg clk, reset;
wire [3:0] count;

counter4 dut(clk, reset, count);

always #5 clk = ~clk;

initial begin
    clk = 0;
    reset = 1;
    #10 reset = 0;
    repeat (5) begin
        @(posedge clk);
        #1 $display("Count: %0d", count);
    end
    $finish;
end
endmodule`
    },
    {
      id: 257,
      title: 'Verilog Testbench D Flip-Flop',
      difficulty: 'Medium',
      topic: 'Testbench',
      description: 'Test a D flip-flop by applying different data values at clock edges.',
      example: 'D=1 -> Q=1\nD=0 -> Q=0',
      starter: `module dff(input clk, D, output reg Q);
always @(posedge clk)
    Q <= D;
endmodule

module tb_dff;
reg clk, D;
wire Q;

dff dut(clk, D, Q);
always #5 clk = ~clk;

initial begin
    clk = 0;
    D = 0;
    @(negedge clk);
    D = 1;
    @(posedge clk); #1;
    $display("D=%b Q=%b", D, Q);
    @(negedge clk);
    D = 0;
    @(posedge clk); #1;
    $display("D=%b Q=%b", D, Q);
    $finish;
end
endmodule`
    },
    {
      id: 258,
      title: 'Verilog Testbench ALU',
      difficulty: 'Hard',
      topic: 'Testbench',
      description: 'Verify addition, subtraction, AND and OR operations of an ALU.',
      example: 'Four ALU operations tested',
      starter: `module alu(
    input [3:0] A, B,
    input [1:0] Sel,
    output reg [4:0] Y
);
always @(*) begin
    case (Sel)
        0: Y = A + B;
        1: Y = A - B;
        2: Y = {1'b0, A & B};
        3: Y = {1'b0, A | B};
    endcase
end
endmodule

module tb_alu;
reg [3:0] A, B;
reg [1:0] Sel;
wire [4:0] Y;

alu dut(A, B, Sel, Y);

initial begin
    A = 5; B = 3;
    for (integer i = 0; i < 4; i = i + 1) begin
        Sel = i;
        #10;
        $display("Sel=%0d Result=%0d", Sel, Y);
    end
    $finish;
end
endmodule`
    },
    {
      id: 259,
      title: 'Verilog Testbench Comparator',
      difficulty: 'Medium',
      topic: 'Testbench',
      description: 'Verify greater-than, less-than and equality outputs of an 8-bit comparator.',
      example: 'A=10 B=5 -> Greater=1',
      starter: `module comparator(
    input [7:0] A, B,
    output Greater, Less, Equal
);
assign Greater = A > B;
assign Less = A < B;
assign Equal = A == B;
endmodule

module tb_comparator;
reg [7:0] A, B;
wire Greater, Less, Equal;

comparator dut(A, B, Greater, Less, Equal);

initial begin
    A=10; B=5; #10;
    $display("Greater=%b Less=%b Equal=%b", Greater, Less, Equal);
    A=3; B=8; #10;
    $display("Greater=%b Less=%b Equal=%b", Greater, Less, Equal);
    A=7; B=7; #10;
    $display("Greater=%b Less=%b Equal=%b", Greater, Less, Equal);
    $finish;
end
endmodule`
    },
    {
      id: 260,
      title: 'Verilog Testbench Shift Register',
      difficulty: 'Hard',
      topic: 'Testbench',
      description: 'Verify serial input shifting through a 4-bit shift register.',
      example: 'Serial input: 1, 0, 1, 1',
      starter: `module shift_register(
    input clk, reset, serial_in,
    output reg [3:0] Q
);
always @(posedge clk or posedge reset) begin
    if (reset)
        Q <= 4'b0000;
    else
        Q <= {Q[2:0], serial_in};
end
endmodule

module tb_shift_register;
reg clk, reset, serial_in;
wire [3:0] Q;

shift_register dut(clk, reset, serial_in, Q);
always #5 clk = ~clk;

initial begin
    clk = 0;
    reset = 1;
    serial_in = 0;
    #10 reset = 0;

    serial_in = 1; @(posedge clk); #1;
    $display("Q=%b", Q);
    serial_in = 0; @(posedge clk); #1;
    $display("Q=%b", Q);
    serial_in = 1; @(posedge clk); #1;
    $display("Q=%b", Q);
    serial_in = 1; @(posedge clk); #1;
    $display("Q=%b", Q);

    $finish;
end
endmodule`
    },

  ],

  web: [
   
    {
  id: 311,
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
},

{
  id: 312,
  title: 'HTML Lists',
  difficulty: 'Easy',
  topic: 'HTML',
  description: 'Create ordered and unordered lists containing three items each.',
  example: 'Display a numbered list of fruits and a bullet list of colors.',
  starter: `<!DOCTYPE html>
<html>
<body>
  <h2>Fruits</h2>
  <ol>
    <li>Apple</li>
    <li>Banana</li>
    <li>Mango</li>
  </ol>

  <h2>Colors</h2>
  <ul>
    <li>Red</li>
    <li>Blue</li>
    <li>Green</li>
  </ul>
</body>
</html>`
},
{
  id: 313,
  title: 'HTML Links',
  difficulty: 'Easy',
  topic: 'HTML',
  description: 'Create a webpage with links to two websites.',
  example: 'Add links to Google and YouTube.',
  starter: `<!DOCTYPE html>
<html>
<body>
  <h1>Useful Websites</h1>
  <a href="https://www.google.com">Google</a>
  <br>
  <a href="https://www.youtube.com">YouTube</a>
</body>
</html>`
},
{
  id: 314,
  title: 'HTML Images',
  difficulty: 'Easy',
  topic: 'HTML',
  description: 'Display an image with alternative text and a caption.',
  example: 'Add an image using the img element and an alt attribute.',
  starter: `<!DOCTYPE html>
<html>
<body>
  <h1>My Favorite Image</h1>
  <figure>
    <img src="https://placehold.co/300x180"
         alt="Sample landscape">
    <figcaption>A sample image</figcaption>
  </figure>
</body>
</html>`
},
{
  id: 315,
  title: 'HTML Table',
  difficulty: 'Easy',
  topic: 'HTML',
  description: 'Create a table with student names and marks.',
  example: 'Display two students with their marks using table rows and headings.',
  starter: `<!DOCTYPE html>
<html>
<body>
  <h2>Student Marks</h2>
  <table border="1">
    <tr>
      <th>Name</th>
      <th>Marks</th>
    </tr>
    <tr>
      <td>Ravi</td>
      <td>85</td>
    </tr>
    <tr>
      <td>Sita</td>
      <td>90</td>
    </tr>
  </table>
</body>
</html>`
},
{
  id: 316,
  title: 'HTML Registration Form',
  difficulty: 'Easy',
  topic: 'HTML Forms',
  description: 'Create a registration form with name, email and password fields.',
  example: 'Build a form with labels and a submit button.',
  starter: `<!DOCTYPE html>
<html>
<body>
  <h2>Registration Form</h2>
  <form>
    <label>Name:</label>
    <input type="text" name="name" required>
    <br><br>
    <label>Email:</label>
    <input type="email" name="email" required>
    <br><br>
    <label>Password:</label>
    <input type="password" name="password" required>
    <br><br>
    <button type="submit">Register</button>
  </form>
</body>
</html>`
},
{
  id: 317,
  title: 'HTML Semantic Elements',
  difficulty: 'Medium',
  topic: 'HTML5',
  description: 'Build a webpage using header, nav, main, section and footer.',
  example: 'Create a simple semantic webpage layout.',
  starter: `<!DOCTYPE html>
<html>
<body>
  <header>
    <h1>My Website</h1>
  </header>
  <nav>
    <a href="#home">Home</a>
    <a href="#about">About</a>
  </nav>
  <main>
    <section id="home">
      <h2>Home</h2>
      <p>Welcome to my website.</p>
    </section>
    <section id="about">
      <h2>About</h2>
      <p>Learn more about us.</p>
    </section>
  </main>
  <footer>Copyright 2026</footer>
</body>
</html>`
},
{
  id: 318,
  title: 'HTML Audio and Video',
  difficulty: 'Medium',
  topic: 'HTML5 Media',
  description: 'Add audio and video players with browser controls.',
  example: 'Use audio and video elements with controls enabled.',
  starter: `<!DOCTYPE html>
<html>
<body>
  <h2>Audio Player</h2>
  <audio controls>
    <source src="sample.mp3" type="audio/mpeg">
  </audio>

  <h2>Video Player</h2>
  <video width="320" controls>
    <source src="sample.mp4" type="video/mp4">
  </video>
</body>
</html>`
},
{
  id: 319,
  title: 'HTML Select and Dropdown',
  difficulty: 'Easy',
  topic: 'HTML Forms',
  description: 'Create a dropdown menu to select a programming language.',
  example: 'Provide Python, JavaScript and Java as options.',
  starter: `<!DOCTYPE html>
<html>
<body>
  <h2>Select a Language</h2>
  <label for="language">Choose:</label>
  <select id="language" name="language">
    <option value="python">Python</option>
    <option value="javascript">JavaScript</option>
    <option value="java">Java</option>
  </select>
</body>
</html>`
},
{
  id: 320,
  title: 'HTML Portfolio Page',
  difficulty: 'Medium',
  topic: 'HTML Project',
  description: 'Create a personal portfolio page with About, Skills and Contact sections.',
  example: 'Build a simple portfolio using semantic HTML elements.',
  starter: `<!DOCTYPE html>
<html>
<head>
  <title>My Portfolio</title>
</head>
<body>
  <header>
    <h1>My Portfolio</h1>
    <p>Web Developer</p>
  </header>
  <main>
    <section>
      <h2>About Me</h2>
      <p>I am learning web development.</p>
    </section>
    <section>
      <h2>Skills</h2>
      <ul>
        <li>HTML</li>
        <li>CSS</li>
        <li>JavaScript</li>
      </ul>
    </section>
    <section>
      <h2>Contact</h2>
      <p>Email: example@email.com</p>
    </section>
  </main>
</body>
</html>`
},

{
  id: 321,
  title: 'CSS Text Styling',
  difficulty: 'Easy',
  topic: 'CSS',
  description: 'Style a heading and paragraph using font size, color and text alignment.',
  example: 'Create a centered heading and a colored paragraph.',
  starter: `<!DOCTYPE html>
<html>
<head>
<style>
h1 {
  color: purple;
  text-align: center;
}
p {
  color: blue;
  font-size: 18px;
}
</style>
</head>
<body>
  <h1>Welcome to CSS</h1>
  <p>CSS makes webpages beautiful.</p>
</body>
</html>`
},
{
  id: 322,
  title: 'CSS Background and Borders',
  difficulty: 'Easy',
  topic: 'CSS',
  description: 'Apply background colors, borders and rounded corners to a content box.',
  example: 'Create a card with a light background and rounded border.',
  starter: `<!DOCTYPE html>
<html>
<head>
<style>
.card {
  background-color: lightblue;
  border: 2px solid navy;
  border-radius: 12px;
  padding: 20px;
}
</style>
</head>
<body>
  <div class="card">
    <h2>My Card</h2>
    <p>Styled with CSS backgrounds and borders.</p>
  </div>
</body>
</html>`
},
{
  id: 323,
  title: 'CSS Box Model',
  difficulty: 'Easy',
  topic: 'CSS Layout',
  description: 'Demonstrate margin, border, padding and content using the CSS box model.',
  example: 'Create a box with visible spacing and a border.',
  starter: `<!DOCTYPE html>
<html>
<head>
<style>
.box {
  width: 200px;
  padding: 20px;
  border: 5px solid teal;
  margin: 30px;
  background-color: lightyellow;
}
</style>
</head>
<body>
  <div class="box">CSS Box Model</div>
</body>
</html>`
},
{
  id: 324,
  title: 'CSS Flexbox Layout',
  difficulty: 'Medium',
  topic: 'CSS Flexbox',
  description: 'Arrange three items horizontally using Flexbox.',
  example: 'Create a flexible row with three equally spaced cards.',
  starter: `<!DOCTYPE html>
<html>
<head>
<style>
.container {
  display: flex;
  justify-content: space-around;
  gap: 10px;
}
.item {
  padding: 25px;
  background: lavender;
  border: 1px solid purple;
}
</style>
</head>
<body>
  <div class="container">
    <div class="item">One</div>
    <div class="item">Two</div>
    <div class="item">Three</div>
  </div>
</body>
</html>`
},
{
  id: 325,
  title: 'CSS Grid Layout',
  difficulty: 'Medium',
  topic: 'CSS Grid',
  description: 'Create a responsive grid with six content boxes.',
  example: 'Display six boxes in three equal columns.',
  starter: `<!DOCTYPE html>
<html>
<head>
<style>
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}
.item {
  background: lightcyan;
  padding: 25px;
  text-align: center;
}
</style>
</head>
<body>
  <div class="grid">
    <div class="item">1</div>
    <div class="item">2</div>
    <div class="item">3</div>
    <div class="item">4</div>
    <div class="item">5</div>
    <div class="item">6</div>
  </div>
</body>
</html>`
},
{
  id: 326,
  title: 'CSS Hover Effects',
  difficulty: 'Easy',
  topic: 'CSS Effects',
  description: 'Create a button that changes its background and text color on hover.',
  example: 'Make a button change color when the pointer moves over it.',
  starter: `<!DOCTYPE html>
<html>
<head>
<style>
button {
  background: purple;
  color: white;
  padding: 12px 24px;
  border: none;
  cursor: pointer;
}
button:hover {
  background: orange;
  color: black;
}
</style>
</head>
<body>
  <button>Hover Over Me</button>
</body>
</html>`
},
{
  id: 327,
  title: 'CSS Navigation Bar',
  difficulty: 'Medium',
  topic: 'CSS Navigation',
  description: 'Build a horizontal navigation bar with styled links.',
  example: 'Create Home, About and Contact navigation links.',
  starter: `<!DOCTYPE html>
<html>
<head>
<style>
nav {
  display: flex;
  gap: 20px;
  background: #333;
  padding: 15px;
}
nav a {
  color: white;
  text-decoration: none;
}
nav a:hover {
  color: orange;
}
</style>
</head>
<body>
  <nav>
    <a href="#home">Home</a>
    <a href="#about">About</a>
    <a href="#contact">Contact</a>
  </nav>
</body>
</html>`
},
{
  id: 328,
  title: 'CSS Responsive Design',
  difficulty: 'Medium',
  topic: 'CSS Media Queries',
  description: 'Use a media query to change the background on smaller screens.',
  example: 'Display a blue background on desktop and green on screens under 600px.',
  starter: `<!DOCTYPE html>
<html>
<head>
<style>
body {
  background: lightblue;
  text-align: center;
}
@media (max-width: 600px) {
  body {
    background: lightgreen;
  }
}
</style>
</head>
<body>
  <h1>Responsive Web Design</h1>
  <p>Resize the browser window.</p>
</body>
</html>`
},
{
  id: 329,
  title: 'CSS Card Component',
  difficulty: 'Medium',
  topic: 'CSS Components',
  description: 'Design a profile card with an image, heading and description.',
  example: 'Create a centered profile card with a shadow and rounded corners.',
  starter: `<!DOCTYPE html>
<html>
<head>
<style>
.card {
  width: 250px;
  margin: 30px auto;
  padding: 20px;
  text-align: center;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
}
.card img {
  width: 100px;
  border-radius: 50%;
}
</style>
</head>
<body>
  <div class="card">
    <img src="https://placehold.co/100" alt="Profile">
    <h2>Alex</h2>
    <p>Frontend Developer</p>
  </div>
</body>
</html>`
},
{
  id: 330,
  title: 'CSS Animated Button',
  difficulty: 'Medium',
  topic: 'CSS Animation',
  description: 'Create a button that smoothly scales when hovered.',
  example: 'Use CSS transition and transform properties.',
  starter: `<!DOCTYPE html>
<html>
<head>
<style>
button {
  padding: 15px 25px;
  background: purple;
  color: white;
  border: none;
  border-radius: 8px;
  transition: transform 0.3s ease;
}
button:hover {
  transform: scale(1.1);
}
</style>
</head>
<body>
  <button>Click Me</button>
</body>
</html>`
},

{
  id: 331,
  title: 'JavaScript Button Click',
  difficulty: 'Easy',
  topic: 'JavaScript DOM',
  description: 'Use JavaScript to display a message when a button is clicked.',
  example: 'Click a button to show Welcome to JavaScript.',
  starter: `<!DOCTYPE html>
<html>
<body>
  <h2>JavaScript Button</h2>
  <button onclick="showMessage()">Click Me</button>
  <p id="result"></p>
  <script>
    function showMessage() {
      document.getElementById("result").textContent =
        "Welcome to JavaScript!";
    }
  </script>
</body>
</html>`
},
{
  id: 332,
  title: 'JavaScript Calculator',
  difficulty: 'Easy',
  topic: 'JavaScript Functions',
  description: 'Create a simple calculator that adds two numbers.',
  example: 'Enter 10 and 20, then display the result 30.',
  starter: `<!DOCTYPE html>
<html>
<body>
  <h2>Addition Calculator</h2>
  <input type="number" id="num1" placeholder="First number">
  <input type="number" id="num2" placeholder="Second number">
  <button onclick="addNumbers()">Add</button>
  <p id="result"></p>
  <script>
    function addNumbers() {
      const a = Number(document.getElementById("num1").value);
      const b = Number(document.getElementById("num2").value);
      document.getElementById("result").textContent = "Result: " + (a + b);
    }
  </script>
</body>
</html>`
},
{
  id: 333,
  title: 'JavaScript Form Validation',
  difficulty: 'Medium',
  topic: 'JavaScript Forms',
  description: 'Validate a form to ensure the user enters a name and valid email.',
  example: 'Show an error if either field is empty or the email is invalid.',
  starter: `<!DOCTYPE html>
<html>
<body>
  <h2>Registration Form</h2>
  <form id="myForm">
    <input id="name" placeholder="Name">
    <input id="email" type="email" placeholder="Email">
    <button type="submit">Submit</button>
  </form>
  <p id="result"></p>
  <script>
    document.getElementById("myForm").addEventListener("submit", function(e) {
      e.preventDefault();
      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      document.getElementById("result").textContent =
        name && email.includes("@") ? "Form submitted!" : "Enter valid details.";
    });
  </script>
</body>
</html>`
},
{
  id: 334,
  title: 'JavaScript Counter App',
  difficulty: 'Easy',
  topic: 'JavaScript DOM',
  description: 'Build a counter with increment, decrement and reset buttons.',
  example: 'Start at zero and update the displayed count.',
  starter: `<!DOCTYPE html>
<html>
<body>
  <h2>Counter: <span id="count">0</span></h2>
  <button onclick="changeCount(1)">Increment</button>
  <button onclick="changeCount(-1)">Decrement</button>
  <button onclick="resetCount()">Reset</button>
  <script>
    let count = 0;
    function changeCount(value) {
      count += value;
      document.getElementById("count").textContent = count;
    }
    function resetCount() {
      count = 0;
      document.getElementById("count").textContent = count;
    }
  </script>
</body>
</html>`
},
{
  id: 335,
  title: 'JavaScript To-Do List',
  difficulty: 'Medium',
  topic: 'JavaScript DOM',
  description: 'Create a to-do list that allows users to add tasks.',
  example: 'Enter a task and add it to an unordered list.',
  starter: `<!DOCTYPE html>
<html>
<body>
  <h2>My To-Do List</h2>
  <input id="task" placeholder="Enter a task">
  <button onclick="addTask()">Add Task</button>
  <ul id="tasks"></ul>
  <script>
    function addTask() {
      const input = document.getElementById("task");
      const value = input.value.trim();
      if (!value) return;
      const li = document.createElement("li");
      li.textContent = value;
      document.getElementById("tasks").appendChild(li);
      input.value = "";
    }
  </script>
</body>
</html>`
},
{
  id: 336,
  title: 'JavaScript Digital Clock',
  difficulty: 'Medium',
  topic: 'JavaScript Date',
  description: 'Display the current time and update it every second.',
  example: 'Show hours, minutes and seconds on the webpage.',
  starter: `<!DOCTYPE html>
<html>
<body>
  <h2>Digital Clock</h2>
  <h1 id="clock"></h1>
  <script>
    function updateClock() {
      document.getElementById("clock").textContent =
        new Date().toLocaleTimeString();
    }
    updateClock();
    setInterval(updateClock, 1000);
  </script>
</body>
</html>`
},
{
  id: 337,
  title: 'JavaScript Color Changer',
  difficulty: 'Easy',
  topic: 'JavaScript Events',
  description: 'Change the webpage background color when a button is clicked.',
  example: 'Click the button to change the background to light blue.',
  starter: `<!DOCTYPE html>
<html>
<body>
  <h2>Background Color Changer</h2>
  <button onclick="changeColor()">Change Color</button>
  <script>
    function changeColor() {
      document.body.style.backgroundColor = "lightblue";
    }
  </script>
</body>
</html>`
},
{
  id: 338,
  title: 'JavaScript Image Slider',
  difficulty: 'Medium',
  topic: 'JavaScript DOM',
  description: 'Create a simple image slider with next and previous controls.',
  example: 'Switch between three images using buttons.',
  starter: `<!DOCTYPE html>
<html>
<body>
  <h2>Image Slider</h2>
  <img id="slide" src="https://placehold.co/300x150?text=Image+1"
       alt="Slide" width="300">
  <br>
  <button onclick="changeSlide(-1)">Previous</button>
  <button onclick="changeSlide(1)">Next</button>
  <script>
    const images = [
      "https://placehold.co/300x150?text=Image+1",
      "https://placehold.co/300x150?text=Image+2",
      "https://placehold.co/300x150?text=Image+3"
    ];
    let current = 0;
    function changeSlide(step) {
      current = (current + step + images.length) % images.length;
      document.getElementById("slide").src = images[current];
    }
  </script>
</body>
</html>`
},
{
  id: 339,
  title: 'JavaScript Search Filter',
  difficulty: 'Medium',
  topic: 'JavaScript Arrays',
  description: 'Filter a list of names based on the text entered by the user.',
  example: 'Typing "an" should show matching names such as Anand.',
  starter: `<!DOCTYPE html>
<html>
<body>
  <h2>Search Names</h2>
  <input id="search" oninput="filterNames()" placeholder="Search...">
  <ul id="names"></ul>
  <script>
    const people = ["Anand", "Ravi", "Sanjay", "Anita", "Kiran"];
    function filterNames() {
      const query = document.getElementById("search").value.toLowerCase();
      const matches = people.filter(name => name.toLowerCase().includes(query));
      document.getElementById("names").innerHTML = "";
      matches.forEach(name => {
        const li = document.createElement("li");
        li.textContent = name;
        document.getElementById("names").appendChild(li);
      });
    }
    filterNames();
  </script>
</body>
</html>`
},
{
  id: 340,
  title: 'JavaScript Quiz App',
  difficulty: 'Medium',
  topic: 'JavaScript Project',
  description: 'Create a quiz with a multiple-choice question and display the score.',
  example: 'Select an answer and click Submit to check the result.',
  starter: `<!DOCTYPE html>
<html>
<body>
  <h2>JavaScript Quiz</h2>
  <p>Which language runs in a web browser?</p>
  <label><input type="radio" name="answer" value="Python"> Python</label><br>
  <label><input type="radio" name="answer" value="JavaScript"> JavaScript</label><br>
  <label><input type="radio" name="answer" value="C"> C</label><br>
  <button onclick="checkAnswer()">Submit</button>
  <p id="result"></p>
  <script>
    function checkAnswer() {
      const selected = document.querySelector('input[name="answer"]:checked');
      document.getElementById("result").textContent =
        !selected ? "Please select an answer." :
        selected.value === "JavaScript" ? "Correct!" : "Try again!";
    }
  </script>
</body>
</html>`
},

{
  id: 341,
  title: 'React Hello World Component',
  difficulty: 'Easy',
  topic: 'React Components',
  description: 'Create a React functional component that displays a welcome heading.',
  example: 'Display Welcome to React using an App component.',
  starter: `function App() {
  return (
    <div>
      <h1>Welcome to React</h1>
      <p>My first React component.</p>
    </div>
  );
}

export default App;`
},
{
  id: 342,
  title: 'React Props Example',
  difficulty: 'Easy',
  topic: 'React Props',
  description: 'Create a reusable component that receives a name through props.',
  example: 'Pass the name Ravi to a Greeting component and display Hello Ravi.',
  starter: `function Greeting(props) {
  return <h2>Hello {props.name}</h2>;
}

function App() {
  return (
    <div>
      <Greeting name="Ravi" />
      <Greeting name="Sita" />
    </div>
  );
}

export default App;`
},
{
  id: 343,
  title: 'React useState Counter',
  difficulty: 'Easy',
  topic: 'React Hooks',
  description: 'Use the useState hook to build an increment and decrement counter.',
  example: 'Display a count with buttons to increase and decrease it.',
  starter: `import { useState, useEffect } from 'react';

function App() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <h2>Count: {count}</h2>
      <button onClick={() => setCount(count + 1)}>Increase</button>
      <button onClick={() => setCount(count - 1)}>Decrease</button>
    </div>
  );
}

export default App;`
},
{
  id: 344,
  title: 'React Event Handling',
  difficulty: 'Easy',
  topic: 'React Events',
  description: 'Handle a button click event and update a message on the screen.',
  example: 'Click a button to display Button Clicked!',
  starter: `import { useState, useEffect } from 'react';

function App() {
  const [message, setMessage] = useState('Click the button');

  function handleClick() {
    setMessage('Button Clicked!');
  }

  return (
    <div>
      <h2>{message}</h2>
      <button onClick={handleClick}>Click Me</button>
    </div>
  );
}

export default App;`
},
{
  id: 345,
  title: 'React Conditional Rendering',
  difficulty: 'Medium',
  topic: 'React Rendering',
  description: 'Display Login or Logout content based on a boolean state.',
  example: 'Toggle between logged-in and logged-out messages.',
  starter: `import { useState, useEffect } from 'react';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  return (
    <div>
      {isLoggedIn ? <h2>Welcome Back!</h2> : <h2>Please Login</h2>}
      <button onClick={() => setIsLoggedIn(!isLoggedIn)}>
        {isLoggedIn ? 'Logout' : 'Login'}
      </button>
    </div>
  );
}

export default App;`
},
{
  id: 346,
  title: 'React List Rendering',
  difficulty: 'Medium',
  topic: 'React Lists',
  description: 'Render an array of programming languages using the map method.',
  example: 'Display Python, JavaScript and React as a list.',
  starter: `function App() {
  const languages = ['Python', 'JavaScript', 'React'];

  return (
    <div>
      <h2>Programming Languages</h2>
      <ul>
        {languages.map((language, index) => (
          <li key={index}>{language}</li>
        ))}
      </ul>
    </div>
  );
}

export default App;`
},
{
  id: 347,
  title: 'React Input Form',
  difficulty: 'Medium',
  topic: 'React Forms',
  description: 'Create a controlled input form using useState.',
  example: 'Enter a name and display it after clicking Submit.',
  starter: `import { useState, useEffect } from 'react';

function App() {
  const [name, setName] = useState('');
  const [submittedName, setSubmittedName] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    setSubmittedName(name);
  }

  return (
    <div>
      <h2>Name Form</h2>
      <form onSubmit={handleSubmit}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your name"
        />
        <button type="submit">Submit</button>
      </form>
      <p>Hello {submittedName}</p>
    </div>
  );
}

export default App;`
},
{
  id: 348,
  title: 'React useEffect Example',
  difficulty: 'Medium',
  topic: 'React Hooks',
  description: 'Use useEffect to update the browser document title when a counter changes.',
  example: 'Update the page title to show the current count.',
  starter: `import { useState, useEffect } from 'react';

function App() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    document.title = 'Count: ' + count;
  }, [count]);

  return (
    <div>
      <h2>Count: {count}</h2>
      <button onClick={() => setCount(count + 1)}>Increase</button>
    </div>
  );
}

export default App;`
},
{
  id: 349,
  title: 'React Todo List',
  difficulty: 'Medium',
  topic: 'React Mini Projects',
  description: 'Build a todo list that allows users to add and display tasks.',
  example: 'Enter a task, click Add and display it in a list.',
  starter: `import { useState, useEffect } from 'react';

function App() {
  const [task, setTask] = useState('');
  const [tasks, setTasks] = useState([]);

  function addTask(e) {
    e.preventDefault();
    if (!task.trim()) return;
    setTasks([...tasks, task.trim()]);
    setTask('');
  }

  return (
    <div>
      <h2>Todo List</h2>
      <form onSubmit={addTask}>
        <input
          value={task}
          onChange={(e) => setTask(e.target.value)}
          placeholder="Enter a task"
        />
        <button type="submit">Add</button>
      </form>
      <ul>
        {tasks.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export default App;`
},
{
  id: 350,
  title: 'React Profile Card Project',
  difficulty: 'Medium',
  topic: 'React Mini Projects',
  description: 'Create a reusable profile card component using props and JSX.',
  example: 'Display a profile card with name, role and skills.',
  starter: `function ProfileCard({ name, role, skills }) {
  return (
    <div style={{
      border: '1px solid #aaa',
      borderRadius: '10px',
      padding: '20px',
      margin: '10px'
    }}>
      <h2>{name}</h2>
      <p>{role}</p>
      <h3>Skills</h3>
      <ul>
        {skills.map((skill, index) => (
          <li key={index}>{skill}</li>
        ))}
      </ul>
    </div>
  );
}

function App() {
  return (
    <div>
      <ProfileCard
        name="Alex"
        role="Frontend Developer"
        skills={['HTML', 'CSS', 'React']}
      />
    </div>
  );
}

export default App;`
},

{
  id: 351,
  title: 'TypeScript Hello World',
  difficulty: 'Easy',
  topic: 'TypeScript Basics',
  description: 'Create a TypeScript program that declares a string variable and displays a greeting.',
  example: 'Display Hello TypeScript.',
  starter: `const message: string = "Hello TypeScript";
console.log(message);`
},
{
  id: 352,
  title: 'TypeScript Variable Types',
  difficulty: 'Easy',
  topic: 'TypeScript Types',
  description: 'Declare variables using string, number and boolean types.',
  example: 'Create a name, age and isStudent variable and print their values.',
  starter: `const name: string = "Ravi";
const age: number = 21;
const isStudent: boolean = true;

console.log(name);
console.log(age);
console.log(isStudent);`
},
{
  id: 353,
  title: 'TypeScript Function Parameters',
  difficulty: 'Easy',
  topic: 'TypeScript Functions',
  description: 'Create a function with typed parameters that returns the sum of two numbers.',
  example: 'Pass 10 and 20 and return 30.',
  starter: `function addNumbers(a: number, b: number): number {
  return a + b;
}

const result = addNumbers(10, 20);
console.log(result);`
},
{
  id: 354,
  title: 'TypeScript Optional Parameters',
  difficulty: 'Easy',
  topic: 'TypeScript Functions',
  description: 'Create a function with an optional string parameter.',
  example: 'Display a greeting with a name or use Guest when no name is provided.',
  starter: `function greet(name?: string): string {
  return "Hello " + (name || "Guest");
}

console.log(greet("Ravi"));
console.log(greet());`
},
{
  id: 355,
  title: 'TypeScript Arrays',
  difficulty: 'Easy',
  topic: 'TypeScript Arrays',
  description: 'Create a typed number array and calculate the total of its elements.',
  example: 'For [10, 20, 30], display 60.',
  starter: `const numbers: number[] = [10, 20, 30];

const total: number = numbers.reduce(
  (sum, value) => sum + value,
  0
);

console.log("Total:", total);`
},
{
  id: 356,
  title: 'TypeScript Interface',
  difficulty: 'Medium',
  topic: 'TypeScript Interfaces',
  description: 'Define an interface for a student and create an object that follows it.',
  example: 'Display the student name, age and grade.',
  starter: `interface Student {
  name: string;
  age: number;
  grade: string;
}

const student: Student = {
  name: "Ravi",
  age: 21,
  grade: "A"
};

console.log(student.name);
console.log(student.age);
console.log(student.grade);`
},
{
  id: 357,
  title: 'TypeScript Union Types',
  difficulty: 'Medium',
  topic: 'TypeScript Advanced Types',
  description: 'Create a function that accepts either a string or a number.',
  example: 'Pass both a name and an ID to the same function.',
  starter: `function displayValue(value: string | number): void {
  console.log(value);
}

displayValue("Ravi");
displayValue(101);`
},
{
  id: 358,
  title: 'TypeScript Classes',
  difficulty: 'Medium',
  topic: 'TypeScript OOP',
  description: 'Create a class with properties and a method to display employee information.',
  example: 'Create an employee with a name and salary.',
  starter: `class Employee {
  name: string;
  salary: number;

  constructor(name: string, salary: number) {
    this.name = name;
    this.salary = salary;
  }

  displayInfo(): void {
    console.log("Name:", this.name);
    console.log("Salary:", this.salary);
  }
}

const employee = new Employee("Ravi", 30000);
employee.displayInfo();`
},
{
  id: 359,
  title: 'TypeScript Generic Function',
  difficulty: 'Medium',
  topic: 'TypeScript Generics',
  description: 'Create a generic function that returns the supplied value.',
  example: 'Pass a number and a string and display both results.',
  starter: `function getValue<T>(value: T): T {
  return value;
}

const numberResult = getValue<number>(100);
const stringResult = getValue<string>("Hello");

console.log(numberResult);
console.log(stringResult);`
},
{
  id: 360,
  title: 'TypeScript Student Management',
  difficulty: 'Medium',
  topic: 'TypeScript Project',
  description: 'Create a student management program using interfaces and arrays to calculate average marks.',
  example: 'Store two students and display their average marks.',
  starter: `interface Student {
  name: string;
  marks: number;
}

const students: Student[] = [
  { name: "Ravi", marks: 80 },
  { name: "Sita", marks: 90 }
];

const total = students.reduce(
  (sum, student) => sum + student.marks,
  0
);

const average = total / students.length;

students.forEach(student => {
  console.log(student.name, student.marks);
});

console.log("Average:", average);`
},


{
  id: 361,
  title: 'Node.js Hello World',
  difficulty: 'Easy',
  topic: 'Node.js Basics',
  description: 'Write a Node.js program to print Hello World.',
  example: 'Output:\nHello World',
  starter: `console.log("Hello World");`
},
{
  id: 362,
  title: 'Node.js Read User Input',
  difficulty: 'Easy',
  topic: 'Node.js Input',
  description: 'Read a name from command-line arguments and print a greeting.',
  example: 'Input: Raja\nOutput: Hello Raja',
  starter: `const name = process.argv[2];
console.log("Hello " + name);`
},
{
  id: 363,
  title: 'Node.js Sum of Two Numbers',
  difficulty: 'Easy',
  topic: 'Node.js Variables',
  description: 'Read two numbers from command-line arguments and print their sum.',
  example: 'Input: 10 20\nOutput: 30',
  starter: `const a = Number(process.argv[2]);
const b = Number(process.argv[3]);
console.log(a + b);`
},
{
  id: 364,
  title: 'Node.js Even or Odd',
  difficulty: 'Easy',
  topic: 'Node.js Conditions',
  description: 'Check whether a given number is even or odd.',
  example: 'Input: 7\nOutput: Odd',
  starter: `const n = Number(process.argv[2]);
console.log(n % 2 === 0 ? "Even" : "Odd");`
},
{
  id: 365,
  title: 'Node.js Array Operations',
  difficulty: 'Easy',
  topic: 'Node.js Arrays',
  description: 'Calculate the sum of all elements in an array.',
  example: 'Input: [10, 20, 30]\nOutput: 60',
  starter: `const numbers = [10, 20, 30];
const sum = numbers.reduce((total, n) => total + n, 0);
console.log(sum);`
},
{
  id: 366,
  title: 'Node.js File Write',
  difficulty: 'Medium',
  topic: 'Node.js File System',
  description: 'Write a message into a file using the fs module.',
  example: 'Output:\nFile written successfully',
  starter: `const fs = require('fs');

fs.writeFileSync('message.txt', 'Hello Node.js');
console.log('File written successfully');`
},
{
  id: 367,
  title: 'Node.js File Read',
  difficulty: 'Medium',
  topic: 'Node.js File System',
  description: 'Read and print the contents of a text file.',
  example: 'File content: Welcome to Node.js\nOutput: Welcome to Node.js',
  starter: `const fs = require('fs');

fs.writeFileSync('data.txt', 'Welcome to Node.js');
const content = fs.readFileSync('data.txt', 'utf8');
console.log(content);`
},
{
  id: 368,
  title: 'Node.js HTTP Server',
  difficulty: 'Medium',
  topic: 'Node.js HTTP',
  description: 'Create a basic HTTP server that responds with Hello Server.',
  example: 'Response:\nHello Server',
  starter: `const http = require('http');

const server = http.createServer((req, res) => {
  res.end('Hello Server');
});

server.listen(3000, () => {
  console.log('Server running');
});`
},
{
  id: 369,
  title: 'Node.js Event Emitter',
  difficulty: 'Medium',
  topic: 'Node.js Events',
  description: 'Create a custom event and trigger it using EventEmitter.',
  example: 'Output:\nUser logged in',
  starter: `const EventEmitter = require('events');
const event = new EventEmitter();

event.on('login', () => {
  console.log('User logged in');
});

event.emit('login');`
},
{
  id: 370,
  title: 'Node.js JSON Data Processing',
  difficulty: 'Medium',
  topic: 'Node.js JSON',
  description: 'Convert JSON data into an object and print the student name.',
  example: 'Output:\nRaja',
  starter: `const jsonData = '{"name":"Raja","age":22}';
const student = JSON.parse(jsonData);

console.log(student.name);`
},


{
  id: 371,
  title: 'SQL Create Student Table',
  difficulty: 'Easy',
  topic: 'SQL Basics',
  description: 'Create a Student table with ID, Name and Age columns.',
  example: 'Output: Table created successfully',
  starter: `CREATE TABLE Student (
  ID INT,
  Name VARCHAR(50),
  Age INT
);`
},
{
  id: 372,
  title: 'SQL Insert Student Records',
  difficulty: 'Easy',
  topic: 'SQL Insert',
  description: 'Insert two student records into the Student table.',
  example: 'Output: 2 rows inserted',
  starter: `CREATE TABLE Student (
  ID INT,
  Name VARCHAR(50),
  Age INT
);

INSERT INTO Student VALUES
(1, 'Raja', 22),
(2, 'Arun', 21);`
},
{
  id: 373,
  title: 'SQL Select All Records',
  difficulty: 'Easy',
  topic: 'SQL Select',
  description: 'Retrieve all records from the Student table.',
  example: 'Output: Display all student records',
  starter: `SELECT * FROM Student;`
},
{
  id: 374,
  title: 'SQL Filter Students',
  difficulty: 'Easy',
  topic: 'SQL Where',
  description: 'Select students whose age is greater than 20.',
  example: 'Output: Students older than 20',
  starter: `SELECT * FROM Student
WHERE Age > 20;`
},
{
  id: 375,
  title: 'SQL Sort Student Records',
  difficulty: 'Easy',
  topic: 'SQL Order By',
  description: 'Display students sorted by age in ascending order.',
  example: 'Output: Students sorted by age',
  starter: `SELECT * FROM Student
ORDER BY Age ASC;`
},
{
  id: 376,
  title: 'SQL Count Students',
  difficulty: 'Easy',
  topic: 'SQL Aggregate Functions',
  description: 'Count the total number of students.',
  example: 'Output: Total student count',
  starter: `SELECT COUNT(*) AS TotalStudents
FROM Student;`
},
{
  id: 377,
  title: 'SQL Update Student Age',
  difficulty: 'Medium',
  topic: 'SQL Update',
  description: 'Update the age of the student whose ID is 1.',
  example: 'Output: Student record updated',
  starter: `UPDATE Student
SET Age = 23
WHERE ID = 1;`
},
{
  id: 378,
  title: 'SQL Delete Student Record',
  difficulty: 'Medium',
  topic: 'SQL Delete',
  description: 'Delete the student record whose ID is 2.',
  example: 'Output: Student record deleted',
  starter: `DELETE FROM Student
WHERE ID = 2;`
},
{
  id: 379,
  title: 'SQL Group Students by Age',
  difficulty: 'Medium',
  topic: 'SQL Group By',
  description: 'Group students by age and count students in each age group.',
  example: 'Output: Age and student count',
  starter: `SELECT Age, COUNT(*) AS StudentCount
FROM Student
GROUP BY Age;`
},
{
  id: 380,
  title: 'SQL Inner Join',
  difficulty: 'Medium',
  topic: 'SQL Joins',
  description: 'Join Student and Department tables using DepartmentID.',
  example: 'Output: Student names with department names',
  starter: `CREATE TABLE Department (
  DepartmentID INT,
  DepartmentName VARCHAR(50)
);

SELECT Student.Name, Department.DepartmentName
FROM Student
INNER JOIN Department
ON Student.DepartmentID = Department.DepartmentID;`
},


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
    },


{
  id: 402,
  title: 'Python NumPy Array Creation',
  difficulty: 'Easy',
  topic: 'NumPy',
  description: 'Create a NumPy array from a list and print its elements.',
  example: 'Output:\n[10 20 30 40]',
  starter: `import numpy as np

numbers = np.array([10, 20, 30, 40])
print(numbers)`
},
{
  id: 403,
  title: 'Python NumPy Array Sum',
  difficulty: 'Easy',
  topic: 'NumPy',
  description: 'Calculate the sum of all elements in a NumPy array.',
  example: 'Output:\n100',
  starter: `import numpy as np

numbers = np.array([10, 20, 30, 40])
print(np.sum(numbers))`
},
{
  id: 404,
  title: 'Python NumPy Matrix Operations',
  difficulty: 'Medium',
  topic: 'NumPy',
  description: 'Create two matrices and calculate their element-wise addition.',
  example: 'Output:\n[[6 8]\n [10 12]]',
  starter: `import numpy as np

a = np.array([[1, 2], [3, 4]])
b = np.array([[5, 6], [7, 8]])

print(a + b)`
},
{
  id: 405,
  title: 'Python Pandas DataFrame',
  difficulty: 'Easy',
  topic: 'Pandas',
  description: 'Create a Pandas DataFrame containing student names and marks.',
  example: 'Output:\n  Name  Marks\n0 Raja     85\n1 Arun     90',
  starter: `import pandas as pd

data = {
    "Name": ["Raja", "Arun"],
    "Marks": [85, 90]
}

df = pd.DataFrame(data)
print(df)`
},
{
  id: 406,
  title: 'Python Pandas Filter Rows',
  difficulty: 'Medium',
  topic: 'Pandas',
  description: 'Filter students whose marks are greater than 80.',
  example: 'Output: Students with marks above 80',
  starter: `import pandas as pd

df = pd.DataFrame({
    "Name": ["Raja", "Arun", "Kiran"],
    "Marks": [85, 70, 95]
})

print(df[df["Marks"] > 80])`
},
{
  id: 407,
  title: 'Python Data Cleaning',
  difficulty: 'Medium',
  topic: 'Data Preprocessing',
  description: 'Replace missing values in a Pandas DataFrame with zero.',
  example: 'Output:\n   Marks\n0   80.0\n1    0.0\n2   90.0',
  starter: `import pandas as pd

df = pd.DataFrame({"Marks": [80, None, 90]})
df["Marks"] = df["Marks"].fillna(0)

print(df)`
},
{
  id: 408,
  title: 'Python Linear Regression',
  difficulty: 'Medium',
  topic: 'Machine Learning',
  description: 'Train a simple linear regression model and predict a value.',
  example: 'Output:\nPrediction: 10',
  starter: `from sklearn.linear_model import LinearRegression

X = [[1], [2], [3], [4]]
y = [2, 4, 6, 8]

model = LinearRegression()
model.fit(X, y)

prediction = model.predict([[5]])
print("Prediction:", round(prediction[0]))`
},
{
  id: 409,
  title: 'Python K-Means Clustering',
  difficulty: 'Medium',
  topic: 'Machine Learning',
  description: 'Group sample data into two clusters using K-Means.',
  example: 'Output: Cluster labels for four data points',
  starter: `from sklearn.cluster import KMeans

X = [[1, 2], [2, 3], [8, 8], [9, 10]]

model = KMeans(n_clusters=2, random_state=42, n_init=10)
model.fit(X)

print(model.labels_)`
},
{
  id: 410,
  title: 'Python Neural Network Prediction',
  difficulty: 'Medium',
  topic: 'Deep Learning',
  description: 'Create a simple neural network using scikit-learn and predict a class.',
  example: 'Output:\nPredicted class: 0',
  starter: `from sklearn.neural_network import MLPClassifier

X = [[0, 0], [0, 1], [1, 0], [1, 1]]
y = [0, 1, 1, 0]

model = MLPClassifier(
    hidden_layer_sizes=(8,),
    max_iter=3000,
    random_state=42
)

model.fit(X, y)

print("Predicted class:", model.predict([[0, 0]])[0])`
},


{
  id: 411,
  title: 'NumPy Array Creation',
  difficulty: 'Easy',
  topic: 'NumPy',
  description: 'Create a NumPy array containing five integers.',
  example: 'Output:\n[1 2 3 4 5]',
  starter: `import numpy as np

arr = np.array([1, 2, 3, 4, 5])
print(arr)`
},
{
  id: 412,
  title: 'NumPy Array Reshape',
  difficulty: 'Easy',
  topic: 'NumPy',
  description: 'Reshape a one-dimensional array into a 2x3 matrix.',
  example: 'Output:\n[[1 2 3]\n [4 5 6]]',
  starter: `import numpy as np

arr = np.array([1, 2, 3, 4, 5, 6])
matrix = arr.reshape(2, 3)
print(matrix)`
},
{
  id: 413,
  title: 'NumPy Array Statistics',
  difficulty: 'Easy',
  topic: 'NumPy',
  description: 'Calculate the mean, maximum and minimum of an array.',
  example: 'Mean: 30.0\nMaximum: 50\nMinimum: 10',
  starter: `import numpy as np

arr = np.array([10, 20, 30, 40, 50])

print("Mean:", np.mean(arr))
print("Maximum:", np.max(arr))
print("Minimum:", np.min(arr))`
},
{
  id: 414,
  title: 'NumPy Matrix Multiplication',
  difficulty: 'Medium',
  topic: 'NumPy',
  description: 'Multiply two 2x2 matrices using NumPy.',
  example: 'Output:\n[[19 22]\n [43 50]]',
  starter: `import numpy as np

a = np.array([[1, 2], [3, 4]])
b = np.array([[5, 6], [7, 8]])

print(np.dot(a, b))`
},
{
  id: 415,
  title: 'NumPy Array Filtering',
  difficulty: 'Easy',
  topic: 'NumPy',
  description: 'Select all numbers greater than 25 from an array.',
  example: 'Output:\n[30 40 50]',
  starter: `import numpy as np

arr = np.array([10, 20, 30, 40, 50])
print(arr[arr > 25])`
},
{
  id: 416,
  title: 'NumPy Array Sorting',
  difficulty: 'Easy',
  topic: 'NumPy',
  description: 'Sort an array in ascending order.',
  example: 'Output:\n[1 2 3 4 5]',
  starter: `import numpy as np

arr = np.array([5, 2, 4, 1, 3])
print(np.sort(arr))`
},
{
  id: 417,
  title: 'NumPy Random Numbers',
  difficulty: 'Medium',
  topic: 'NumPy',
  description: 'Generate five reproducible random integers between 1 and 10.',
  example: 'Output: Five random integers',
  starter: `import numpy as np

np.random.seed(42)
arr = np.random.randint(1, 11, size=5)
print(arr)`
},
{
  id: 418,
  title: 'NumPy Unique Elements',
  difficulty: 'Easy',
  topic: 'NumPy',
  description: 'Find unique values in an array.',
  example: 'Output:\n[1 2 3 4]',
  starter: `import numpy as np

arr = np.array([1, 2, 2, 3, 3, 4])
print(np.unique(arr))`
},
{
  id: 419,
  title: 'NumPy Array Transpose',
  difficulty: 'Medium',
  topic: 'NumPy',
  description: 'Find the transpose of a 2x3 matrix.',
  example: 'Output:\n[[1 4]\n [2 5]\n [3 6]]',
  starter: `import numpy as np

matrix = np.array([[1, 2, 3], [4, 5, 6]])
print(matrix.T)`
},
{
  id: 420,
  title: 'NumPy Standard Deviation',
  difficulty: 'Medium',
  topic: 'NumPy',
  description: 'Calculate the standard deviation of an array.',
  example: 'Output:\nStandard deviation: 2.0',
  starter: `import numpy as np

arr = np.array([2, 4, 6, 8, 10])
print("Standard deviation:", np.std(arr))`
},
{
  id: 421,
  title: 'Pandas Create DataFrame',
  difficulty: 'Easy',
  topic: 'Pandas',
  description: 'Create a DataFrame with employee names and salaries.',
  example: 'Output: Employee DataFrame',
  starter: `import pandas as pd

df = pd.DataFrame({
    "Name": ["Raja", "Arun", "Kiran"],
    "Salary": [25000, 30000, 28000]
})

print(df)`
},
{
  id: 422,
  title: 'Pandas Select Columns',
  difficulty: 'Easy',
  topic: 'Pandas',
  description: 'Select only the Name column from a DataFrame.',
  example: 'Output: Student names',
  starter: `import pandas as pd

df = pd.DataFrame({
    "Name": ["Raja", "Arun"],
    "Age": [22, 21],
    "Marks": [85, 90]
})

print(df["Name"])`
},
{
  id: 423,
  title: 'Pandas Filter Data',
  difficulty: 'Easy',
  topic: 'Pandas',
  description: 'Display employees whose salary is greater than 25000.',
  example: 'Output: Matching employee records',
  starter: `import pandas as pd

df = pd.DataFrame({
    "Name": ["Raja", "Arun", "Kiran"],
    "Salary": [25000, 30000, 35000]
})

print(df[df["Salary"] > 25000])`
},
{
  id: 424,
  title: 'Pandas Add New Column',
  difficulty: 'Easy',
  topic: 'Pandas',
  description: 'Add a Result column based on student marks.',
  example: 'Output: Pass or Fail results',
  starter: `import pandas as pd

df = pd.DataFrame({
    "Name": ["Raja", "Arun", "Kiran"],
    "Marks": [85, 35, 70]
})

df["Result"] = df["Marks"].apply(
    lambda x: "Pass" if x >= 40 else "Fail"
)

print(df)`
},
{
  id: 425,
  title: 'Pandas Sort DataFrame',
  difficulty: 'Easy',
  topic: 'Pandas',
  description: 'Sort employee records by salary in descending order.',
  example: 'Output: Highest salary first',
  starter: `import pandas as pd

df = pd.DataFrame({
    "Name": ["Raja", "Arun", "Kiran"],
    "Salary": [25000, 35000, 30000]
})

print(df.sort_values("Salary", ascending=False))`
},
{
  id: 426,
  title: 'Pandas Group By',
  difficulty: 'Medium',
  topic: 'Pandas',
  description: 'Group employees by department and calculate average salary.',
  example: 'Output: Average salary by department',
  starter: `import pandas as pd

df = pd.DataFrame({
    "Department": ["IT", "HR", "IT", "HR"],
    "Salary": [30000, 25000, 40000, 35000]
})

print(df.groupby("Department")["Salary"].mean())`
},
{
  id: 427,
  title: 'Pandas Handle Missing Values',
  difficulty: 'Medium',
  topic: 'Pandas',
  description: 'Find and fill missing values in a DataFrame.',
  example: 'Output: DataFrame without missing values',
  starter: `import pandas as pd

df = pd.DataFrame({
    "Marks": [80, None, 90, None]
})

print("Missing:", df.isnull().sum().sum())
df["Marks"] = df["Marks"].fillna(0)
print(df)`
},
{
  id: 428,
  title: 'Pandas Merge DataFrames',
  difficulty: 'Medium',
  topic: 'Pandas',
  description: 'Merge two DataFrames using a common student ID.',
  example: 'Output: Combined student records',
  starter: `import pandas as pd

students = pd.DataFrame({
    "ID": [1, 2],
    "Name": ["Raja", "Arun"]
})

marks = pd.DataFrame({
    "ID": [1, 2],
    "Marks": [85, 90]
})

print(pd.merge(students, marks, on="ID"))`
},
{
  id: 429,
  title: 'Pandas Remove Duplicates',
  difficulty: 'Easy',
  topic: 'Pandas',
  description: 'Remove duplicate student records from a DataFrame.',
  example: 'Output: Unique student records',
  starter: `import pandas as pd

df = pd.DataFrame({
    "Name": ["Raja", "Arun", "Raja"],
    "Marks": [85, 90, 85]
})

print(df.drop_duplicates())`
},
{
  id: 430,
  title: 'Pandas Export CSV',
  difficulty: 'Medium',
  topic: 'Pandas',
  description: 'Create a DataFrame and save it as a CSV file.',
  example: 'Output:\nCSV file created',
  starter: `import pandas as pd

df = pd.DataFrame({
    "Name": ["Raja", "Arun"],
    "Marks": [85, 90]
})

df.to_csv("students.csv", index=False)
print("CSV file created")`
},
{
  id: 431,
  title: 'ML Linear Regression',
  difficulty: 'Easy',
  topic: 'Machine Learning',
  description: 'Train a linear regression model to predict house prices.',
  example: 'Output: Predicted price for 5 rooms',
  starter: `from sklearn.linear_model import LinearRegression

X = [[1], [2], [3], [4]]
y = [100, 200, 300, 400]

model = LinearRegression()
model.fit(X, y)

print(model.predict([[5]])[0])`
},
{
  id: 432,
  title: 'ML Logistic Regression',
  difficulty: 'Medium',
  topic: 'Machine Learning',
  description: 'Train a logistic regression model for binary classification.',
  example: 'Output: Predicted class 0 or 1',
  starter: `from sklearn.linear_model import LogisticRegression

X = [[1], [2], [3], [4], [5], [6]]
y = [0, 0, 0, 1, 1, 1]

model = LogisticRegression()
model.fit(X, y)

print(model.predict([[5]])[0])`
},
{
  id: 433,
  title: 'ML Decision Tree Classifier',
  difficulty: 'Medium',
  topic: 'Machine Learning',
  description: 'Build a decision tree classifier using sample data.',
  example: 'Output: Predicted class',
  starter: `from sklearn.tree import DecisionTreeClassifier

X = [[1, 2], [2, 3], [8, 8], [9, 10]]
y = [0, 0, 1, 1]

model = DecisionTreeClassifier(random_state=42)
model.fit(X, y)

print(model.predict([[2, 2]])[0])`
},
{
  id: 434,
  title: 'ML K-Nearest Neighbors',
  difficulty: 'Medium',
  topic: 'Machine Learning',
  description: 'Classify a sample using the K-Nearest Neighbors algorithm.',
  example: 'Output: Predicted class',
  starter: `from sklearn.neighbors import KNeighborsClassifier

X = [[1, 1], [2, 2], [8, 8], [9, 9]]
y = [0, 0, 1, 1]

model = KNeighborsClassifier(n_neighbors=3)
model.fit(X, y)

print(model.predict([[2, 1]])[0])`
},
{
  id: 435,
  title: 'ML Random Forest',
  difficulty: 'Medium',
  topic: 'Machine Learning',
  description: 'Train a random forest classifier and predict a class.',
  example: 'Output: Predicted class',
  starter: `from sklearn.ensemble import RandomForestClassifier

X = [[1, 2], [2, 3], [8, 8], [9, 10]]
y = [0, 0, 1, 1]

model = RandomForestClassifier(n_estimators=50, random_state=42)
model.fit(X, y)

print(model.predict([[2, 2]])[0])`
},
{
  id: 436,
  title: 'ML Data Standardization',
  difficulty: 'Easy',
  topic: 'Machine Learning',
  description: 'Standardize numerical data using StandardScaler.',
  example: 'Output: Standardized values',
  starter: `from sklearn.preprocessing import StandardScaler

X = [[10], [20], [30], [40]]

scaler = StandardScaler()
result = scaler.fit_transform(X)

print(result)`
},
{
  id: 437,
  title: 'ML Train Test Split',
  difficulty: 'Medium',
  topic: 'Machine Learning',
  description: 'Split a dataset into training and testing sets.',
  example: 'Output: Training and testing sizes',
  starter: `from sklearn.model_selection import train_test_split

X = [[1], [2], [3], [4], [5], [6]]
y = [10, 20, 30, 40, 50, 60]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.33, random_state=42
)

print("Train:", len(X_train))
print("Test:", len(X_test))`
},
{
  id: 438,
  title: 'ML Model Accuracy',
  difficulty: 'Medium',
  topic: 'Machine Learning',
  description: 'Evaluate a classifier using accuracy score.',
  example: 'Output:\nAccuracy: 1.0',
  starter: `from sklearn.metrics import accuracy_score

actual = [0, 1, 1, 0]
predicted = [0, 1, 1, 0]

print("Accuracy:", accuracy_score(actual, predicted))`
},
{
  id: 439,
  title: 'ML Support Vector Machine',
  difficulty: 'Medium',
  topic: 'Machine Learning',
  description: 'Train an SVM classifier on a small dataset.',
  example: 'Output: Predicted class',
  starter: `from sklearn.svm import SVC

X = [[1, 2], [2, 3], [8, 8], [9, 10]]
y = [0, 0, 1, 1]

model = SVC(kernel="linear")
model.fit(X, y)

print(model.predict([[2, 2]])[0])`
},
{
  id: 440,
  title: 'ML K-Means Clustering',
  difficulty: 'Medium',
  topic: 'Machine Learning',
  description: 'Cluster data points into three groups using K-Means.',
  example: 'Output: Cluster labels',
  starter: `from sklearn.cluster import KMeans

X = [[1, 2], [2, 3], [8, 8], [9, 10], [15, 15]]

model = KMeans(n_clusters=3, random_state=42, n_init=10)
model.fit(X)

print(model.labels_)`
},
{
  id: 441,
  title: 'Deep Learning Perceptron',
  difficulty: 'Easy',
  topic: 'Deep Learning',
  description: 'Train a simple perceptron to classify sample data.',
  example: 'Output: Predicted class',
  starter: `from sklearn.linear_model import Perceptron

X = [[0, 0], [0, 1], [1, 0], [1, 1]]
y = [0, 0, 0, 1]

model = Perceptron(random_state=42)
model.fit(X, y)

print(model.predict([[1, 1]])[0])`
},
{
  id: 442,
  title: 'Deep Learning MLP Classifier',
  difficulty: 'Medium',
  topic: 'Deep Learning',
  description: 'Train a multilayer perceptron neural network.',
  example: 'Output: Predicted class',
  starter: `from sklearn.neural_network import MLPClassifier

X = [[0, 0], [0, 1], [1, 0], [1, 1]]
y = [0, 1, 1, 0]

model = MLPClassifier(
    hidden_layer_sizes=(8,),
    max_iter=3000,
    random_state=42
)

model.fit(X, y)
print(model.predict([[0, 0]])[0])`
},
{
  id: 443,
  title: 'Deep Learning Activation Functions',
  difficulty: 'Easy',
  topic: 'Deep Learning',
  description: 'Calculate ReLU activation values for a list of numbers.',
  example: 'Output:\n[0, 0, 2, 5]',
  starter: `import numpy as np

values = np.array([-3, -1, 2, 5])
relu = np.maximum(0, values)

print(relu.tolist())`
},
{
  id: 444,
  title: 'Deep Learning Sigmoid Function',
  difficulty: 'Easy',
  topic: 'Deep Learning',
  description: 'Implement the sigmoid activation function using NumPy.',
  example: 'Output: Sigmoid values',
  starter: `import numpy as np

x = np.array([-2, 0, 2])
sigmoid = 1 / (1 + np.exp(-x))

print(np.round(sigmoid, 3))`
},
{
  id: 445,
  title: 'Deep Learning Softmax Function',
  difficulty: 'Medium',
  topic: 'Deep Learning',
  description: 'Implement a numerically stable softmax function.',
  example: 'Output: Probabilities adding up to 1',
  starter: `import numpy as np

scores = np.array([2.0, 1.0, 0.1])
exp_scores = np.exp(scores - np.max(scores))
probabilities = exp_scores / np.sum(exp_scores)

print(np.round(probabilities, 3))
print("Sum:", round(np.sum(probabilities), 3))`
},
{
  id: 446,
  title: 'Deep Learning Loss Function',
  difficulty: 'Medium',
  topic: 'Deep Learning',
  description: 'Calculate mean squared error between actual and predicted values.',
  example: 'Output:\nLoss: 1.0',
  starter: `import numpy as np

actual = np.array([1, 2, 3])
predicted = np.array([2, 2, 4])

loss = np.mean((actual - predicted) ** 2)
print("Loss:", loss)`
},
{
  id: 447,
  title: 'Deep Learning Gradient Descent',
  difficulty: 'Medium',
  topic: 'Deep Learning',
  description: 'Use gradient descent to minimize a simple quadratic function.',
  example: 'Output: Updated parameter value',
  starter: `x = 10.0
learning_rate = 0.1

for _ in range(50):
    gradient = 2 * x
    x = x - learning_rate * gradient

print(round(x, 4))`
},
{
  id: 448,
  title: 'Deep Learning Tensor Operations',
  difficulty: 'Easy',
  topic: 'Deep Learning',
  description: 'Create a PyTorch tensor and calculate its sum.',
  example: 'Output:\ntensor(10)',
  starter: `import torch

tensor = torch.tensor([1, 2, 3, 4])
print(tensor.sum())`
},
{
  id: 449,
  title: 'Deep Learning Neural Network',
  difficulty: 'Medium',
  topic: 'Deep Learning',
  description: 'Build a simple neural network using PyTorch layers.',
  example: 'Output: Tensor with two predictions',
  starter: `import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(3, 5),
    nn.ReLU(),
    nn.Linear(5, 2)
)

inputs = torch.tensor([[1.0, 2.0, 3.0]])
output = model(inputs)

print(output.shape)`
},
{
  id: 450,
  title: 'Deep Learning Model Training',
  difficulty: 'Medium',
  topic: 'Deep Learning',
  description: 'Train a simple PyTorch model for one optimization step.',
  example: 'Output: Training loss',
  starter: `import torch
import torch.nn as nn

model = nn.Linear(1, 1)
optimizer = torch.optim.SGD(model.parameters(), lr=0.01)
loss_fn = nn.MSELoss()

x = torch.tensor([[1.0], [2.0], [3.0]])
y = torch.tensor([[2.0], [4.0], [6.0]])

optimizer.zero_grad()
predictions = model(x)
loss = loss_fn(predictions, y)
loss.backward()
optimizer.step()

print("Training loss:", round(loss.item(), 4))`
},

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

    ,
    {
      id: 502,
      title: 'MATLAB Vector Operations',
      difficulty: 'Easy',
      topic: 'MATLAB',
      description: 'Create a vector and calculate its sum and average.',
      example: 'Sum: 15\nAverage: 3',
      starter: `values = [1 2 3 4 5];

fprintf('Sum: %d\\n', sum(values));
fprintf('Average: %.2f\\n', mean(values));`
    },
    {
      id: 503,
      title: 'MATLAB Matrix Creation',
      difficulty: 'Easy',
      topic: 'MATLAB',
      description: 'Create a 2x2 matrix and display its elements.',
      example: '1 2\n3 4',
      starter: `A = [1 2; 3 4];

disp(A);`
    },
    {
      id: 504,
      title: 'MATLAB Matrix Transpose',
      difficulty: 'Easy',
      topic: 'MATLAB',
      description: 'Calculate and display the transpose of a matrix.',
      example: '1 3\n2 4',
      starter: `A = [1 2; 3 4];

B = A';

disp(B);`
    },
    {
      id: 505,
      title: 'MATLAB Matrix Determinant',
      difficulty: 'Medium',
      topic: 'MATLAB',
      description: 'Calculate the determinant of a 2x2 matrix.',
      example: 'Determinant: -2',
      starter: `A = [1 2; 3 4];

d = det(A);

fprintf('Determinant: %d\\n', d);`
    },
    {
      id: 506,
      title: 'MATLAB Matrix Inverse',
      difficulty: 'Medium',
      topic: 'MATLAB',
      description: 'Calculate the inverse of a nonsingular matrix.',
      example: 'Display the inverse matrix.',
      starter: `A = [2 1; 1 1];

B = inv(A);

disp(B);`
    },
    {
      id: 507,
      title: 'MATLAB Polynomial Roots',
      difficulty: 'Medium',
      topic: 'MATLAB',
      description: 'Find the roots of a quadratic polynomial.',
      example: 'Roots: -1 and -2',
      starter: `coefficients = [1 3 2];

r = roots(coefficients);

disp(r);`
    },
    {
      id: 508,
      title: 'MATLAB Plot a Cosine Wave',
      difficulty: 'Easy',
      topic: 'MATLAB',
      description: 'Generate and plot a cosine wave between 0 and 2*pi.',
      example: 'A cosine wave plot.',
      starter: `t = 0:0.01:2*pi;

signal = cos(t);

plot(t, signal);
xlabel('Time');
ylabel('Amplitude');
title('Cosine Wave');
grid on;`
    },
    {
      id: 509,
      title: 'MATLAB Numerical Integration',
      difficulty: 'Medium',
      topic: 'MATLAB',
      description: 'Estimate the integral of a sine wave using numerical integration.',
      example: 'Integral approximately: 2',
      starter: `t = 0:0.01:pi;
signal = sin(t);

result = trapz(t, signal);

fprintf('Integral: %.4f\\n', result);`
    },
    {
      id: 510,
      title: 'MATLAB Solve Linear Equations',
      difficulty: 'Medium',
      topic: 'MATLAB',
      description: 'Solve a system of two linear equations using matrix division.',
      example: 'x = 2\ny = 1',
      starter: `A = [2 1; 1 3];
b = [5; 5];

solution = A \\ b;

fprintf('x = %.2f\\n', solution(1));
fprintf('y = %.2f\\n', solution(2));`
    },
    {
      id: 511,
      title: 'MATLAB Statistical Analysis',
      difficulty: 'Medium',
      topic: 'MATLAB',
      description: 'Calculate mean, median and standard deviation of a dataset.',
      example: 'Mean: 3\nMedian: 3',
      starter: `data = [1 2 3 4 5];

fprintf('Mean: %.2f\\n', mean(data));
fprintf('Median: %.2f\\n', median(data));
fprintf('Std: %.2f\\n', std(data));`
    },

        {
      id: 512,
      title: 'Octave Vector Statistics',
      difficulty: 'Easy',
      topic: 'GNU Octave',
      description: 'Calculate the sum, minimum and maximum of a vector.',
      example: 'Sum: 15\nMinimum: 1\nMaximum: 5',
      starter: `values = [1 2 3 4 5];

fprintf('Sum: %d\\n', sum(values));
fprintf('Minimum: %d\\n', min(values));
fprintf('Maximum: %d\\n', max(values));`
    },
    {
      id: 513,
      title: 'Octave Matrix Addition',
      difficulty: 'Easy',
      topic: 'GNU Octave',
      description: 'Add two matrices and display the result.',
      example: '6 8\n10 12',
      starter: `A = [1 2; 3 4];
B = [5 6; 7 8];

C = A + B;

disp(C);`
    },
    {
      id: 514,
      title: 'Octave Matrix Multiplication',
      difficulty: 'Medium',
      topic: 'GNU Octave',
      description: 'Multiply two compatible matrices.',
      example: '19 22\n43 50',
      starter: `A = [1 2; 3 4];
B = [5 6; 7 8];

C = A * B;

disp(C);`
    },
    {
      id: 515,
      title: 'Octave Matrix Trace',
      difficulty: 'Easy',
      topic: 'GNU Octave',
      description: 'Calculate the sum of diagonal elements of a square matrix.',
      example: 'Trace: 5',
      starter: `A = [1 2; 3 4];

result = trace(A);

fprintf('Trace: %d\\n', result);`
    },
    {
      id: 516,
      title: 'Octave Eigenvalues',
      difficulty: 'Medium',
      topic: 'GNU Octave',
      description: 'Calculate eigenvalues of a square matrix.',
      example: 'Display eigenvalues.',
      starter: `A = [2 0; 0 3];

values = eig(A);

disp(values);`
    },
    {
      id: 517,
      title: 'Octave Polynomial Evaluation',
      difficulty: 'Medium',
      topic: 'GNU Octave',
      description: 'Evaluate a polynomial at a given input value.',
      example: 'Result: 17',
      starter: `p = [2 3 1];
x = 2;

result = polyval(p, x);

fprintf('Result: %.2f\\n', result);`
    },
    {
      id: 518,
      title: 'Octave Generate Random Data',
      difficulty: 'Easy',
      topic: 'GNU Octave',
      description: 'Generate five random values between zero and one.',
      example: 'Display five random values.',
      starter: `values = rand(1, 5);

disp(values);`
    },
    {
      id: 519,
      title: 'Octave Numerical Differentiation',
      difficulty: 'Medium',
      topic: 'GNU Octave',
      description: 'Estimate the derivative of a sampled quadratic function.',
      example: 'Approximate derivative values.',
      starter: `x = 0:0.1:2;
y = x.^2;

derivative = diff(y) ./ diff(x);

disp(derivative);`
    },
    {
      id: 520,
      title: 'Octave Solve Linear System',
      difficulty: 'Medium',
      topic: 'GNU Octave',
      description: 'Solve two simultaneous linear equations using matrix division.',
      example: 'x = 2\ny = 1',
      starter: `A = [2 1; 1 3];
b = [5; 5];

solution = A \\ b;

disp(solution);`
    },
    {
      id: 521,
      title: 'Octave Plot a Sine Wave',
      difficulty: 'Easy',
      topic: 'GNU Octave',
      description: 'Generate and plot a sine wave with labeled axes.',
      example: 'A labeled sine wave plot.',
      starter: `t = 0:0.01:2*pi;
y = sin(t);

plot(t, y);
xlabel('Time');
ylabel('Amplitude');
title('Sine Wave');
grid on;`
    },

        {
      id: 522,
      title: 'Generate a Discrete Signal',
      difficulty: 'Easy',
      topic: 'Signal Processing',
      description: 'Generate a discrete unit step signal.',
      example: '0 0 0 1 1 1 1',
      starter: `n = -3:3;
x = (n >= 0);

disp(x);`
    },
    {
      id: 523,
      title: 'Unit Impulse Signal',
      difficulty: 'Easy',
      topic: 'Signal Processing',
      description: 'Generate a discrete unit impulse signal at n = 0.',
      example: '0 0 0 1 0 0 0',
      starter: `n = -3:3;
x = (n == 0);

disp(x);`
    },
    {
      id: 524,
      title: 'Signal Addition',
      difficulty: 'Easy',
      topic: 'Signal Processing',
      description: 'Add two discrete signals element by element.',
      example: '5 7 9 11',
      starter: `x = [1 2 3 4];
y = [4 5 6 7];

z = x + y;

disp(z);`
    },
    {
      id: 525,
      title: 'Signal Multiplication',
      difficulty: 'Easy',
      topic: 'Signal Processing',
      description: 'Multiply two discrete signals element by element.',
      example: '4 10 18 28',
      starter: `x = [1 2 3 4];
y = [4 5 6 7];

z = x .* y;

disp(z);`
    },
    {
      id: 526,
      title: 'Signal Energy Calculation',
      difficulty: 'Medium',
      topic: 'Signal Processing',
      description: 'Calculate the energy of a finite discrete signal.',
      example: 'Energy: 30',
      starter: `x = [1 2 3 4];

energy = sum(abs(x).^2);

fprintf('Energy: %d\\n', energy);`
    },
    {
      id: 527,
      title: 'Signal Power Calculation',
      difficulty: 'Medium',
      topic: 'Signal Processing',
      description: 'Calculate the average power of a finite signal.',
      example: 'Power: 7.50',
      starter: `x = [1 2 3 4];

power = mean(abs(x).^2);

fprintf('Power: %.2f\\n', power);`
    },
    {
      id: 528,
      title: 'Signal Time Shifting',
      difficulty: 'Medium',
      topic: 'Signal Processing',
      description: 'Create a delayed discrete signal using an index shift.',
      example: 'Delayed signal values.',
      starter: `n = 0:5;
x = [1 2 3 4 5 6];

delay = 2;
n_delayed = n + delay;

disp(n_delayed);
disp(x);`
    },
    {
      id: 529,
      title: 'Signal Convolution',
      difficulty: 'Medium',
      topic: 'Signal Processing',
      description: 'Calculate the linear convolution of two discrete signals.',
      example: '4 11 6',
      starter: `x = [1 2];
h = [4 3];

y = conv(x, h);

disp(y);`
    },
    {
      id: 530,
      title: 'Signal Autocorrelation',
      difficulty: 'Hard',
      topic: 'Signal Processing',
      description: 'Calculate the autocorrelation of a discrete signal.',
      example: 'Display autocorrelation values.',
      starter: `x = [1 2 1];

r = xcorr(x);

disp(r);`
    },
    {
      id: 531,
      title: 'Signal Frequency Analysis',
      difficulty: 'Hard',
      topic: 'Signal Processing',
      description: 'Calculate and display the magnitude of the FFT of a sampled signal.',
      example: 'Display FFT magnitude values.',
      starter: `Fs = 100;
t = 0:1/Fs:1-1/Fs;

x = sin(2*pi*10*t);

X = fft(x);

magnitude = abs(X);

disp(magnitude);`
    },

        {
      id: 532,
      title: 'First Order System Response',
      difficulty: 'Easy',
      topic: 'Control Systems',
      description: 'Calculate the step response of a first-order system.',
      example: 'Response starts at zero and approaches one.',
      starter: `t = 0:0.1:5;
tau = 1;

y = 1 - exp(-t/tau);

fprintf('Initial: %.2f\\n', y(1));
fprintf('Final: %.2f\\n', y(end));`
    },
    {
      id: 533,
      title: 'Second Order System Parameters',
      difficulty: 'Medium',
      topic: 'Control Systems',
      description: 'Calculate the natural frequency and damping ratio of a second-order system.',
      example: 'Natural frequency: 2.00\nDamping ratio: 0.50',
      starter: `wn = 2;
zeta = 0.5;

fprintf('Natural frequency: %.2f\\n', wn);
fprintf('Damping ratio: %.2f\\n', zeta);`
    },
    {
      id: 534,
      title: 'Calculate System Poles',
      difficulty: 'Medium',
      topic: 'Control Systems',
      description: 'Find the poles of a transfer function denominator.',
      example: 'Poles: -1 and -2',
      starter: `den = [1 3 2];

poles = roots(den);

disp(poles);`
    },
    {
      id: 535,
      title: 'Calculate System Stability',
      difficulty: 'Medium',
      topic: 'Control Systems',
      description: 'Check whether all system poles have negative real parts.',
      example: 'System is Stable',
      starter: `poles = [-1 -2 -3];

if all(real(poles) < 0)
    disp('System is Stable');
else
    disp('System is Unstable');
end`
    },
    {
      id: 536,
      title: 'Calculate DC Gain',
      difficulty: 'Medium',
      topic: 'Control Systems',
      description: 'Calculate the DC gain of a transfer function using its coefficients.',
      example: 'DC Gain: 2.00',
      starter: `num = [2];
den = [1 3 2];

gain = polyval(num, 0) / polyval(den, 0);

fprintf('DC Gain: %.2f\\n', gain);`
    },
    {
      id: 537,
      title: 'Proportional Controller',
      difficulty: 'Easy',
      topic: 'Control Systems',
      description: 'Calculate the control output using a proportional controller.',
      example: 'Control Output: 10.00',
      starter: `Kp = 2;
reference = 10;
feedback = 5;

error = reference - feedback;
control = Kp * error;

fprintf('Control Output: %.2f\\n', control);`
    },
    {
      id: 538,
      title: 'Integral Controller',
      difficulty: 'Medium',
      topic: 'Control Systems',
      description: 'Estimate the integral controller output using sampled error values.',
      example: 'Integral Output: 3.00',
      starter: `Ki = 2;
error = [1 1 1];
dt = 0.5;

integral_error = sum(error) * dt;
control = Ki * integral_error;

fprintf('Integral Output: %.2f\\n', control);`
    },
    {
      id: 539,
      title: 'Derivative Controller',
      difficulty: 'Medium',
      topic: 'Control Systems',
      description: 'Estimate the derivative controller output from two error samples.',
      example: 'Derivative Output: 4.00',
      starter: `Kd = 2;
e1 = 3;
e2 = 1;
dt = 1;

derivative = (e1 - e2) / dt;
control = Kd * derivative;

fprintf('Derivative Output: %.2f\\n', control);`
    },
    {
      id: 540,
      title: 'PID Controller Output',
      difficulty: 'Hard',
      topic: 'Control Systems',
      description: 'Calculate the combined PID controller output from proportional, integral and derivative terms.',
      example: 'PID Output: 10.00',
      starter: `Kp = 2;
Ki = 1;
Kd = 0.5;

error = 2;
integral_error = 3;
derivative_error = 2;

output = Kp*error + Ki*integral_error + Kd*derivative_error;

fprintf('PID Output: %.2f\\n', output);`
    },
    {
      id: 541,
      title: 'Feedback Error Calculation',
      difficulty: 'Easy',
      topic: 'Control Systems',
      description: 'Calculate the difference between reference and measured output.',
      example: 'Error: 2.00',
      starter: `reference = 10;
measured = 8;

error = reference - measured;

fprintf('Error: %.2f\\n', error);`
    },

        {
      id: 542,
      title: 'DSP Sampling Frequency',
      difficulty: 'Easy',
      topic: 'DSP',
      description: 'Generate a sampled sine wave using a specified sampling frequency.',
      example: 'Samples: 100',
      starter: `Fs = 100;
t = 0:1/Fs:1-1/Fs;

x = sin(2*pi*5*t);

fprintf('Samples: %d\\n', length(x));`
    },
    {
      id: 543,
      title: 'DSP Nyquist Rate',
      difficulty: 'Easy',
      topic: 'DSP',
      description: 'Calculate the minimum Nyquist sampling rate for a given signal frequency.',
      example: 'Nyquist Rate: 200 Hz',
      starter: `frequency = 100;

nyquist_rate = 2 * frequency;

fprintf('Nyquist Rate: %d Hz\\n', nyquist_rate);`
    },
    {
      id: 544,
      title: 'DSP Discrete Fourier Transform',
      difficulty: 'Medium',
      topic: 'DSP',
      description: 'Calculate the DFT of a discrete signal using FFT.',
      example: 'Display DFT coefficients.',
      starter: `x = [1 2 3 4];

X = fft(x);

disp(X);`
    },
    {
      id: 545,
      title: 'DSP Magnitude Spectrum',
      difficulty: 'Medium',
      topic: 'DSP',
      description: 'Calculate the magnitude spectrum of a discrete signal.',
      example: 'Display magnitude spectrum.',
      starter: `x = [1 2 3 4];

X = fft(x);
magnitude = abs(X);

disp(magnitude);`
    },
    {
      id: 546,
      title: 'DSP Phase Spectrum',
      difficulty: 'Medium',
      topic: 'DSP',
      description: 'Calculate the phase spectrum of a discrete signal.',
      example: 'Display phase values in radians.',
      starter: `x = [1 2 3 4];

X = fft(x);
phase = angle(X);

disp(phase);`
    },
    {
      id: 547,
      title: 'DSP Moving Average Filter',
      difficulty: 'Medium',
      topic: 'DSP',
      description: 'Apply a three-sample moving average filter to smooth a signal.',
      example: 'Display filtered signal.',
      starter: `x = [2 4 6 8 10];

b = ones(1,3) / 3;

y = filter(b, 1, x);

disp(y);`
    },
    {
      id: 548,
      title: 'DSP Low-Pass FIR Filter',
      difficulty: 'Hard',
      topic: 'DSP',
      description: 'Design a simple low-pass FIR filter using a windowed sinc function.',
      example: 'Display FIR filter coefficients.',
      starter: `N = 10;
fc = 0.2;

n = -N/2:N/2;
h = 2*fc*sinc(2*fc*n);

window = hamming(length(n))';
h = h .* window;

disp(h);`
    },
    {
      id: 549,
      title: 'DSP Signal Decimation',
      difficulty: 'Medium',
      topic: 'DSP',
      description: 'Downsample a discrete signal by selecting every second sample.',
      example: '2 4 6',
      starter: `x = [1 2 3 4 5 6];

y = x(1:2:end);

disp(y);`
    },
    {
      id: 550,
      title: 'DSP Signal Interpolation',
      difficulty: 'Medium',
      topic: 'DSP',
      description: 'Upsample a discrete signal by inserting zeros between samples.',
      example: '1 0 2 0 3 0',
      starter: `x = [1 2 3];

y = zeros(1, 2*length(x));

y(1:2:end) = x;

disp(y);`
    },
    {
      id: 551,
      title: 'DSP Signal-to-Noise Ratio',
      difficulty: 'Hard',
      topic: 'DSP',
      description: 'Calculate the signal-to-noise ratio in decibels.',
      example: 'SNR: 10.00 dB',
      starter: `signal = [2 2 2 2];
noise = [1 1 1 1];

signal_power = mean(signal.^2);
noise_power = mean(noise.^2);

snr_db = 10 * log10(signal_power / noise_power);

fprintf('SNR: %.2f dB\\n', snr_db);`
    },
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
    },

        ,
    {
      id: 602,
      title: 'ROS Node Concept',
      difficulty: 'Easy',
      topic: 'ROS',
      description: 'Create a simple Python program representing a ROS node that prints a startup message.',
      example: 'ROS node started',
      starter: `node_name = "robot_controller"

print("ROS node started")
print("Node:", node_name)`
    },
    {
      id: 603,
      title: 'ROS Publisher Concept',
      difficulty: 'Easy',
      topic: 'ROS',
      description: 'Simulate publishing a movement command to a robot topic.',
      example: 'Published: move_forward',
      starter: `topic = "/robot/command"
message = "move_forward"

print("Topic:", topic)
print("Published:", message)`
    },
    {
      id: 604,
      title: 'ROS Subscriber Concept',
      difficulty: 'Easy',
      topic: 'ROS',
      description: 'Simulate receiving a message from a robot sensor topic.',
      example: 'Received: obstacle_detected',
      starter: `topic = "/robot/sensor"
message = "obstacle_detected"

print("Subscribed to:", topic)
print("Received:", message)`
    },
    {
      id: 605,
      title: 'ROS Topic Communication',
      difficulty: 'Medium',
      topic: 'ROS',
      description: 'Represent communication between two ROS nodes using a shared topic.',
      example: 'Controller -> /robot/status -> Monitor',
      starter: `publisher = "controller"
topic = "/robot/status"
subscriber = "monitor"

print(publisher, "->", topic, "->", subscriber)`
    },
    {
      id: 606,
      title: 'ROS Robot Velocity',
      difficulty: 'Medium',
      topic: 'ROS',
      description: 'Represent linear and angular velocity commands for a mobile robot.',
      example: 'Linear: 0.5\nAngular: 0.2',
      starter: `linear_velocity = 0.5
angular_velocity = 0.2

print("Linear:", linear_velocity)
print("Angular:", angular_velocity)`
    },
    {
      id: 607,
      title: 'ROS Sensor Data Processing',
      difficulty: 'Medium',
      topic: 'ROS',
      description: 'Process simulated distance sensor readings and detect an obstacle.',
      example: 'Obstacle detected',
      starter: `distance = 0.25
threshold = 0.5

if distance < threshold:
    print("Obstacle detected")
else:
    print("Path is clear")`
    },
    {
      id: 608,
      title: 'ROS Parameter Configuration',
      difficulty: 'Easy',
      topic: 'ROS',
      description: 'Create a simulated configuration for robot speed and wheel radius.',
      example: 'Speed: 0.5\nWheel radius: 0.1',
      starter: `parameters = {
    "speed": 0.5,
    "wheel_radius": 0.1
}

for name, value in parameters.items():
    print(name, ":", value)`
    },
    {
      id: 609,
      title: 'ROS Coordinate Transformation',
      difficulty: 'Hard',
      topic: 'ROS',
      description: 'Transform a 2D point using a translation offset.',
      example: 'New X: 4\nNew Y: 6',
      starter: `x = 2
y = 3

offset_x = 2
offset_y = 3

new_x = x + offset_x
new_y = y + offset_y

print("New X:", new_x)
print("New Y:", new_y)`
    },
    {
      id: 610,
      title: 'ROS Navigation Goal',
      difficulty: 'Medium',
      topic: 'ROS',
      description: 'Represent a navigation goal using target X and Y coordinates.',
      example: 'Navigation goal: (5, 8)',
      starter: `goal_x = 5
goal_y = 8

print("Navigation goal:", (goal_x, goal_y))`
    },
    {
      id: 611,
      title: 'ROS Robot Status Monitor',
      difficulty: 'Medium',
      topic: 'ROS',
      description: 'Check simulated robot battery and connection status.',
      example: 'Robot status: Ready',
      starter: `battery = 85
connected = True

if battery > 20 and connected:
    print("Robot status: Ready")
else:
    print("Robot status: Check required")`
    },

        {
      id: 612,
      title: 'Robot Turn Left',
      difficulty: 'Easy',
      topic: 'Python Robotics',
      description: 'Create a function that simulates a robot turning left.',
      example: 'Robot turning left',
      starter: `def turn_left():
    print("Robot turning left")

turn_left()`
    },
    {
      id: 613,
      title: 'Robot Turn Right',
      difficulty: 'Easy',
      topic: 'Python Robotics',
      description: 'Create a function that simulates a robot turning right.',
      example: 'Robot turning right',
      starter: `def turn_right():
    print("Robot turning right")

turn_right()`
    },
    {
      id: 614,
      title: 'Robot Move Backward',
      difficulty: 'Easy',
      topic: 'Python Robotics',
      description: 'Simulate a robot moving backward.',
      example: 'Robot moving backward',
      starter: `def move_backward():
    print("Robot moving backward")

move_backward()`
    },
    {
      id: 615,
      title: 'Robot Distance Calculation',
      difficulty: 'Medium',
      topic: 'Python Robotics',
      description: 'Calculate the distance travelled using speed and time.',
      example: 'Distance: 20',
      starter: `speed = 5
time = 4

distance = speed * time

print("Distance:", distance)`
    },
    {
      id: 616,
      title: 'Robot Obstacle Avoidance',
      difficulty: 'Medium',
      topic: 'Python Robotics',
      description: 'Make a robot stop when an obstacle is detected.',
      example: 'Obstacle detected - Stop robot',
      starter: `obstacle_detected = True

if obstacle_detected:
    print("Obstacle detected - Stop robot")
else:
    print("Move forward")`
    },
    {
      id: 617,
      title: 'Robot Battery Monitoring',
      difficulty: 'Easy',
      topic: 'Python Robotics',
      description: 'Check battery level and display a warning when it is low.',
      example: 'Battery level: Low',
      starter: `battery = 15

if battery < 20:
    print("Battery level: Low")
else:
    print("Battery level: Normal")`
    },
    {
      id: 618,
      title: 'Robot Path Coordinates',
      difficulty: 'Medium',
      topic: 'Python Robotics',
      description: 'Store and display a sequence of robot path coordinates.',
      example: 'Point: (2, 3)',
      starter: `path = [(0, 0), (1, 2), (2, 3)]

for point in path:
    print("Point:", point)`
    },
    {
      id: 619,
      title: 'Robot Speed Control',
      difficulty: 'Medium',
      topic: 'Python Robotics',
      description: 'Set robot speed based on a requested speed value.',
      example: 'Robot speed: 50',
      starter: `requested_speed = 50

speed = max(0, min(requested_speed, 100))

print("Robot speed:", speed)`
    },
    {
      id: 620,
      title: 'Robot Movement Sequence',
      difficulty: 'Medium',
      topic: 'Python Robotics',
      description: 'Execute a sequence of simulated robot movement commands.',
      example: 'Forward\nLeft\nForward',
      starter: `commands = ["Forward", "Left", "Forward"]

for command in commands:
    print(command)`
    },
    {
      id: 621,
      title: 'Robot Position Tracking',
      difficulty: 'Hard',
      topic: 'Python Robotics',
      description: 'Track a robot position after a sequence of movement commands.',
      example: 'Final position: (2, 1)',
      starter: `x = 0
y = 0

commands = ["RIGHT", "RIGHT", "UP"]

for command in commands:
    if command == "RIGHT":
        x += 1
    elif command == "LEFT":
        x -= 1
    elif command == "UP":
        y += 1
    elif command == "DOWN":
        y -= 1

print("Final position:", (x, y))`
    },

        {
      id: 622,
      title: 'PLC Start Motor',
      difficulty: 'Easy',
      topic: 'PLC',
      description: 'Simulate starting a motor when the start button is pressed.',
      example: 'Motor: ON',
      starter: `start_button = True
motor = False

if start_button:
    motor = True

print("Motor:", "ON" if motor else "OFF")`
    },
    {
      id: 623,
      title: 'PLC Stop Motor',
      difficulty: 'Easy',
      topic: 'PLC',
      description: 'Stop a motor when the stop button is pressed.',
      example: 'Motor: OFF',
      starter: `motor = True
stop_button = True

if stop_button:
    motor = False

print("Motor:", "ON" if motor else "OFF")`
    },
    {
      id: 624,
      title: 'PLC AND Logic',
      difficulty: 'Easy',
      topic: 'PLC',
      description: 'Turn on an output only when both input switches are ON.',
      example: 'Output: ON',
      starter: `switch_a = True
switch_b = True

output = switch_a and switch_b

print("Output:", "ON" if output else "OFF")`
    },
    {
      id: 625,
      title: 'PLC OR Logic',
      difficulty: 'Easy',
      topic: 'PLC',
      description: 'Turn on an output when at least one input switch is ON.',
      example: 'Output: ON',
      starter: `switch_a = False
switch_b = True

output = switch_a or switch_b

print("Output:", "ON" if output else "OFF")`
    },
    {
      id: 626,
      title: 'PLC Emergency Stop',
      difficulty: 'Medium',
      topic: 'PLC',
      description: 'Simulate an emergency stop that overrides the motor command.',
      example: 'Emergency Stop: ACTIVE\nMotor: OFF',
      starter: `start_button = True
emergency_stop = True

motor = start_button and not emergency_stop

print("Emergency Stop:", "ACTIVE" if emergency_stop else "INACTIVE")
print("Motor:", "ON" if motor else "OFF")`
    },
    {
      id: 627,
      title: 'PLC Traffic Light',
      difficulty: 'Medium',
      topic: 'PLC',
      description: 'Display traffic light outputs based on a selected state.',
      example: 'Red: OFF\nYellow: ON\nGreen: OFF',
      starter: `state = "YELLOW"

red = state == "RED"
yellow = state == "YELLOW"
green = state == "GREEN"

print("Red:", "ON" if red else "OFF")
print("Yellow:", "ON" if yellow else "OFF")
print("Green:", "ON" if green else "OFF")`
    },
    {
      id: 628,
      title: 'PLC Tank Level Control',
      difficulty: 'Medium',
      topic: 'PLC',
      description: 'Control a simulated water pump based on tank level.',
      example: 'Pump: ON',
      starter: `tank_level = 20
minimum_level = 30

pump = tank_level < minimum_level

print("Pump:", "ON" if pump else "OFF")`
    },
    {
      id: 629,
      title: 'PLC Conveyor Control',
      difficulty: 'Medium',
      topic: 'PLC',
      description: 'Start a conveyor when the system is enabled and no object is blocking it.',
      example: 'Conveyor: ON',
      starter: `system_enabled = True
object_detected = False

conveyor = system_enabled and not object_detected

print("Conveyor:", "ON" if conveyor else "OFF")`
    },
    {
      id: 630,
      title: 'PLC Counter Simulation',
      difficulty: 'Medium',
      topic: 'PLC',
      description: 'Count objects passing a simulated sensor.',
      example: 'Object count: 3',
      starter: `sensor_events = [True, True, False, True]
count = 0

for event in sensor_events:
    if event:
        count += 1

print("Object count:", count)`
    },
    {
      id: 631,
      title: 'PLC Temperature Alarm',
      difficulty: 'Hard',
      topic: 'PLC',
      description: 'Activate an alarm when temperature exceeds the safety threshold.',
      example: 'Temperature Alarm: ACTIVE',
      starter: `temperature = 85
limit = 75

alarm = temperature > limit

print("Temperature Alarm:", "ACTIVE" if alarm else "OFF")`
    },

        {
      id: 632,
      title: 'Structured Text Variable Declaration',
      difficulty: 'Easy',
      topic: 'Structured Text',
      description: 'Declare an integer variable and display its value.',
      example: 'Counter: 10',
      starter: `VAR
    Counter : INT := 10;
END_VAR

(* Display Counter value using your ST environment *)`
    },
    {
      id: 633,
      title: 'Structured Text IF Condition',
      difficulty: 'Easy',
      topic: 'Structured Text',
      description: 'Turn on a motor output when the start input is TRUE.',
      example: 'Motor: TRUE',
      starter: `VAR
    StartButton : BOOL := TRUE;
    Motor : BOOL := FALSE;
END_VAR

IF StartButton THEN
    Motor := TRUE;
ELSE
    Motor := FALSE;
END_IF`
    },
    {
      id: 634,
      title: 'Structured Text AND Logic',
      difficulty: 'Easy',
      topic: 'Structured Text',
      description: 'Activate an output only when both inputs are TRUE.',
      example: 'Output: TRUE',
      starter: `VAR
    InputA : BOOL := TRUE;
    InputB : BOOL := TRUE;
    Output : BOOL;
END_VAR

Output := InputA AND InputB;`
    },
    {
      id: 635,
      title: 'Structured Text OR Logic',
      difficulty: 'Easy',
      topic: 'Structured Text',
      description: 'Activate an output when either input is TRUE.',
      example: 'Output: TRUE',
      starter: `VAR
    InputA : BOOL := FALSE;
    InputB : BOOL := TRUE;
    Output : BOOL;
END_VAR

Output := InputA OR InputB;`
    },
    {
      id: 636,
      title: 'Structured Text Motor Interlock',
      difficulty: 'Medium',
      topic: 'Structured Text',
      description: 'Allow motor operation only when the emergency stop is inactive.',
      example: 'Motor: TRUE',
      starter: `VAR
    StartButton : BOOL := TRUE;
    EmergencyStop : BOOL := FALSE;
    Motor : BOOL;
END_VAR

Motor := StartButton AND NOT EmergencyStop;`
    },
    {
      id: 637,
      title: 'Structured Text FOR Loop',
      difficulty: 'Medium',
      topic: 'Structured Text',
      description: 'Use a FOR loop to calculate the sum of numbers from 1 to 5.',
      example: 'Sum: 15',
      starter: `VAR
    i : INT;
    Total : INT := 0;
END_VAR

FOR i := 1 TO 5 DO
    Total := Total + i;
END_FOR`
    },
    {
      id: 638,
      title: 'Structured Text WHILE Loop',
      difficulty: 'Medium',
      topic: 'Structured Text',
      description: 'Use a WHILE loop to count from 1 to 5.',
      example: 'Counter: 5',
      starter: `VAR
    Counter : INT := 0;
END_VAR

WHILE Counter < 5 DO
    Counter := Counter + 1;
END_WHILE`
    },
    {
      id: 639,
      title: 'Structured Text CASE Statement',
      difficulty: 'Medium',
      topic: 'Structured Text',
      description: 'Control traffic light outputs using a CASE statement.',
      example: 'Yellow light: TRUE',
      starter: `VAR
    State : INT := 2;
    Red : BOOL;
    Yellow : BOOL;
    Green : BOOL;
END_VAR

Red := FALSE;
Yellow := FALSE;
Green := FALSE;

CASE State OF
    1: Red := TRUE;
    2: Yellow := TRUE;
    3: Green := TRUE;
END_CASE`
    },
    {
      id: 640,
      title: 'Structured Text Timer Concept',
      difficulty: 'Hard',
      topic: 'Structured Text',
      description: 'Configure a TON timer to activate an output after a delay.',
      example: 'Timer preset: T#5S',
      starter: `VAR
    Timer1 : TON;
    StartSignal : BOOL := TRUE;
    Output : BOOL;
END_VAR

Timer1(IN := StartSignal, PT := T#5S);
Output := Timer1.Q;`
    },
    {
      id: 641,
      title: 'Structured Text Counter Function',
      difficulty: 'Hard',
      topic: 'Structured Text',
      description: 'Configure a CTU counter to count input events up to a preset value.',
      example: 'Counter preset: 5',
      starter: `VAR
    Counter1 : CTU;
    CountPulse : BOOL;
    ResetCounter : BOOL := FALSE;
END_VAR

Counter1(CU := CountPulse, R := ResetCounter, PV := 5);`
    },


  ],

  prompt: [
    {
      id: 451,
      title: 'Write a Clear Prompt',
      difficulty: 'Easy',
      topic: 'Prompt Writing',
      description: 'Write a clear prompt asking an AI assistant to explain HTML in simple English.',
      example: 'Expected: A clear prompt with task, audience and output requirements.',
      starter: `prompt = """
Explain HTML in simple English for a beginner.
Give 3 examples and use short sentences.
"""

print(prompt)`
    },
    {
      id: 452,
      title: 'Specify Prompt Output Format',
      difficulty: 'Easy',
      topic: 'Prompt Writing',
      description: 'Write a prompt asking AI to explain JavaScript using exactly five bullet points.',
      example: 'Expected: Five concise bullet points.',
      starter: `prompt = """
Explain JavaScript using exactly five bullet points.
Keep each point beginner-friendly.
"""

print(prompt)`
    },
    {
      id: 453,
      title: 'Add Context to a Prompt',
      difficulty: 'Easy',
      topic: 'Prompt Writing',
      description: 'Create a prompt that gives AI context about a student learning Python.',
      example: 'Expected: A prompt that includes the student background and learning goal.',
      starter: `prompt = """
I am a beginner learning Python.
Explain variables with simple examples
and avoid advanced terminology.
"""

print(prompt)`
    },
    {
      id: 454,
      title: 'Set Prompt Constraints',
      difficulty: 'Easy',
      topic: 'Prompt Writing',
      description: 'Write a prompt asking AI to explain a topic in fewer than 100 words.',
      example: 'Expected: A prompt with a clear word limit.',
      starter: `prompt = """
Explain cloud computing in fewer than 100 words.
Use simple English.
"""

print(prompt)`
    },
    {
      id: 455,
      title: 'Create a Step-by-Step Prompt',
      difficulty: 'Easy',
      topic: 'Prompt Writing',
      description: 'Ask AI to explain how to create a simple HTML page step by step.',
      example: 'Expected: A prompt requesting numbered instructions.',
      starter: `prompt = """
Explain how to create a simple HTML page.
Give numbered steps with a small code example.
"""

print(prompt)`
    },
    {
      id: 456,
      title: 'Improve a Vague Prompt',
      difficulty: 'Medium',
      topic: 'Prompt Writing',
      description: 'Rewrite a vague request into a detailed prompt for learning CSS.',
      example: 'Expected: A prompt with a specific topic, audience and examples.',
      starter: `prompt = """
Teach CSS Flexbox to a beginner.
Explain its main properties and show
three small practical examples.
"""

print(prompt)`
    },
    {
      id: 457,
      title: 'Create a Comparison Prompt',
      difficulty: 'Easy',
      topic: 'Prompt Writing',
      description: 'Write a prompt asking AI to compare HTML and CSS in a table.',
      example: 'Expected: A prompt requesting a comparison table.',
      starter: `prompt = """
Compare HTML and CSS in a table.
Include purpose, features and examples.
"""

print(prompt)`
    },
    {
      id: 458,
      title: 'Create a Summary Prompt',
      difficulty: 'Easy',
      topic: 'Prompt Writing',
      description: 'Write a prompt asking AI to summarize a technical paragraph in three sentences.',
      example: 'Expected: A prompt with a three-sentence limit.',
      starter: `prompt = """
Summarize the given technical paragraph
in exactly three simple sentences.
"""

print(prompt)`
    },
    {
      id: 459,
      title: 'Create a Quiz Prompt',
      difficulty: 'Medium',
      topic: 'Prompt Writing',
      description: 'Ask AI to generate five beginner-level Python multiple-choice questions.',
      example: 'Expected: A prompt specifying five questions and answer choices.',
      starter: `prompt = """
Create five beginner-level Python MCQs.
Give four options for each question
and show the correct answer separately.
"""

print(prompt)`
    },
    {
      id: 460,
      title: 'Create a Code Review Prompt',
      difficulty: 'Medium',
      topic: 'Prompt Writing',
      description: 'Write a prompt asking AI to review Python code and identify errors.',
      example: 'Expected: A prompt requesting errors, explanations and corrections.',
      starter: `prompt = """
Review the Python code I provide.
Identify errors, explain each issue,
and suggest corrected code.
"""

print(prompt)`
    },

        {
      id: 461,
      title: 'Act as a Python Teacher',
      difficulty: 'Easy',
      topic: 'Role-Based Prompts',
      description: 'Create a prompt that asks AI to act as a Python teacher for beginners.',
      example: 'Expected: AI explains Python concepts with simple examples.',
      starter: `prompt = """
Act as a friendly Python teacher.
Teach variables to a beginner using
simple explanations and examples.
"""

print(prompt)`
    },
    {
      id: 462,
      title: 'Act as a Frontend Developer',
      difficulty: 'Easy',
      topic: 'Role-Based Prompts',
      description: 'Ask AI to act as a frontend developer and explain responsive web design.',
      example: 'Expected: Practical responsive design guidance.',
      starter: `prompt = """
Act as an experienced frontend developer.
Explain responsive web design and
show a simple HTML and CSS example.
"""

print(prompt)`
    },
    {
      id: 463,
      title: 'Act as a Code Reviewer',
      difficulty: 'Medium',
      topic: 'Role-Based Prompts',
      description: 'Create a prompt that assigns AI the role of a professional code reviewer.',
      example: 'Expected: Code quality feedback and improvement suggestions.',
      starter: `prompt = """
Act as a professional code reviewer.
Review my code for bugs, readability
and performance improvements.
"""

print(prompt)`
    },
    {
      id: 464,
      title: 'Act as a Database Expert',
      difficulty: 'Easy',
      topic: 'Role-Based Prompts',
      description: 'Ask AI to act as a database expert and explain SQL joins.',
      example: 'Expected: Simple explanations of SQL joins.',
      starter: `prompt = """
Act as a database expert.
Explain INNER JOIN and LEFT JOIN
with simple SQL examples.
"""

print(prompt)`
    },
    {
      id: 465,
      title: 'Act as an Interviewer',
      difficulty: 'Medium',
      topic: 'Role-Based Prompts',
      description: 'Create a prompt asking AI to conduct a beginner frontend interview.',
      example: 'Expected: One interview question at a time.',
      starter: `prompt = """
Act as a frontend technical interviewer.
Ask me beginner-level HTML and CSS
questions one at a time.
"""

print(prompt)`
    },
    {
      id: 466,
      title: 'Act as a Data Analyst',
      difficulty: 'Medium',
      topic: 'Role-Based Prompts',
      description: 'Ask AI to act as a data analyst and explain a dataset.',
      example: 'Expected: Dataset insights and observations.',
      starter: `prompt = """
Act as a data analyst.
Analyze the dataset I provide.
Identify trends and summarize key insights.
"""

print(prompt)`
    },
    {
      id: 467,
      title: 'Act as an Embedded Engineer',
      difficulty: 'Medium',
      topic: 'Role-Based Prompts',
      description: 'Ask AI to act as an embedded systems engineer and explain Arduino sensors.',
      example: 'Expected: Sensor explanation and practical examples.',
      starter: `prompt = """
Act as an embedded systems engineer.
Explain how an Arduino ultrasonic sensor
works with a simple code example.
"""

print(prompt)`
    },
    {
      id: 468,
      title: 'Act as a Cybersecurity Trainer',
      difficulty: 'Medium',
      topic: 'Role-Based Prompts',
      description: 'Ask AI to act as a cybersecurity trainer and explain password safety.',
      example: 'Expected: Safe password practices.',
      starter: `prompt = """
Act as a cybersecurity trainer.
Explain strong password practices
and safe account protection.
"""

print(prompt)`
    },
    {
      id: 469,
      title: 'Act as a Project Manager',
      difficulty: 'Medium',
      topic: 'Role-Based Prompts',
      description: 'Ask AI to act as a project manager and create a simple development plan.',
      example: 'Expected: A structured project plan.',
      starter: `prompt = """
Act as a software project manager.
Create a simple 4-week plan for
building a student portfolio website.
"""

print(prompt)`
    },
    {
      id: 470,
      title: 'Act as a Career Mentor',
      difficulty: 'Easy',
      topic: 'Role-Based Prompts',
      description: 'Ask AI to act as a career mentor and guide a fresher preparing for frontend jobs.',
      example: 'Expected: A beginner-friendly preparation roadmap.',
      starter: `prompt = """
Act as a career mentor.
Guide a fresher preparing for frontend jobs.
Include skills, projects and interview practice.
"""

print(prompt)`
    },

        {
      id: 471,
      title: 'Basic Zero-Shot Prompt',
      difficulty: 'Easy',
      topic: 'Zero-Shot & Few-Shot',
      description: 'Create a zero-shot prompt asking AI to classify a sentence as positive or negative.',
      example: 'Input: I love this course.\nExpected: Positive',
      starter: `prompt = """
Classify this sentence as Positive or Negative:
"I love this course."
Return only the classification.
"""

print(prompt)`
    },
    {
      id: 472,
      title: 'Zero-Shot Text Translation',
      difficulty: 'Easy',
      topic: 'Zero-Shot & Few-Shot',
      description: 'Create a zero-shot prompt to translate an English sentence into Telugu.',
      example: 'Expected: Telugu translation without examples.',
      starter: `prompt = """
Translate this English sentence into Telugu:
"Welcome to my website."
Return only the translation.
"""

print(prompt)`
    },
    {
      id: 473,
      title: 'Zero-Shot Text Summarization',
      difficulty: 'Easy',
      topic: 'Zero-Shot & Few-Shot',
      description: 'Ask AI to summarize a paragraph without providing examples.',
      example: 'Expected: A short summary.',
      starter: `prompt = """
Summarize this text in two sentences:
"Artificial intelligence helps computers
perform tasks that normally require
human intelligence."
"""

print(prompt)`
    },
    {
      id: 474,
      title: 'Zero-Shot Sentiment Detection',
      difficulty: 'Medium',
      topic: 'Zero-Shot & Few-Shot',
      description: 'Create a zero-shot prompt to identify sentiment in customer feedback.',
      example: 'Input: The delivery was very slow.\nExpected: Negative',
      starter: `prompt = """
Identify the sentiment of this review:
"The delivery was very slow."
Choose Positive, Negative or Neutral.
"""

print(prompt)`
    },
    {
      id: 475,
      title: 'Few-Shot Sentiment Examples',
      difficulty: 'Medium',
      topic: 'Zero-Shot & Few-Shot',
      description: 'Provide two examples before asking AI to classify a new review.',
      example: 'Expected: AI follows the supplied examples.',
      starter: `prompt = """
Review: Excellent product!
Sentiment: Positive

Review: Very poor quality.
Sentiment: Negative

Review: I am happy with this purchase.
Sentiment:
"""

print(prompt)`
    },
    {
      id: 476,
      title: 'Few-Shot Text Classification',
      difficulty: 'Medium',
      topic: 'Zero-Shot & Few-Shot',
      description: 'Use examples to classify messages as Technical or General.',
      example: 'Expected: Technical or General.',
      starter: `prompt = """
Message: Python uses indentation.
Category: Technical

Message: Have a nice day!
Category: General

Message: SQL is used to query databases.
Category:
"""

print(prompt)`
    },
    {
      id: 477,
      title: 'Few-Shot Formatting',
      difficulty: 'Medium',
      topic: 'Zero-Shot & Few-Shot',
      description: 'Show AI examples of converting names into uppercase format.',
      example: 'Input: raja\nExpected: RAJA',
      starter: `prompt = """
Input: raja
Output: RAJA

Input: shekar
Output: SHEKAR

Input: aptoryx
Output:
"""

print(prompt)`
    },
    {
      id: 478,
      title: 'Few-Shot Question Answering',
      difficulty: 'Medium',
      topic: 'Zero-Shot & Few-Shot',
      description: 'Provide examples to guide AI in answering simple technical questions.',
      example: 'Expected: Short answers following the examples.',
      starter: `prompt = """
Question: What is HTML?
Answer: A markup language for web pages.

Question: What is CSS?
Answer: A language for styling web pages.

Question: What is JavaScript?
Answer:
"""

print(prompt)`
    },
    {
      id: 479,
      title: 'Compare Zero-Shot and Few-Shot',
      difficulty: 'Medium',
      topic: 'Zero-Shot & Few-Shot',
      description: 'Write a prompt asking AI to explain the difference between zero-shot and few-shot prompting.',
      example: 'Expected: Explanation with examples.',
      starter: `prompt = """
Explain zero-shot and few-shot prompting.
Show one example of each and compare
when each approach is useful.
"""

print(prompt)`
    },
    {
      id: 480,
      title: 'Design a Few-Shot Prompt',
      difficulty: 'Hard',
      topic: 'Zero-Shot & Few-Shot',
      description: 'Create a few-shot prompt that classifies student questions into Programming, Web or AI/ML.',
      example: 'Expected: Correct category based on examples.',
      starter: `prompt = """
Question: How do I write a Python loop?
Category: Programming

Question: How do I style a webpage?
Category: Web

Question: What is neural network training?
Category: AI/ML

Question: How do I build a React component?
Category:
"""

print(prompt)`
    },

        {
      id: 481,
      title: 'Step-by-Step Explanation',
      difficulty: 'Easy',
      topic: 'Chain-of-Thought',
      description: 'Ask AI to explain a simple mathematical problem step by step.',
      example: 'Expected: Clear calculation steps and final answer.',
      starter: `prompt = """
Solve 25 + 37.
Explain the calculation in simple,
numbered steps and give the final answer.
"""

print(prompt)`
    },
    {
      id: 482,
      title: 'Debugging Steps Prompt',
      difficulty: 'Easy',
      topic: 'Chain-of-Thought',
      description: 'Ask AI to identify a Python error and provide a structured explanation.',
      example: 'Expected: Error, reason and corrected code.',
      starter: `prompt = """
Analyze this Python code:
print(10 / 0)

Identify the error, explain why it occurs,
and provide corrected code.
"""

print(prompt)`
    },
    {
      id: 483,
      title: 'Algorithm Explanation',
      difficulty: 'Medium',
      topic: 'Chain-of-Thought',
      description: 'Ask AI to explain binary search using a structured sequence of steps.',
      example: 'Expected: Algorithm steps and a small example.',
      starter: `prompt = """
Explain binary search using a sorted list.
Show the key steps, how the search range
changes, and the final result.
"""

print(prompt)`
    },
    {
      id: 484,
      title: 'Problem Decomposition',
      difficulty: 'Medium',
      topic: 'Chain-of-Thought',
      description: 'Ask AI to divide a website development task into smaller tasks.',
      example: 'Expected: A sequence of manageable development tasks.',
      starter: `prompt = """
Break down the task of building a
student portfolio website into smaller
development tasks in execution order.
"""

print(prompt)`
    },
    {
      id: 485,
      title: 'Logical Reasoning Prompt',
      difficulty: 'Medium',
      topic: 'Chain-of-Thought',
      description: 'Ask AI to solve a simple logical reasoning question with an explanation.',
      example: 'Expected: Reasoning summary and conclusion.',
      starter: `prompt = """
A student has 3 red pens and 2 blue pens.
How many pens are there in total?
Explain the calculation and give the answer.
"""

print(prompt)`
    },
    {
      id: 486,
      title: 'Code Execution Trace',
      difficulty: 'Medium',
      topic: 'Chain-of-Thought',
      description: 'Ask AI to trace a Python loop and show the value after each iteration.',
      example: 'Expected: A step-by-step trace table.',
      starter: `prompt = """
Trace this Python code:
total = 0
for i in range(1, 4):
    total += i

Show each iteration in a table
and provide the final value.
"""

print(prompt)`
    },
    {
      id: 487,
      title: 'Compare Solution Approaches',
      difficulty: 'Medium',
      topic: 'Chain-of-Thought',
      description: 'Ask AI to compare two approaches for finding the largest number in a list.',
      example: 'Expected: Comparison of approaches and recommendation.',
      starter: `prompt = """
Compare sorting a list and using max()
to find its largest number.
Explain their time complexity
and when each approach is suitable.
"""

print(prompt)`
    },
    {
      id: 488,
      title: 'Data Analysis Steps',
      difficulty: 'Medium',
      topic: 'Chain-of-Thought',
      description: 'Ask AI to describe an organized workflow for analyzing student marks.',
      example: 'Expected: Data preparation, analysis and summary steps.',
      starter: `prompt = """
Describe a step-by-step workflow
to analyze student marks.
Include cleaning, calculating averages,
identifying trends and summarizing results.
"""

print(prompt)`
    },
    {
      id: 489,
      title: 'Structured Decision Making',
      difficulty: 'Hard',
      topic: 'Chain-of-Thought',
      description: 'Ask AI to compare frontend framework options using clear decision criteria.',
      example: 'Expected: Criteria-based comparison and conclusion.',
      starter: `prompt = """
Compare React and Vue for a beginner
building a portfolio website.
Consider learning curve, ecosystem,
documentation and project needs.
Give a concise recommendation.
"""

print(prompt)`
    },
    {
      id: 490,
      title: 'Multi-Step Project Planning',
      difficulty: 'Hard',
      topic: 'Chain-of-Thought',
      description: 'Ask AI to create an ordered development plan for a student coding platform.',
      example: 'Expected: Phases, tasks and deliverables.',
      starter: `prompt = """
Create a development plan for a
student coding practice platform.
Divide it into phases with tasks,
dependencies and expected deliverables.
Present the result as a table.
"""

print(prompt)`
    },

        {
      id: 491,
      title: 'Prompt Chaining',
      difficulty: 'Medium',
      topic: 'Advanced Prompting',
      description: 'Create two connected prompts where the first generates an outline and the second expands it.',
      example: 'Expected: Two prompts with connected outputs.',
      starter: `prompt1 = """
Create an outline for a beginner Python tutorial.
"""

prompt2 = """
Expand the following outline into a tutorial:
[Insert outline from Prompt 1]
"""

print(prompt1)
print(prompt2)`
    },
    {
      id: 492,
      title: 'Structured JSON Output',
      difficulty: 'Medium',
      topic: 'Advanced Prompting',
      description: 'Ask AI to return student information in a structured JSON format.',
      example: 'Expected: Valid JSON with name, course and skills.',
      starter: `prompt = """
Create sample student information.
Return only valid JSON with these keys:
name, course, skills.
Use a string for name and course,
and an array for skills.
"""

print(prompt)`
    },
    {
      id: 493,
      title: 'Prompt with Constraints',
      difficulty: 'Medium',
      topic: 'Advanced Prompting',
      description: 'Design a prompt with strict length, format and content constraints.',
      example: 'Expected: A response following all specified constraints.',
      starter: `prompt = """
Explain cloud computing.
Constraints:
- Maximum 60 words
- Use simple English
- Include exactly three bullet points
- Do not include a conclusion
"""

print(prompt)`
    },
    {
      id: 494,
      title: 'Prompt Template Variables',
      difficulty: 'Easy',
      topic: 'Advanced Prompting',
      description: 'Create a reusable prompt template that accepts a programming language as input.',
      example: 'Input: Python\nExpected: A prompt about learning Python.',
      starter: `language = "Python"

prompt = f"""
Create a beginner learning plan
for {language}.
Include concepts, examples and exercises.
"""

print(prompt)`
    },
    {
      id: 495,
      title: 'Context-Aware Prompt',
      difficulty: 'Hard',
      topic: 'Advanced Prompting',
      description: 'Design a prompt that uses student skill level and learning goals to create a personalized plan.',
      example: 'Expected: A plan based on the supplied context.',
      starter: `student_level = "Beginner"
goal = "Learn React"

prompt = f"""
Student level: {student_level}
Learning goal: {goal}

Create a practical learning roadmap
based on this information.
"""

print(prompt)`
    },
    {
      id: 496,
      title: 'Prompt Evaluation',
      difficulty: 'Medium',
      topic: 'Advanced Prompting',
      description: 'Ask AI to evaluate a prompt for clarity, specificity and completeness.',
      example: 'Expected: Evaluation with improvement suggestions.',
      starter: `prompt_to_evaluate = "Explain programming."

prompt = f"""
Evaluate this prompt:
{prompt_to_evaluate}

Check clarity, specificity and context.
Suggest an improved version.
"""

print(prompt)`
    },
    {
      id: 497,
      title: 'Iterative Prompt Refinement',
      difficulty: 'Hard',
      topic: 'Advanced Prompting',
      description: 'Create an initial prompt and a refined version with more specific instructions.',
      example: 'Expected: Original and improved prompts.',
      starter: `original = "Explain databases."

refined = """
Explain relational databases to a beginner.
Include tables, rows, columns and one
simple SQL example.
"""

print("Original:", original)
print("Refined:", refined)`
    },
    {
      id: 498,
      title: 'Multimodal Prompt Design',
      difficulty: 'Hard',
      topic: 'Advanced Prompting',
      description: 'Design a prompt for an AI model that can analyze an uploaded diagram and explain its components.',
      example: 'Expected: A prompt requesting visual analysis and explanation.',
      starter: `prompt = """
Analyze the uploaded engineering diagram.
Identify its main components,
explain their functions and describe
how they are connected.
"""

print(prompt)`
    },
    {
      id: 499,
      title: 'Safe Prompt Design',
      difficulty: 'Medium',
      topic: 'Advanced Prompting',
      description: 'Create a prompt that requests safe, accurate and privacy-conscious answers.',
      example: 'Expected: A prompt that avoids exposing private information.',
      starter: `prompt = """
Answer the user's question accurately.
Do not request passwords or private keys.
If information is uncertain, say so.
Provide safe and responsible guidance.
"""

print(prompt)`
    },
    {
      id: 500,
      title: 'Complete AI Assistant Prompt',
      difficulty: 'Hard',
      topic: 'Advanced Prompting',
      description: 'Design a complete system prompt for a beginner-friendly programming assistant.',
      example: 'Expected: Role, audience, response rules and output format.',
      starter: `prompt = """
You are a beginner-friendly programming assistant.

Audience: Students learning coding.

Rules:
1. Explain concepts in simple English.
2. Provide correct code examples.
3. Explain errors clearly.
4. Never invent results.
5. Encourage safe coding practices.

Format:
- Explanation
- Code example
- Expected output
"""

print(prompt)`
    },    {
      id: 642,
      title: "Write a Study Plan Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Create a prompt for a 7-day beginner coding study plan.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "Task: Create a prompt for a 7-day beginner coding study plan.\nAudience: Beginner students.\nRequirements: Use simple English, clear steps and a suitable example.\nOutput: Explanation and expected result."
    },
    {
      id: 643,
      title: "Explain a Technical Term",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Ask AI to explain an API using a simple real-world example.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "Task: Ask AI to explain an API using a simple real-world example.\nAudience: Beginner students.\nRequirements: Use simple English, clear steps and a suitable example.\nOutput: Explanation and expected result."
    },
    {
      id: 644,
      title: "Generate Interview Questions",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Ask for five beginner frontend interview questions with answers.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "Task: Ask for five beginner frontend interview questions with answers.\nAudience: Beginner students.\nRequirements: Use simple English, clear steps and a suitable example.\nOutput: Explanation and expected result."
    },
    {
      id: 645,
      title: "Create a Learning Roadmap",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Request a roadmap for learning web development.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "Task: Request a roadmap for learning web development.\nAudience: Beginner students.\nRequirements: Use simple English, clear steps and a suitable example.\nOutput: Explanation and expected result."
    },
    {
      id: 646,
      title: "Summarize a Topic",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Ask AI to summarize cloud computing in five bullet points.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "Task: Ask AI to summarize cloud computing in five bullet points.\nAudience: Beginner students.\nRequirements: Use simple English, clear steps and a suitable example.\nOutput: Explanation and expected result."
    },
    {
      id: 647,
      title: "Create Practice Exercises",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Request five HTML practice exercises with difficulty levels.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "Task: Request five HTML practice exercises with difficulty levels.\nAudience: Beginner students.\nRequirements: Use simple English, clear steps and a suitable example.\nOutput: Explanation and expected result."
    },
    {
      id: 648,
      title: "Compare Technologies",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Ask AI to compare React and Angular in a table.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "Task: Ask AI to compare React and Angular in a table.\nAudience: Beginner students.\nRequirements: Use simple English, clear steps and a suitable example.\nOutput: Explanation and expected result."
    },
    {
      id: 649,
      title: "Generate Project Ideas",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Request five beginner-friendly JavaScript project ideas.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "Task: Request five beginner-friendly JavaScript project ideas.\nAudience: Beginner students.\nRequirements: Use simple English, clear steps and a suitable example.\nOutput: Explanation and expected result."
    },
    {
      id: 650,
      title: "Improve Written Content",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Ask AI to improve a technical project description.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "Task: Ask AI to improve a technical project description.\nAudience: Beginner students.\nRequirements: Use simple English, clear steps and a suitable example.\nOutput: Explanation and expected result."
    },
    {
      id: 651,
      title: "Create a Revision Quiz",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Request ten multiple-choice questions about programming basics.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "Task: Request ten multiple-choice questions about programming basics.\nAudience: Beginner students.\nRequirements: Use simple English, clear steps and a suitable example.\nOutput: Explanation and expected result."
    },
    {
      id: 652,
      title: "Python Variable Tutor Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Create a Python prompt that explains variables to beginners.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "prompt = \"\"\"\nCreate a Python prompt that explains variables to beginners.\nUse simple English and provide a correct Python example.\nExplain the expected output.\n\"\"\"\n\nprint(prompt)"
    },
    {
      id: 653,
      title: "Python Calculator Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Create a prompt to generate a simple Python calculator.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "prompt = \"\"\"\nCreate a prompt to generate a simple Python calculator.\nUse simple English and provide a correct Python example.\nExplain the expected output.\n\"\"\"\n\nprint(prompt)"
    },
    {
      id: 654,
      title: "Python Debugging Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Ask AI to identify and explain errors in supplied Python code.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "prompt = \"\"\"\nAsk AI to identify and explain errors in supplied Python code.\nUse simple English and provide a correct Python example.\nExplain the expected output.\n\"\"\"\n\nprint(prompt)"
    },
    {
      id: 655,
      title: "Python List Exercises Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Generate five Python list practice exercises.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "prompt = \"\"\"\nGenerate five Python list practice exercises.\nUse simple English and provide a correct Python example.\nExplain the expected output.\n\"\"\"\n\nprint(prompt)"
    },
    {
      id: 656,
      title: "Python Function Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Ask AI to explain Python functions with examples.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "prompt = \"\"\"\nAsk AI to explain Python functions with examples.\nUse simple English and provide a correct Python example.\nExplain the expected output.\n\"\"\"\n\nprint(prompt)"
    },
    {
      id: 657,
      title: "Python File Handling Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Create a prompt for teaching Python file handling safely.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "prompt = \"\"\"\nCreate a prompt for teaching Python file handling safely.\nUse simple English and provide a correct Python example.\nExplain the expected output.\n\"\"\"\n\nprint(prompt)"
    },
    {
      id: 658,
      title: "Python OOP Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Ask AI to explain classes and objects with Python examples.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "prompt = \"\"\"\nAsk AI to explain classes and objects with Python examples.\nUse simple English and provide a correct Python example.\nExplain the expected output.\n\"\"\"\n\nprint(prompt)"
    },
    {
      id: 659,
      title: "Python Data Analysis Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Create a prompt for analyzing a small CSV using Python.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "prompt = \"\"\"\nCreate a prompt for analyzing a small CSV using Python.\nUse simple English and provide a correct Python example.\nExplain the expected output.\n\"\"\"\n\nprint(prompt)"
    },
    {
      id: 660,
      title: "Python Test Case Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Ask AI to generate test cases for a Python palindrome function.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "prompt = \"\"\"\nAsk AI to generate test cases for a Python palindrome function.\nUse simple English and provide a correct Python example.\nExplain the expected output.\n\"\"\"\n\nprint(prompt)"
    },
    {
      id: 661,
      title: "Python Code Review Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Request a review of Python code for readability and errors.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "prompt = \"\"\"\nRequest a review of Python code for readability and errors.\nUse simple English and provide a correct Python example.\nExplain the expected output.\n\"\"\"\n\nprint(prompt)"
    },
    {
      id: 662,
      title: "JavaScript DOM Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Ask AI to explain DOM manipulation with a JavaScript example.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "const prompt = `\nAsk AI to explain DOM manipulation with a JavaScript example.\nUse simple English and provide a correct JavaScript example.\nExplain the expected output.\n`;\n\nconsole.log(prompt);"
    },
    {
      id: 663,
      title: "JavaScript Array Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Generate five JavaScript array practice exercises.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "const prompt = `\nGenerate five JavaScript array practice exercises.\nUse simple English and provide a correct JavaScript example.\nExplain the expected output.\n`;\n\nconsole.log(prompt);"
    },
    {
      id: 664,
      title: "JavaScript Async Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Explain promises and async/await using simple examples.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "const prompt = `\nExplain promises and async/await using simple examples.\nUse simple English and provide a correct JavaScript example.\nExplain the expected output.\n`;\n\nconsole.log(prompt);"
    },
    {
      id: 665,
      title: "JavaScript Form Validation Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Create a prompt for a safe form validation example.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "const prompt = `\nCreate a prompt for a safe form validation example.\nUse simple English and provide a correct JavaScript example.\nExplain the expected output.\n`;\n\nconsole.log(prompt);"
    },
    {
      id: 666,
      title: "JavaScript Event Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Explain click events and event listeners.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "const prompt = `\nExplain click events and event listeners.\nUse simple English and provide a correct JavaScript example.\nExplain the expected output.\n`;\n\nconsole.log(prompt);"
    },
    {
      id: 667,
      title: "JavaScript Fetch API Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Ask AI to demonstrate fetching sample API data.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "const prompt = `\nAsk AI to demonstrate fetching sample API data.\nUse simple English and provide a correct JavaScript example.\nExplain the expected output.\n`;\n\nconsole.log(prompt);"
    },
    {
      id: 668,
      title: "JavaScript Debugging Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Ask AI to debug a supplied JavaScript function.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "const prompt = `\nAsk AI to debug a supplied JavaScript function.\nUse simple English and provide a correct JavaScript example.\nExplain the expected output.\n`;\n\nconsole.log(prompt);"
    },
    {
      id: 669,
      title: "JavaScript Objects Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Explain JavaScript objects with practical examples.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "const prompt = `\nExplain JavaScript objects with practical examples.\nUse simple English and provide a correct JavaScript example.\nExplain the expected output.\n`;\n\nconsole.log(prompt);"
    },
    {
      id: 670,
      title: "JavaScript Quiz Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Generate ten JavaScript multiple-choice questions.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "const prompt = `\nGenerate ten JavaScript multiple-choice questions.\nUse simple English and provide a correct JavaScript example.\nExplain the expected output.\n`;\n\nconsole.log(prompt);"
    },
    {
      id: 671,
      title: "JavaScript Project Prompt",
      difficulty: 'Easy',
      topic: 'Language-Specific Prompting',
      description: "Create a beginner JavaScript to-do app project plan.",
      example: 'Expected: A clear, specific and useful prompt.',
      starter: "const prompt = `\nCreate a beginner JavaScript to-do app project plan.\nUse simple English and provide a correct JavaScript example.\nExplain the expected output.\n`;\n\nconsole.log(prompt);"
    }

  ],
}

export const testCasesByProblem = {
  'Embedded C LED Control': [
    { stdin: '', expected_output: 'LED ON' }
  ],
  'Embedded C Digital Input': [
    { stdin: '', expected_output: 'Button Pressed\nLED ON' }
  ],
  'Embedded C ADC Sensor': [
    { stdin: '', expected_output: 'ADC Sensor Value: 512' }
  ],
  'Embedded C PWM Control': [
    { stdin: '', expected_output: 'PWM Duty Cycle: 50%\nLED Brightness: 50%' }
  ],
  'Embedded C Bitwise Operations': [
    { stdin: '', expected_output: 'Register after SET: 1\nRegister after CLEAR: 0' }
  ],
  'Embedded C Bit Manipulation': [
    { stdin: '', expected_output: 'After SET: 4\nAfter TOGGLE: 0' }
  ],
  'Embedded C Sensor Threshold': [
    { stdin: '', expected_output: 'Sensor Value: 750\nWarning: Threshold Exceeded' }
  ],
  'Embedded C LED Sequence': [
    { stdin: '', expected_output: 'LED 1 ON\nLED 2 ON\nLED 3 ON' }
  ],
  'Embedded C Counter': [
    { stdin: '', expected_output: 'Counter: 1\nCounter: 2\nCounter: 3\nCounter: 4\nCounter: 5' }
  ],
  'Embedded C Temperature Conversion': [
    { stdin: '', expected_output: 'Celsius: 25.0\nFahrenheit: 77.0' }
  ],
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
  'Temperature Sensor Monitoring': [
    {
      stdin: '',
      expected_output: 'Arduino Serial started at 9600 baud\nTemperature: 25Delay: 1000 ms'
    }
  ],
  'Automatic Street Light': [
    {
      stdin: '',
      expected_output: 'Arduino Pin 13 configured as OUTPUT\nArduino Serial started at 9600 baud\nDigital Pin 13: HIGH (ON)\nDarkness Detected\nStreet Light ON\nDelay: 1000 ms'
    }
  ],  'Buzzer Alarm System': [
    {
      stdin: '',
      expected_output: 'Arduino Pin 2 configured as INPUT\nArduino Pin 8 configured as OUTPUT\nArduino Serial started at 9600 baud\nDigital Pin 8: HIGH (ON)\nButton Pressed\nBuzzer ON\nDelay: 500 ms'
    }
  ],'ESP32 Digital Input Monitor': [
  {
    stdin: '',
    expected_output: 'ESP32 Serial started at 115200 baud\nESP32 Serial started at 115200 baud\nGPIO Input: HIGH\nDelay: 1000 ms\nGPIO Input: HIGH\nDelay: 1000 ms'
  }
],'ESP32 PWM LED Control': [
  {
    stdin: '',
    expected_output: 'ESP32 Serial started at 115200 baud\nESP32 Serial started at 115200 baud\nPWM attached to GPIO 2\nESP32 GPIO 2 PWM Brightness: 128/255\nPWM Brightness: 128\nDelay: 1000 ms\nESP32 GPIO 2 PWM Brightness: 128/255\nPWM Brightness: 128\nDelay: 1000 ms'
  }
],'ESP32 LED Blink': [
  {
    stdin: '',
    expected_output: `ESP32 Serial started at 115200 baud
ESP32 GPIO 2 configured as OUTPUT
ESP32 GPIO 2: HIGH (ON)
ESP32 LED ON
Delay: 1000 ms
ESP32 GPIO 2: LOW (OFF)
ESP32 LED OFF
Delay: 1000 ms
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
  'Robot Movement': 'Python',
  'Temperature Sensor Monitoring': 'Arduino C++',
  'Automatic Street Light': 'Arduino C++',
  'Buzzer Alarm System': 'Arduino C++',
  'ESP32 Digital Input Monitor': 'ESP32',
  'ESP32 PWM LED Control': 'ESP32',
  'ESP32 Touch Sensor': 'ESP32',
  'ESP32 Ultrasonic Distance': 'ESP32',
  'ESP32 RGB LED Control': 'ESP32',
  'ESP32 Relay Control': 'ESP32',
  'ESP32 Potentiometer Reading': 'ESP32',
  'Embedded C Bit Manipulation': 'Embedded C',
  'Embedded C Sensor Threshold': 'Embedded C',
  'Embedded C LED Sequence': 'Embedded C',
  'Embedded C Counter': 'Embedded C',
  'Embedded C Temperature Conversion': 'Embedded C',
  'Embedded C LED Control': 'Embedded C',
  'Embedded C Digital Input': 'Embedded C',
  'Embedded C ADC Sensor': 'Embedded C',
  'Embedded C PWM Control': 'Embedded C',
  'Embedded C Bitwise Operations': 'Embedded C',
  'ESP8266 LED Blink': 'ESP8266',
  'ESP8266 Analog Sensor': 'ESP8266',
  'ESP8266 Button Input': 'ESP8266',
  'ESP8266 PWM LED Brightness': 'ESP8266',
  'ESP8266 Temperature Monitor': 'ESP8266',
  'ESP8266 Ultrasonic Distance': 'ESP8266',
  'ESP8266 Relay Control': 'ESP8266',
  'ESP8266 WiFi Status': 'ESP8266',
  'ESP8266 LED Traffic Signal': 'ESP8266',
  'ESP8266 Potentiometer Reading': 'ESP8266',
    // Verilog - Additional Challenges
  '8-bit Comparator': 'Verilog',
  'Sequence Detector': 'Verilog',

  // SystemVerilog
  'SystemVerilog Data Types': 'SystemVerilog',
  'SystemVerilog Array': 'SystemVerilog',
  'SystemVerilog Loop': 'SystemVerilog',
  'SystemVerilog Function': 'SystemVerilog',
  'SystemVerilog Task': 'SystemVerilog',
  'SystemVerilog Struct': 'SystemVerilog',
  'SystemVerilog Enum': 'SystemVerilog',
  'SystemVerilog Queue': 'SystemVerilog',
  'SystemVerilog Class': 'SystemVerilog',
  'SystemVerilog Interface': 'SystemVerilog',

  // VHDL
  'VHDL AND Gate': 'VHDL',
  'VHDL OR Gate': 'VHDL',
  'VHDL NOT Gate': 'VHDL',
  'VHDL XOR Gate': 'VHDL',
  'VHDL Half Adder': 'VHDL',
  'VHDL Full Adder': 'VHDL',
  'VHDL 2:1 Multiplexer': 'VHDL',
  'VHDL 4-bit Adder': 'VHDL',
  'VHDL D Flip-Flop': 'VHDL',
  'VHDL 4-bit Counter': 'VHDL',

  // RTL Design
  'RTL 2:1 Multiplexer': 'RTL Design',
  'RTL Priority Encoder': 'RTL Design',
  'RTL Binary Up Counter': 'RTL Design',
  'RTL Shift Register': 'RTL Design',
  'RTL Finite State Machine': 'RTL Design',
  'RTL Up Down Counter': 'RTL Design',
  'RTL Register with Enable': 'RTL Design',
  'RTL Barrel Shifter': 'RTL Design',
  'RTL Clock Divider': 'RTL Design',
  'RTL ALU': 'RTL Design',

  // Verilog Testbench
  'Verilog Testbench AND Gate': 'Testbench',
  'Verilog Testbench OR Gate': 'Testbench',
  'Verilog Testbench Half Adder': 'Testbench',
  'Verilog Testbench Full Adder': 'Testbench',
  'Verilog Testbench Multiplexer': 'Testbench',
  'Verilog Testbench Counter': 'Testbench',
  'Verilog Testbench D Flip-Flop': 'Testbench',
  'Verilog Testbench ALU': 'Testbench',
  'Verilog Testbench Comparator': 'Testbench',
  'Verilog Testbench Shift Register': 'Testbench',

    // MicroPython
  'MicroPython LED Blink': 'MicroPython',
  'MicroPython Button Input': 'MicroPython',
  'MicroPython Analog Sensor': 'MicroPython',
  'MicroPython PWM LED Brightness': 'MicroPython',
  'MicroPython Temperature Monitor': 'MicroPython',
  'MicroPython Ultrasonic Distance': 'MicroPython',
  'MicroPython Relay Control': 'MicroPython',
  'MicroPython Buzzer Control': 'MicroPython',
  'MicroPython LED Sequence': 'MicroPython',
  'MicroPython Servo Motor Control': 'MicroPython',

    // Raspberry Pi
  'Raspberry Pi LED Blink': 'Raspberry Pi',
  'Raspberry Pi Button Input': 'Raspberry Pi',
  'Raspberry Pi Buzzer Control': 'Raspberry Pi',
  'Raspberry Pi Traffic Light': 'Raspberry Pi',
  'Raspberry Pi PWM LED Brightness': 'Raspberry Pi',
  'Raspberry Pi Temperature Monitor': 'Raspberry Pi',
  'Raspberry Pi Ultrasonic Distance': 'Raspberry Pi',
  'Raspberry Pi Motion Detection': 'Raspberry Pi',
  'Raspberry Pi Relay Control': 'Raspberry Pi',
  'Raspberry Pi Servo Motor Control': 'Raspberry Pi',

    // C Programming
  'C Sum of Two Numbers': 'C',
  'C Even or Odd': 'C',
  'C Factorial': 'C',
  'C Fibonacci Series': 'C',
  'C Prime Number Checker': 'C',
  'C Reverse an Array': 'C',
  'C Find Largest Array Element': 'C',
  'C Linear Search': 'C',
  'C String Palindrome': 'C',
  'C Swap Two Numbers': 'C',

    // C++ Programming
  'C++ Hello World': 'C++',
  'C++ Sum of Two Numbers': 'C++',
  'C++ Even or Odd': 'C++',
  'C++ Factorial': 'C++',
  'C++ Fibonacci Series': 'C++',
  'C++ Prime Number Checker': 'C++',
  'C++ Reverse an Array': 'C++',
  'C++ Largest Array Element': 'C++',
  'C++ Linear Search': 'C++',
  'C++ String Palindrome': 'C++',

    // Java Programming
  'Java Hello World': 'Java',
  'Java Sum of Two Numbers': 'Java',
  'Java Even or Odd': 'Java',
  'Java Factorial': 'Java',
  'Java Fibonacci Series': 'Java',
  'Java Prime Number Checker': 'Java',
  'Java Reverse an Array': 'Java',
  'Java Largest Array Element': 'Java',
  'Java Linear Search': 'Java',
  'Java String Palindrome': 'Java',

    // JavaScript Programming
  'JavaScript Hello World': 'JavaScript',
  'JavaScript Sum of Two Numbers': 'JavaScript',
  'JavaScript Even or Odd': 'JavaScript',
  'JavaScript Factorial': 'JavaScript',
  'JavaScript Fibonacci Series': 'JavaScript',
  'JavaScript Prime Number Checker': 'JavaScript',
  'JavaScript Reverse an Array': 'JavaScript',
  'JavaScript Largest Array Element': 'JavaScript',
  'JavaScript Linear Search': 'JavaScript',
  'JavaScript String Palindrome': 'JavaScript',

    // C# Programming
  'C# Hello World': 'C#',
  'C# Sum of Two Numbers': 'C#',
  'C# Even or Odd': 'C#',
  'C# Factorial': 'C#',
  'C# Fibonacci Series': 'C#',
  'C# Prime Number Checker': 'C#',
  'C# Reverse an Array': 'C#',
  'C# Largest Array Element': 'C#',
  'C# Linear Search': 'C#',
  'C# String Palindrome': 'C#',

    // Go Programming
  'Go Hello World': 'Go',
  'Go Sum of Two Numbers': 'Go',
  'Go Even or Odd': 'Go',
  'Go Factorial': 'Go',
  'Go Fibonacci Series': 'Go',
  'Go Prime Number Checker': 'Go',
  'Go Reverse an Array': 'Go',
  'Go Largest Array Element': 'Go',
  'Go Linear Search': 'Go',
  'Go String Palindrome': 'Go',

    // Kotlin Programming
  'Kotlin Hello World': 'Kotlin',
  'Kotlin Sum of Two Numbers': 'Kotlin',
  'Kotlin Even or Odd': 'Kotlin',
  'Kotlin Factorial': 'Kotlin',
  'Kotlin Fibonacci Series': 'Kotlin',
  'Kotlin Prime Number Checker': 'Kotlin',
  'Kotlin Reverse an Array': 'Kotlin',
  'Kotlin Largest Array Element': 'Kotlin',
  'Kotlin Linear Search': 'Kotlin',
  'Kotlin String Palindrome': 'Kotlin',

    // Rust Programming
  'Rust Hello World': 'Rust',
  'Rust Sum of Two Numbers': 'Rust',
  'Rust Even or Odd': 'Rust',
  'Rust Factorial': 'Rust',
  'Rust Fibonacci Series': 'Rust',
  'Rust Prime Number Checker': 'Rust',
  'Rust Reverse an Array': 'Rust',
  'Rust Largest Array Element': 'Rust',
  'Rust Linear Search': 'Rust',
  'Rust String Palindrome': 'Rust',

    // PHP Programming
  'PHP Hello World': 'PHP',
  'PHP Sum of Two Numbers': 'PHP',
  'PHP Even or Odd': 'PHP',
  'PHP Factorial': 'PHP',
  'PHP Fibonacci Series': 'PHP',
  'PHP Prime Number Checker': 'PHP',
  'PHP Reverse an Array': 'PHP',
  'PHP Largest Array Element': 'PHP',
  'PHP Linear Search': 'PHP',
  'PHP String Palindrome': 'PHP',

    // HTML Web Development
  'Create a Web Page': 'HTML',
  'HTML Lists': 'HTML',
  'HTML Links': 'HTML',
  'HTML Images': 'HTML',
  'HTML Table': 'HTML',
  'HTML Registration Form': 'HTML',
  'HTML Semantic Elements': 'HTML',
  'HTML Audio and Video': 'HTML',
  'HTML Select and Dropdown': 'HTML',
  'HTML Portfolio Page': 'HTML',

    // CSS Web Development
  'CSS Text Styling': 'CSS',
  'CSS Background and Borders': 'CSS',
  'CSS Box Model': 'CSS',
  'CSS Flexbox Layout': 'CSS',
  'CSS Grid Layout': 'CSS',
  'CSS Hover Effects': 'CSS',
  'CSS Navigation Bar': 'CSS',
  'CSS Responsive Design': 'CSS',
  'CSS Card Component': 'CSS',
  'CSS Animated Button': 'CSS',

  // JavaScript Web Development
  'JavaScript Button Click': 'JavaScript',
  'JavaScript Calculator': 'JavaScript',
  'JavaScript Form Validation': 'JavaScript',
  'JavaScript Counter App': 'JavaScript',
  'JavaScript To-Do List': 'JavaScript',
  'JavaScript Digital Clock': 'JavaScript',
  'JavaScript Color Changer': 'JavaScript',
  'JavaScript Image Slider': 'JavaScript',
  'JavaScript Search Filter': 'JavaScript',
  'JavaScript Quiz App': 'JavaScript',

    // React Web Development
  'React Hello World Component': 'React',
  'React Props Example': 'React',
  'React useState Counter': 'React',
  'React Event Handling': 'React',
  'React Conditional Rendering': 'React',
  'React List Rendering': 'React',
  'React Input Form': 'React',
  'React useEffect Example': 'React',
  'React Todo List': 'React',
  'React Profile Card Project': 'React',

    // TypeScript Web Development
  'TypeScript Hello World': 'TypeScript',
  'TypeScript Variable Types': 'TypeScript',
  'TypeScript Function Parameters': 'TypeScript',
  'TypeScript Optional Parameters': 'TypeScript',
  'TypeScript Arrays': 'TypeScript',
  'TypeScript Interface': 'TypeScript',
  'TypeScript Union Types': 'TypeScript',
  'TypeScript Classes': 'TypeScript',
  'TypeScript Generic Function': 'TypeScript',
  'TypeScript Student Management': 'TypeScript',


  // Node.js Web Development
  'Node.js Hello World': 'Node.js',
  'Node.js Read User Input': 'Node.js',
  'Node.js Sum of Two Numbers': 'Node.js',
  'Node.js Even or Odd': 'Node.js',
  'Node.js Array Operations': 'Node.js',
  'Node.js File Write': 'Node.js',
  'Node.js File Read': 'Node.js',
  'Node.js HTTP Server': 'Node.js',
  'Node.js Event Emitter': 'Node.js',
  'Node.js JSON Data Processing': 'Node.js',

  // SQL Web Development
  'SQL Create Student Table': 'SQL',
  'SQL Insert Student Records': 'SQL',
  'SQL Select All Records': 'SQL',
  'SQL Filter Students': 'SQL',
  'SQL Sort Student Records': 'SQL',
  'SQL Count Students': 'SQL',
  'SQL Update Student Age': 'SQL',
  'SQL Delete Student Record': 'SQL',
  'SQL Group Students by Age': 'SQL',
  'SQL Inner Join': 'SQL',


  // AI/ML - Python
  'Array Operations': 'Python',
  'Python NumPy Array Creation': 'Python',
  'Python NumPy Array Sum': 'Python',
  'Python NumPy Matrix Operations': 'Python',
  'Python Pandas DataFrame': 'Python',
  'Python Pandas Filter Rows': 'Python',
  'Python Data Cleaning': 'Python',
  'Python Linear Regression': 'Python',
  'Python K-Means Clustering': 'Python',
  'Python Neural Network Prediction': 'Python',


  // NumPy
  'NumPy Array Creation': 'Python',
  'NumPy Array Reshape': 'Python',
  'NumPy Array Statistics': 'Python',
  'NumPy Matrix Multiplication': 'Python',
  'NumPy Array Filtering': 'Python',
  'NumPy Array Sorting': 'Python',
  'NumPy Random Numbers': 'Python',
  'NumPy Unique Elements': 'Python',
  'NumPy Array Transpose': 'Python',
  'NumPy Standard Deviation': 'Python',

  // Pandas
  'Pandas Create DataFrame': 'Python',
  'Pandas Select Columns': 'Python',
  'Pandas Filter Data': 'Python',
  'Pandas Add New Column': 'Python',
  'Pandas Sort DataFrame': 'Python',
  'Pandas Group By': 'Python',
  'Pandas Handle Missing Values': 'Python',
  'Pandas Merge DataFrames': 'Python',
  'Pandas Remove Duplicates': 'Python',
  'Pandas Export CSV': 'Python',

  // Machine Learning
  'ML Linear Regression': 'Python',
  'ML Logistic Regression': 'Python',
  'ML Decision Tree Classifier': 'Python',
  'ML K-Nearest Neighbors': 'Python',
  'ML Random Forest': 'Python',
  'ML Data Standardization': 'Python',
  'ML Train Test Split': 'Python',
  'ML Model Accuracy': 'Python',
  'ML Support Vector Machine': 'Python',
  'ML K-Means Clustering': 'Python',

  // Deep Learning
  'Deep Learning Perceptron': 'Python',
  'Deep Learning MLP Classifier': 'Python',
  'Deep Learning Activation Functions': 'Python',
  'Deep Learning Sigmoid Function': 'Python',
  'Deep Learning Softmax Function': 'Python',
  'Deep Learning Loss Function': 'Python',
  'Deep Learning Gradient Descent': 'Python',
  'Deep Learning Tensor Operations': 'Python',
  'Deep Learning Neural Network': 'Python',
  'Deep Learning Model Training': 'Python',

    // Prompt Writing
  'Write a Clear Prompt': 'General',
  'Specify Prompt Output Format': 'General',
  'Add Context to a Prompt': 'General',
  'Set Prompt Constraints': 'General',
  'Create a Step-by-Step Prompt': 'General',
  'Improve a Vague Prompt': 'General',
  'Create a Comparison Prompt': 'General',
  'Create a Summary Prompt': 'General',
  'Create a Quiz Prompt': 'General',
  'Create a Code Review Prompt': 'General',

  // Role-Based Prompts
  'Act as a Python Teacher': 'General',
  'Act as a Frontend Developer': 'General',
  'Act as a Code Reviewer': 'General',
  'Act as a Database Expert': 'General',
  'Act as an Interviewer': 'General',
  'Act as a Data Analyst': 'General',
  'Act as an Embedded Engineer': 'General',
  'Act as a Cybersecurity Trainer': 'General',
  'Act as a Project Manager': 'General',
  'Act as a Career Mentor': 'General',

  // Zero-Shot & Few-Shot
  'Basic Zero-Shot Prompt': 'General',
  'Zero-Shot Text Translation': 'General',
  'Zero-Shot Text Summarization': 'General',
  'Zero-Shot Sentiment Detection': 'General',
  'Few-Shot Sentiment Examples': 'General',
  'Few-Shot Text Classification': 'General',
  'Few-Shot Formatting': 'General',
  'Few-Shot Question Answering': 'General',
  'Compare Zero-Shot and Few-Shot': 'General',
  'Design a Few-Shot Prompt': 'General',

  // Chain-of-Thought
  'Step-by-Step Explanation': 'General',
  'Debugging Steps Prompt': 'General',
  'Algorithm Explanation': 'General',
  'Problem Decomposition': 'General',
  'Logical Reasoning Prompt': 'General',
  'Code Execution Trace': 'General',
  'Compare Solution Approaches': 'General',
  'Data Analysis Steps': 'General',
  'Structured Decision Making': 'General',
  'Multi-Step Project Planning': 'General',

  // Advanced Prompting
  'Prompt Chaining': 'General',
  'Structured JSON Output': 'General',
  'Prompt with Constraints': 'General',
  'Prompt Template Variables': 'General',
  'Context-Aware Prompt': 'General',
  'Prompt Evaluation': 'General',
  'Iterative Prompt Refinement': 'General',
  'Multimodal Prompt Design': 'General',
  'Safe Prompt Design': 'General',
  'Complete AI Assistant Prompt': 'General',

  "Write a Study Plan Prompt": "Plain Text",
  "Explain a Technical Term": "Plain Text",
  "Generate Interview Questions": "Plain Text",
  "Create a Learning Roadmap": "Plain Text",
  "Summarize a Topic": "Plain Text",
  "Create Practice Exercises": "Plain Text",
  "Compare Technologies": "Plain Text",
  "Generate Project Ideas": "Plain Text",
  "Improve Written Content": "Plain Text",
  "Create a Revision Quiz": "Plain Text",
  "Python Variable Tutor Prompt": "Python",
  "Python Calculator Prompt": "Python",
  "Python Debugging Prompt": "Python",
  "Python List Exercises Prompt": "Python",
  "Python Function Prompt": "Python",
  "Python File Handling Prompt": "Python",
  "Python OOP Prompt": "Python",
  "Python Data Analysis Prompt": "Python",
  "Python Test Case Prompt": "Python",
  "Python Code Review Prompt": "Python",
  "JavaScript DOM Prompt": "JavaScript",
  "JavaScript Array Prompt": "JavaScript",
  "JavaScript Async Prompt": "JavaScript",
  "JavaScript Form Validation Prompt": "JavaScript",
  "JavaScript Event Prompt": "JavaScript",
  "JavaScript Fetch API Prompt": "JavaScript",
  "JavaScript Debugging Prompt": "JavaScript",
  "JavaScript Objects Prompt": "JavaScript",
  "JavaScript Quiz Prompt": "JavaScript",
  "JavaScript Project Prompt": "JavaScript",

    // MATLAB
  'MATLAB Vector Operations': 'MATLAB',
  'MATLAB Matrix Creation': 'MATLAB',
  'MATLAB Matrix Transpose': 'MATLAB',
  'MATLAB Matrix Determinant': 'MATLAB',
  'MATLAB Matrix Inverse': 'MATLAB',
  'MATLAB Polynomial Roots': 'MATLAB',
  'MATLAB Plot a Cosine Wave': 'MATLAB',
  'MATLAB Numerical Integration': 'MATLAB',
  'MATLAB Solve Linear Equations': 'MATLAB',
  'MATLAB Statistical Analysis': 'MATLAB',

  // GNU Octave
  'Octave Vector Statistics': 'GNU Octave',
  'Octave Matrix Addition': 'GNU Octave',
  'Octave Matrix Multiplication': 'GNU Octave',
  'Octave Matrix Trace': 'GNU Octave',
  'Octave Eigenvalues': 'GNU Octave',
  'Octave Polynomial Evaluation': 'GNU Octave',
  'Octave Generate Random Data': 'GNU Octave',
  'Octave Numerical Differentiation': 'GNU Octave',
  'Octave Solve Linear System': 'GNU Octave',
  'Octave Plot a Sine Wave': 'GNU Octave',

  // Signal Processing
  'Generate a Discrete Signal': 'MATLAB',
  'Unit Impulse Signal': 'MATLAB',
  'Signal Addition': 'MATLAB',
  'Signal Multiplication': 'MATLAB',
  'Signal Energy Calculation': 'MATLAB',
  'Signal Power Calculation': 'MATLAB',
  'Signal Time Shifting': 'MATLAB',
  'Signal Convolution': 'MATLAB',
  'Signal Autocorrelation': 'MATLAB',
  'Signal Frequency Analysis': 'MATLAB',

  // Control Systems
  'First Order System Response': 'MATLAB',
  'Second Order System Parameters': 'MATLAB',
  'Calculate System Poles': 'MATLAB',
  'Calculate System Stability': 'MATLAB',
  'Calculate DC Gain': 'MATLAB',
  'Proportional Controller': 'MATLAB',
  'Integral Controller': 'MATLAB',
  'Derivative Controller': 'MATLAB',
  'PID Controller Output': 'MATLAB',
  'Feedback Error Calculation': 'MATLAB',

  // Digital Signal Processing
  'DSP Sampling Frequency': 'MATLAB',
  'DSP Nyquist Rate': 'MATLAB',
  'DSP Discrete Fourier Transform': 'MATLAB',
  'DSP Magnitude Spectrum': 'MATLAB',
  'DSP Phase Spectrum': 'MATLAB',
  'DSP Moving Average Filter': 'MATLAB',
  'DSP Low-Pass FIR Filter': 'MATLAB',
  'DSP Signal Decimation': 'MATLAB',
  'DSP Signal Interpolation': 'MATLAB',
  'DSP Signal-to-Noise Ratio': 'MATLAB',

    // ROS
  'ROS Node Concept': 'Python',
  'ROS Publisher Concept': 'Python',
  'ROS Subscriber Concept': 'Python',
  'ROS Topic Communication': 'Python',
  'ROS Robot Velocity': 'Python',
  'ROS Sensor Data Processing': 'Python',
  'ROS Parameter Configuration': 'Python',
  'ROS Coordinate Transformation': 'Python',
  'ROS Navigation Goal': 'Python',
  'ROS Robot Status Monitor': 'Python',

  // Python Robotics
  'Robot Turn Left': 'Python',
  'Robot Turn Right': 'Python',
  'Robot Move Backward': 'Python',
  'Robot Distance Calculation': 'Python',
  'Robot Obstacle Avoidance': 'Python',
  'Robot Battery Monitoring': 'Python',
  'Robot Path Coordinates': 'Python',
  'Robot Speed Control': 'Python',
  'Robot Movement Sequence': 'Python',
  'Robot Position Tracking': 'Python',

  // PLC
  'PLC Start Motor': 'Python',
  'PLC Stop Motor': 'Python',
  'PLC AND Logic': 'Python',
  'PLC OR Logic': 'Python',
  'PLC Emergency Stop': 'Python',
  'PLC Traffic Light': 'Python',
  'PLC Tank Level Control': 'Python',
  'PLC Conveyor Control': 'Python',
  'PLC Counter Simulation': 'Python',
  'PLC Temperature Alarm': 'Python',

  // Structured Text
  'Structured Text Variable Declaration': 'Structured Text',
  'Structured Text IF Condition': 'Structured Text',
  'Structured Text AND Logic': 'Structured Text',
  'Structured Text OR Logic': 'Structured Text',
  'Structured Text Motor Interlock': 'Structured Text',
  'Structured Text FOR Loop': 'Structured Text',
  'Structured Text WHILE Loop': 'Structured Text',
  'Structured Text CASE Statement': 'Structured Text',
  'Structured Text Timer Concept': 'Structured Text',
  'Structured Text Counter Function': 'Structured Text',
}

export const templates = {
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

led = Pin(2, Pin.OUT)

while True:
    led.value(1)
    time.sleep(1)
    led.value(0)
    time.sleep(1)
`,

  'Raspberry Pi': `# Raspberry Pi Python Program
import time
from gpiozero import LED

led = LED(17)

while True:
    led.on()
    time.sleep(1)
    led.off()
    time.sleep(1)
`,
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
  'ESP32',
  'Embedded C'
]

const submissionLanguages = [
  'Python',
  'C',
  'C++',
  'Verilog',
  'MATLAB',
  'GNU Octave',
  'Arduino C++',
  'ESP32',
  'Embedded C'
]
export const runtimeVersions = {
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
  ESP32: '10.2.0',
   'Embedded C': '10.2.0'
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
function CodingPractice({
  selectedTutorVoice = 'te-IN-MohanNeural',
  selectedTutorLanguage = 'te-IN'
}) {
  console.log("APTORYX CODING COMPONENT LOADED")
  const [selectedProblem, setSelectedProblem] = useState(
    problemsByCategory.programming[0]
  )
  const [isFreePractice, setIsFreePractice] = useState(true)
  const [hasSelectedProblem, setHasSelectedProblem] = useState(false)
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
  const [executionTrace, setExecutionTrace] = useState(null)
  const [traceStepIndex, setTraceStepIndex] = useState(0)
  const traceEvents = executionTrace?.events || []
  const activeTraceEvent = traceEvents[traceStepIndex] || null
    // AI Code Explanation states
  const [explanationLanguage, setExplanationLanguage] = useState('English')
  const [codeExplanation, setCodeExplanation] = useState('')
  const [isExplaining, setIsExplaining] = useState(false)
    // AI Voice Tutor states
  const [isExplanationVisible, setIsExplanationVisible] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)

  const [isVoiceTutorActive, setIsVoiceTutorActive] = useState(false)
  const [isChatOpen, setIsChatOpen] = useState(false)

  const [isQuizOpen, setIsQuizOpen] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const [isChatDragging, setIsChatDragging] = useState(false)
  const [isBoardDragging, setIsBoardDragging] = useState(false)
  const [boardPosition, setBoardPosition] = useState({ x: 25, y: 135 })
  const [boardDragOffset, setBoardDragOffset] = useState({ x: 0, y: 0 })
  const [chatPosition, setChatPosition] = useState({ x: 0, y: 0 })
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [isListening, setIsListening] = useState(false)
  const [isTutorLoading, setIsTutorLoading] = useState(false)
  const [conversationHistory, setConversationHistory] = useState([])
  const [boardSteps, setBoardSteps] = useState([])
  const [isBoardOpen, setIsBoardOpen] = useState(false)
  const [currentBoardStep, setCurrentBoardStep] = useState(0)
  const [boardWritingProgress, setBoardWritingProgress] = useState(0)
  const [tutorStatus, setTutorStatus] = useState('Ready to teach you')
  useEffect(() => {
  if (boardSteps.length === 0) return
  if (currentBoardStep >= boardSteps.length) return

  const step = boardSteps[currentBoardStep]
  const text = step?.text || ''
  const totalCharacters = Math.max(text.length, 1)

  let progress = 0
  let timer

  const writeNextCharacter = () => {
    progress += 1 / totalCharacters

    setBoardWritingProgress(Math.min(progress, 1))

    if (progress < 1) {
      timer = setTimeout(writeNextCharacter, 35)
    } else {
      timer = setTimeout(() => {
        if (currentBoardStep < boardSteps.length - 1) {
          setCurrentBoardStep(currentBoardStep + 1)
          setBoardWritingProgress(0)
        }
      }, 600)
    }
  }

  timer = setTimeout(writeNextCharacter, 200)

  return () => clearTimeout(timer)
}, [boardSteps, currentBoardStep])
    // AI Voice Tutor refs
  const recognitionRef = useRef(null)
  const tutorAudioRef = useRef(null)
  const voiceTutorActiveRef = useRef(false)
  const voiceTutorSessionRef = useRef(0)
  useEffect(() => {
    localStorage.setItem('aptoryx_solved_problems', JSON.stringify(solved))
  }, [solved])

useEffect(() => {
  if (!isChatDragging) return

  const handleMouseMove = (e) => {
    setChatPosition({
      x: e.clientX - dragOffset.x,
      y: e.clientY - dragOffset.y
    })
  }

  const handleMouseUp = () => {
    setIsChatDragging(false)
  }

  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('mouseup', handleMouseUp)

  return () => {
    window.removeEventListener('mousemove', handleMouseMove)
    window.removeEventListener('mouseup', handleMouseUp)
  }

}, [isChatDragging, dragOffset])

  // AI Teacher Board Dragging
useEffect(() => {
  if (!isBoardDragging) return

  const handleBoardMouseMove = (e) => {
    setBoardPosition({
      x: Math.max(0, e.clientX - boardDragOffset.x),
      y: Math.max(0, e.clientY - boardDragOffset.y)
    })
  }

  const handleBoardMouseUp = () => {
    setIsBoardDragging(false)
  }

  window.addEventListener('mousemove', handleBoardMouseMove)
  window.addEventListener('mouseup', handleBoardMouseUp)

  return () => {
    window.removeEventListener('mousemove', handleBoardMouseMove)
    window.removeEventListener('mouseup', handleBoardMouseUp)
  }
}, [isBoardDragging, boardDragOffset])
  useEffect(() => {
    const handleCodingPopState = (event) => {
      if (event.state?.activePage !== 'Coding Practice') return

      setSelectedCategory(event.state?.codingCategory || null)
    }

    window.addEventListener('popstate', handleCodingPopState)

    return () => {
      window.removeEventListener('popstate', handleCodingPopState)
    }
  }, [])
  const activeCategory =
    codingCategories.find(category => category.id === selectedCategory) ||
    codingCategories[0]

  const totalProblems = Object.values(problemsByCategory).reduce(
    (total, items) => total + items.length,
    0
  )

const activeProblems = problemsByCategory[selectedCategory] || []

const filteredProblems = activeProblems.filter(problem => {
  const matchesLanguage =
    defaultLanguageByProblem[problem.title] === selectedLanguage

  const matchesDifficulty =
    difficulty === 'All' || problem.difficulty === difficulty

  return matchesLanguage && matchesDifficulty
})
console.log('CODING PRACTICE LOADED')
console.log('DEBUG:', {
  category: selectedCategory,
  total: activeProblems.length,
  difficulty,
  filtered: filteredProblems.length
})

  const webPreviewLanguages = ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript']

const canRun =
  executableLanguages.includes(selectedLanguage) ||
  webPreviewLanguages.includes(selectedLanguage)
  const canSubmit = submissionLanguages.includes(selectedLanguage)
const selectProblem = (problem) => {
  const newLanguage = defaultLanguageByProblem[problem.title] || selectedLanguage

  setSelectedProblem(problem)
  setHasSelectedProblem(true)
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

    window.history.pushState(
      {
        ...(window.history.state || {}),
        activePage: 'Coding Practice',
        codingCategory: category.id
      },
      '',
      window.location.href
    )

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

  const matchingProblems = (
    problemsByCategory[selectedCategory] || []
  ).filter(
    problem =>
      defaultLanguageByProblem[problem.title] === newLanguage
  )

if (!isFreePractice && matchingProblems.length > 0) {
  const firstProblem = matchingProblems[0]

  setSelectedProblem(firstProblem)
  setIsFreePractice(false)
  setCode(getStarterCode(firstProblem, newLanguage))
} else {
  setSelectedProblem(null)
  setCode(
    templates[newLanguage] || '// Write your code here'
  )
}

  setOutput('Your output will appear here...')
  setSubmissionResult(null)
  setCustomInput('')
  setShowTestCases(false)
}

const startStudentListening = () => {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition

  if (!SpeechRecognition) {
    alert('Voice recognition is not supported. Please use Google Chrome.')
    return
  }

  const recognition = new SpeechRecognition()

  recognition.lang = selectedTutorLanguage
  recognition.continuous = true
  recognition.interimResults = true

  recognition.studentTranscript = ''
  recognition.answerTimer = null
  recognition.hasSubmitted = false
  recognition.manuallyStopped = false
  recognition.hasError = false

  recognition.onstart = () => {
    setIsListening(true)
    setTutorStatus('Listening to you... You have 10 seconds to start.')

    recognition.answerTimer = setTimeout(() => {
      if (!recognition.studentTranscript.trim()) {
        recognition.timedOut = true
        setTutorStatus('Time is up! AI is explaining the answer...')
        recognition.stop()
      }
    }, 10000)
  }

  recognition.onresult = (event) => {
    const studentMessage = Array.from(event.results)
      .map(result => result[0].transcript)
      .join(' ')
      .trim()

    recognition.studentTranscript = studentMessage
    clearTimeout(recognition.answerTimer)
    setTutorStatus('Listening to your complete answer...')

    recognition.answerTimer = setTimeout(() => {
      setTutorStatus('Got your answer! AI Tutor is responding...')
      recognition.stop()
    }, 1600)
  }

  recognition.onerror = () => {
    recognition.hasError = true
    clearTimeout(recognition.answerTimer)
    setIsListening(false)
    setTutorStatus('Could not hear you. Please try again.')
  }

  recognition.onend = () => {
    clearTimeout(recognition.answerTimer)
    setIsListening(false)

    if (
      recognition.hasSubmitted ||
      recognition.hasError ||
      recognition.manuallyStopped
    ) {
      return
    }

    recognition.hasSubmitted = true
    const finalAnswer = recognition.studentTranscript.trim()

    if (recognition.timedOut && !finalAnswer) {
      setTutorStatus('No answer received. AI is explaining...')
      handleTutorConversation('__NO_ANSWER_TIMEOUT__')
      return
    }

    if (finalAnswer) {
      setTutorStatus('Evaluating your answer...')
      handleTutorConversation(finalAnswer)
    } else {
      setTutorStatus('No answer received. Please try again.')
    }
  }

  recognitionRef.current = recognition
  recognition.start()
}

const handleTutorConversation = async (
  studentMessage = '',
  autoListenAfterReply = voiceTutorActiveRef.current
) => {
  if (isTutorLoading || tutorAudioRef.current) {
    return
  }

  setIsTutorLoading(true)
  setTutorStatus('AI Tutor is thinking...')

  try {
    const response = await fetch(`${API_URL}/voice-tutor`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        language: selectedLanguage,
        tutor_language: selectedTutorLanguage,
        code: (
          isFreePractice &&
          !hasSelectedProblem &&
          code.trim() === (templates[selectedLanguage] || '').trim()
        ) ? '' : code,
        explanation_language:
          selectedTutorLanguage === 'te-IN'
            ? 'Telugu'
            : selectedTutorLanguage === 'hi-IN'
              ? 'Hindi'
              : 'English',
        student_message: studentMessage,
        conversation_history: conversationHistory
      })
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.detail || 'AI Tutor request failed.')
    }

    const receivedBoardSteps = Array.isArray(result.board_steps)
      ? result.board_steps
      : []

    setBoardSteps(receivedBoardSteps)
    setCurrentBoardStep(0)

    const updatedHistory = [
      ...conversationHistory,
      ...(studentMessage && studentMessage !== '__NO_ANSWER_TIMEOUT__'
        ? [{ role: 'student', content: studentMessage }]
        : []),
      { role: 'assistant', content: result.reply }
    ]

    setConversationHistory(updatedHistory)

    if (voiceTutorActiveRef.current && autoListenAfterReply) {
      setTutorStatus('AI Tutor is speaking...')

      try {
        const audioResponse = await fetch(`${API_URL}/generate-voice`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            text: result.reply,
            voice: selectedTutorVoice
          })
        })

        if (!audioResponse.ok) {
          const errorData = await audioResponse.json()
          throw new Error(errorData.detail || 'Voice generation failed.')
        }

        const audioBlob = await audioResponse.blob()
        const audioUrl = URL.createObjectURL(audioBlob)
        const audio = new Audio(audioUrl)

        tutorAudioRef.current = audio

        audio.onplay = () => setIsSpeaking(true)

        audio.onended = () => {
          URL.revokeObjectURL(audioUrl)
          tutorAudioRef.current = null
          setIsSpeaking(false)
          setIsTutorLoading(false)

          if (voiceTutorActiveRef.current) {
            startStudentListening()
          } else {
            setTutorStatus('Ready')
          }
        }

        audio.onerror = () => {
          URL.revokeObjectURL(audioUrl)
          tutorAudioRef.current = null
          setIsSpeaking(false)
          setIsTutorLoading(false)
          setTutorStatus('Voice playback failed. Please try again.')
        }

        await audio.play()

      } catch (error) {
        setIsSpeaking(false)
        setIsTutorLoading(false)
        setTutorStatus(`Voice Error: ${error.message}`)
      }

    } else {
      setIsSpeaking(false)
      setIsTutorLoading(false)
      setTutorStatus('Ready')
    }

  } catch (error) {
    setIsTutorLoading(false)
    setIsSpeaking(false)
    setTutorStatus(`Error: ${error.message}`)
  }
}

const startVoiceTutor = async () => {
  voiceTutorActiveRef.current = true
  const sessionId = ++voiceTutorSessionRef.current

  setIsVoiceTutorActive(true)
  setIsListening(false)
  setIsSpeaking(false)
  setIsTutorLoading(true)
  setConversationHistory([])
  setTutorStatus('AI Tutor is greeting you...')

  const greeting =
    selectedTutorLanguage === 'te-IN'
      ? '????????! ???? ?? APTORYX AI ????????. ????? ???? ?? ???????????? ?? ?????? ??????.'
      : selectedTutorLanguage === 'hi-IN'
        ? '??????! ??? ???? APTORYX AI ???? ???? ?? ?? ???? ????? ????? ???? ???? ???? ??????'
        : 'Hello! Welcome to APTORYX AI Tutor. I am ready to help you learn. What would you like to learn today?'

  try {
    const response = await fetch(`${API_URL}/generate-voice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: greeting,
        voice: selectedTutorVoice
      })
    })

    if (!response.ok) throw new Error('Greeting generation failed.')

    const audioBlob = await response.blob()

    if (
      !voiceTutorActiveRef.current ||
      sessionId !== voiceTutorSessionRef.current
    ) return

    const audioUrl = URL.createObjectURL(audioBlob)
    const audio = new Audio(audioUrl)
    tutorAudioRef.current = audio

    audio.onplay = () => {
      if (sessionId === voiceTutorSessionRef.current) {
        setIsSpeaking(true)
      }
    }

    audio.onended = () => {
      URL.revokeObjectURL(audioUrl)
      if (sessionId !== voiceTutorSessionRef.current) return

      tutorAudioRef.current = null
      setIsSpeaking(false)
      setIsTutorLoading(false)

      if (voiceTutorActiveRef.current) startStudentListening()
    }

    audio.onerror = () => {
      URL.revokeObjectURL(audioUrl)
      if (sessionId !== voiceTutorSessionRef.current) return

      tutorAudioRef.current = null
      setIsSpeaking(false)
      setIsTutorLoading(false)

      if (voiceTutorActiveRef.current) startStudentListening()
    }

    await audio.play()
  } catch (error) {
    if (sessionId !== voiceTutorSessionRef.current) return

    setIsSpeaking(false)
    setIsTutorLoading(false)

    if (voiceTutorActiveRef.current) {
      setTutorStatus('Greeting unavailable. Listening to you...')
      startStudentListening()
    }
  }
}

const stopVoiceTutor = () => {
  voiceTutorSessionRef.current += 1
  voiceTutorActiveRef.current = false

  const recognition = recognitionRef.current
  if (recognition) {
    recognition.manuallyStopped = true
    clearTimeout(recognition.answerTimer)
    try {
      recognition.stop()
    } catch (error) {
      console.log('Recognition already stopped.')
    }
    recognitionRef.current = null
  }

  if (tutorAudioRef.current) {
    tutorAudioRef.current.pause()
    tutorAudioRef.current.currentTime = 0
    tutorAudioRef.current = null
  }

  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }

  setIsVoiceTutorActive(false)
  setIsListening(false)
  setIsSpeaking(false)
  setIsTutorLoading(false)
  setTutorStatus('Microphone is off.')
}

const handleVoiceButtonClick = () => {
  if (voiceTutorActiveRef.current) {
    stopVoiceTutor()
    return
  }

  startVoiceTutor()
}

const handleExplainCode = async () => {
  if (!code.trim()) {
    setCodeExplanation('Please write some code before requesting an explanation.')
    setIsExplanationVisible(true)
    return
  }

  if (!explanationLanguage.trim()) {
    setCodeExplanation('Please enter your explanation language.')
    setIsExplanationVisible(true)
    return
  }

  setIsExplaining(true)
  setCodeExplanation('')
  setIsExplanationVisible(true)

  try {
    const response = await fetch(`${API_URL}/explain-code`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        language: selectedLanguage,
        code: code,
        explanation_language: explanationLanguage.trim()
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

    setCodeExplanation(result.explanation)

  } catch (error) {
    setCodeExplanation(`Explanation Error: ${error.message}`)
  } finally {
    setIsExplaining(false)
  }
}
const getVisibleBoardText = (text, progress) => {
  const characters = Math.ceil(text.length * progress)
  return text.slice(0, characters)
}
const speakExplanation = () => {
  if (!('speechSynthesis' in window)) {
    alert('Voice playback is not supported in this browser.')
    return
  }

  if (!codeExplanation.trim()) return

  window.speechSynthesis.cancel()

  const utterance = new SpeechSynthesisUtterance(codeExplanation)

  const languageCodes = {
    english: 'en-IN',
    telugu: 'te-IN',
    hindi: 'hi-IN',
    tamil: 'ta-IN',
    kannada: 'kn-IN',
    malayalam: 'ml-IN',
    japanese: 'ja-JP',
    chinese: 'zh-CN',
    spanish: 'es-ES',
    french: 'fr-FR',
    german: 'de-DE',
    arabic: 'ar-SA',
    korean: 'ko-KR',
    portuguese: 'pt-PT',
    russian: 'ru-RU'
  }

  const requestedLanguage =
    languageCodes[explanationLanguage.trim().toLowerCase()] ||
    explanationLanguage.trim()

  const voices = window.speechSynthesis.getVoices()

  const languagePrefix = requestedLanguage.toLowerCase().split('-')[0]

  const selectedVoice = voices.find(voice =>
    voice.lang.toLowerCase().startsWith(languagePrefix)
  )

  utterance.lang = selectedVoice ? selectedVoice.lang : requestedLanguage

  if (selectedVoice) {
    utterance.voice = selectedVoice
  }

  utterance.onstart = () => setIsSpeaking(true)
  utterance.onend = () => setIsSpeaking(false)
  utterance.onerror = () => setIsSpeaking(false)

  window.speechSynthesis.speak(utterance)
}

const stopExplanation = () => {
  window.speechSynthesis.cancel()
  setIsSpeaking(false)
}
  const runCode = async () => {
    if (!canRun) {
            return
    }

    if (!code.trim()) {
      setOutput('Please write some code before running.')
      return
    }
if (selectedLanguage === 'HTML') {
  setWebPreview(code)
  setOutput('ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã¢â‚¬Â¦ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¦ HTML preview generated successfully!')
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
  setOutput('ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã¢â‚¬Â¦ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¦ CSS preview generated successfully!')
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
  setOutput('ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã¢â‚¬Â¦ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¦ JavaScript executed in browser preview!')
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

    setOutput('ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã¢â‚¬Â¦ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¦ TypeScript compiled successfully! Check Web Preview.')
  } catch (error) {
    setOutput('ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚ÂÃƒÆ’Ã¢â‚¬Â¦ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ TypeScript Error: ' + error.message)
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
    setExecutionTrace(null)
    setTraceStepIndex(0)
    setOutput('Running your code...')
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
          stdin: customInput,
          trace: selectedLanguage.trim().toLowerCase() === 'python' && endpoint === `${API_URL}/execute-code`
        })
      })

      const result = await response.json()
      setExecutionTrace(result.trace || null)
      setTraceStepIndex(0)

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
    setOutput('Evaluating your code...')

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
{/* AI TEACHER ROUGH BOARD */}
{selectedCategory && isBoardOpen && (
  <div
    className="ai-rough-board"
    style={{
      left: `${boardPosition.x}px`,
      top: `${boardPosition.y}px`
    }}
  >
    <div
      className="ai-rough-board-header"
      onMouseDown={(e) => {
        if (e.target.tagName === 'BUTTON') return

        const rect = e.currentTarget.parentElement.getBoundingClientRect()

        setBoardDragOffset({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        })

        setBoardPosition({
          x: rect.left,
          y: rect.top
        })

        setIsBoardDragging(true)
      }}
    >
      <div>
        <span className="ai-board-live-dot"></span>
        <strong>AI Teacher Board</strong>
        <small>Live Explanation</small>
      </div>

      <button
        type="button"
        onClick={() => setIsBoardOpen(false)}
        title="Close Rough Board"
      >
        {'\u00D7'}
      </button>
    </div>

    <div className="ai-rough-board-content">
      {boardSteps.length > 0 ? (
        boardSteps.map((step, index) => (
          <div key={index} className="ai-board-step">
            {step.type === 'heading' ? (
              <h3>
                {getVisibleBoardText(
                  step.text,
                  index < currentBoardStep
                    ? 1
                    : index === currentBoardStep
                      ? boardWritingProgress
                      : 0
                )}
                {index === currentBoardStep && boardWritingProgress < 1 && (
                  <span className="ai-writing-cursor">|</span>
                )}
              </h3>
            ) : step.type === 'code' ? (
              <pre>
                {getVisibleBoardText(
                  step.text,
                  index < currentBoardStep
                    ? 1
                    : index === currentBoardStep
                      ? boardWritingProgress
                      : 0
                )}
                {index === currentBoardStep && boardWritingProgress < 1 && (
                  <span className="ai-writing-cursor">|</span>
                )}
              </pre>
            ) : (
              <p>
                {getVisibleBoardText(
                  step.text,
                  index < currentBoardStep
                    ? 1
                    : index === currentBoardStep
                      ? boardWritingProgress
                      : 0
                )}
                {index === currentBoardStep && boardWritingProgress < 1 && (
                  <span className="ai-writing-cursor">|</span>
                )}
              </p>
            )}
          </div>
        ))
      ) : (
        <div className="ai-board-empty">
          <span><PencilRuler size={24} /></span>
          <p>AI teacher notes will appear here.</p>
          <small>Start your AI Tutor to begin.</small>
        </div>
      )}
    </div>
  </div>
)}

{!selectedCategory && (
  <>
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
  </>
)}

{selectedCategory && (
  <>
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
                  selectedProblem?.id === problem.id ? 'active' : ''
                }`}
                onClick={() => selectProblem(problem)}
              >
                <span className="problem-title">{problem.title}</span>
                <span className={`problem-level ${problem.difficulty.toLowerCase()}`}>
                  {problem.difficulty}
                </span>
                {solved.includes(problem.id) && (
                  <span className="solved-mark"><CheckCircle2 size={14} /> Solved</span>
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
{(hasSelectedProblem || isFreePractice) && (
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

      <h2 className="selected-problem-title">{selectedProblem.title}</h2>
      <p>{selectedProblem.description}</p>

      <h4>Example</h4>
      <pre>{selectedProblem.example}</pre>
    </>
  )}
</section>
)}

          <div className="aptoryx-visualizer">
  <div className="aptoryx-visualizer-header">
    <div>
      <strong><Activity size={17} /> Live Visualizer</strong>
      <span>Actual runtime execution insights</span>
    </div>
    <span className="visualizer-status">
      {traceEvents.length ? 'TRACE ACTIVE' : 'WAITING FOR TRACE'}
    </span>
  </div>

  <div className="visualizer-empty">
    <div className="visualizer-icon"><Eye size={30} /></div>
    <strong>Execution Visualization</strong>
    {activeTraceEvent ? (
      <>
        <p>
          Step {traceStepIndex + 1} of {traceEvents.length}
          {' ? '}Line {activeTraceEvent.line}
        </p>
        <p>
          Function: {activeTraceEvent.function}
          {' ? '}Event: {activeTraceEvent.event}
        </p>
        <div className="visualizer-step-controls">
          <button
            type="button"
            onClick={() => setTraceStepIndex(i => Math.max(0, i - 1))}
            disabled={traceStepIndex === 0}
          >
            Previous Step
          </button>
          <button
            type="button"
            onClick={() => setTraceStepIndex(i => Math.min(traceEvents.length - 1, i + 1))}
            disabled={traceStepIndex >= traceEvents.length - 1}
          >
            Next Step
          </button>
        </div>
      </>
    ) : (
      <p>
        {selectedLanguage.trim().toLowerCase() === 'python'
          ? 'Run Python code to inspect its actual execution.'
          : 'Live execution tracing currently supports Python. Other languages can still run normally.'}
      </p>
    )}
  </div>

  <div className="visualizer-data-panel">
    <div className="visualizer-panel-heading">
      <strong><Variable size={16} /> Variables</strong>
      <span>Current runtime state</span>
    </div>
    {activeTraceEvent && Object.keys(activeTraceEvent.variables || {}).length ? (
      <div className="visualizer-variable-list">
        {Object.entries(activeTraceEvent.variables).map(([name, value]) => (
          <div className="visualizer-variable-row" key={name}>
            <strong>{name}</strong>
            <code>{typeof value === 'object' ? JSON.stringify(value) : String(value)}</code>
          </div>
        ))}
      </div>
    ) : (
      <div className="visualizer-placeholder">
        {activeTraceEvent
          ? 'No user variables at this execution step.'
          : 'Run Python code to inspect variables.'}
      </div>
    )}
  </div>

  <div className="visualizer-data-panel">
    <div className="visualizer-panel-heading">
      <strong><Layers size={16} /> Call Stack</strong>
      <span>Active function calls</span>
    </div>
    {activeTraceEvent?.call_stack?.length ? (
      <div className="visualizer-stack-list">
        {activeTraceEvent.call_stack.map((fn, index) => (
          <div className="visualizer-stack-item" key={`${fn}-${index}`}>
            <span>{index + 1}</span>
            <strong>{fn}</strong>
          </div>
        ))}
      </div>
    ) : (
      <div className="visualizer-placeholder">
        Run Python code to inspect the call stack.
      </div>
    )}
  </div>

  <div className="visualizer-data-panel">
    <div className="visualizer-panel-heading">
      <strong><GitBranch size={16} /> Execution Trace</strong>
      <span>{traceEvents.length} runtime events</span>
    </div>
    {traceEvents.length ? (
      <div className="visualizer-trace-list">
        {traceEvents.map((event, index) => (
          <button
            type="button"
            key={`${index}-${event.line}-${event.event}`}
            className={`visualizer-trace-item ${index === traceStepIndex ? 'active' : ''}`}
            onClick={() => setTraceStepIndex(index)}
          >
            <span>#{index + 1}</span>
            <strong>Line {event.line}</strong>
            <span>{event.event}</span>
            <span>{event.function}</span>
          </button>
        ))}
        {executionTrace?.truncated && (
          <p className="visualizer-placeholder">
            Trace limited to the first 250 events.
          </p>
        )}
      </div>
    ) : (
      <div className="visualizer-placeholder">
        Execution steps will appear here after running Python code.
      </div>
    )}
  </div>
</div>

          <section className="code-panel">
            <div className="editor-output-layout">
<div className="editor-main-column">
<div className="editor-toolbar">
              <button
                type="button"
                className="run-code"
                onClick={runCode}
                disabled={!canRun || isRunning}
              >
                {isRunning ? <><LoaderCircle size={15} /> Running...</> : <><Play size={15} /> Run Code</>}
              </button>
              <button
                type="button"
                className="debug-code"
                disabled
                title="Runtime debugger is not connected yet"
              >
                <Bug size={15} /> Debug
              </button>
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
    ? null
    : <><LoaderCircle size={15} /> {selectedLanguage} ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â Coming Soon</>}
</div>

            <div className="aptoryx-monaco-editor">
  <Editor
    height="560px"
    language={{
      "Python": "python", "C": "c", "C++": "cpp",
      "Java": "java", "JavaScript": "javascript",
      "C#": "csharp", "Go": "go", "Kotlin": "kotlin",
      "Rust": "rust", "PHP": "php", "Ruby": "ruby",
      "SQL": "sql", "HTML": "html", "CSS": "css",
      "TypeScript": "typescript", "Embedded C": "c",
      "Arduino C++": "cpp", "ESP32": "cpp"
    }[selectedLanguage] || "plaintext"}
    theme="vs-dark"
    value={code}
    onChange={value => setCode(value ?? '')}
    options={{
      automaticLayout: true,
      minimap: { enabled: false },
      fontSize: 14,
      fontFamily: "'JetBrains Mono', Consolas, monospace",
      lineHeight: 24,
      tabSize: 4,
      scrollBeyondLastLine: false,
      wordWrap: "on",
      padding: { top: 14, bottom: 14 },
      smoothScrolling: true,
      cursorBlinking: "smooth",
      renderLineHighlight: "all",
      bracketPairColorization: { enabled: true }
    }}
  />
</div>

          
{selectedCategory && (
  <div className="voice-assistant-floating">

<button
  type="button"
  className={`voice-assistant-board ${
    isBoardOpen ? 'board-active' : ''
  }`}
  onClick={() => setIsBoardOpen(prev => !prev)}
  title="Open Rough Board"
  aria-label="Toggle Rough Board"
>
  <PencilRuler size={23} />
</button>

  <div className="voice-assistant-mic-group">
    <button
      type="button"
      className={`voice-assistant-mic ${
        isListening ? 'listening' : ''
      } ${isSpeaking ? 'speaking' : ''}`}
      onClick={handleVoiceButtonClick}
      
      aria-label="Talk with AI Tutor"
      title="Talk with AI Tutor"
    >
      <Mic size={23} strokeWidth={2} />
    </button>

    {isVoiceTutorActive && (
      <div
        className={`voice-assistant-indicator ${
          isSpeaking ? 'indicator-speaking' :
          isListening ? 'indicator-listening' : ''
        }`}
      >
        <span></span>
      </div>
    )}
  </div>

  <button
    type="button"
    className="voice-assistant-chat"
    onClick={() => setIsChatOpen(prev => !prev)}
    title="Open AI Chat"
    aria-label="Open AI Chat"
  >
    <MessageCircle size={23} strokeWidth={2} />
  </button>
  <button
    type="button"
    className="voice-assistant-quiz"
    onClick={() => setIsQuizOpen(prev => !prev)}
    title="Open Challenges"
    aria-label="Open Challenges"
  >
    <ClipboardList size={23} strokeWidth={2} />
  </button>
  </div>
)}

  {isQuizOpen && (
    <div className="challenge-quiz-overlay" onClick={() => setIsQuizOpen(false)}>
      <div className="challenge-quiz-panel" onClick={event => event.stopPropagation()}>
        <div className="challenge-quiz-header">
          <div>
            <h3>Quiz &amp; Challenges</h3>
            <p>Choose a coding challenge and start practicing.</p>
          </div>
          <button type="button" onClick={() => setIsQuizOpen(false)} aria-label="Close challenges">Ãƒâ€”</button>
        </div>

        <div className="challenge-quiz-filter">
          <label>Difficulty</label>
          <select value={difficulty} onChange={event => setDifficulty(event.target.value)}>
            <option value="All">All Levels</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        <div className="challenge-quiz-list">
          <button
            type="button"
            className={`coding-problem free-practice-item ${isFreePractice ? 'active' : ''}`}
            onClick={() => {
              setIsFreePractice(true)
              setCode(templates[selectedLanguage] || '// Write your code here')
              setOutput('Your output will appear here...')
              setSubmissionResult(null)
              setCustomInput('')
              setShowTestCases(false)
              setIsQuizOpen(false)
            }}
          >
            <span className="problem-title">Free Coding Practice</span>
            <span className="problem-level easy">Practice</span>
          </button>

          {filteredProblems.length > 0 ? (
            filteredProblems.map(problem => (
              <button
                type="button"
                key={problem.id}
                className={`coding-problem ${selectedProblem?.id === problem.id ? 'active' : ''}`}
                onClick={() => {
                  selectProblem(problem)
                  setIsQuizOpen(false)
                }}
              >
                <span className="problem-title">{problem.title}</span>
                <span className={`problem-level ${problem.difficulty.toLowerCase()}`}>
                  {problem.difficulty}
                </span>
                {solved.includes(problem.id) && (
                  <span className="solved-mark"><CheckCircle2 size={14} /> Solved</span>
                )}
              </button>
            ))
          ) : (
            <p className="no-challenges-message">No challenges are available for this difficulty level.</p>
          )}
        </div>
      </div>
    </div>
  )}
  {isChatOpen && (
  <div
  className="ai-chat-panel"
  style={
    chatPosition.x !== 0 || chatPosition.y !== 0
      ? {
          left: `${chatPosition.x}px`,
          top: `${chatPosition.y}px`,
          right: 'auto',
          bottom: 'auto'
        }
      : {}
  }
>
    <div
  className="ai-chat-header"
  onMouseDown={(e) => {
    if (e.target.tagName === 'BUTTON') return

    const rect = e.currentTarget.parentElement.getBoundingClientRect()

    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    })

    setChatPosition({
      x: rect.left,
      y: rect.top
    })

    setIsChatDragging(true)
  }}
  style={{ cursor: 'move' }}
>
      <div>
        <strong>AI Tutor</strong>
        <span>{isListening ? 'Mic is ON' : 'Mic is OFF'}</span>
      </div>

      <button
        type="button"
        onClick={() => setIsChatOpen(false)}
        aria-label="Close AI Chat"
      >
        {'\u00D7'}
      </button>
    </div>

    <div className="ai-chat-messages">
      {conversationHistory.map((message, index) => (
        <div
          key={index}
          className={`ai-chat-message ${message.role === 'student' ? 'student' : 'assistant'}`}
        >
          {message.content}
        </div>
      ))}

      {isTutorLoading && (
        <div className="ai-chat-typing">AI Tutor is thinking...</div>
      )}
    </div>

    <form
      className="ai-chat-input-area"
      onSubmit={(e) => {
        e.preventDefault()
        const message = chatInput.trim()
        if (!message || isTutorLoading) return

        setChatInput('')
        handleTutorConversation(message, false)
      }}
    >
      <input
        type="text"
        value={chatInput}
        onChange={(e) => setChatInput(e.target.value)}
        placeholder="Enter a topic or ask your AI Tutor..."
        disabled={isTutorLoading}
      />

      <button type="submit" disabled={!chatInput.trim() || isTutorLoading}>
        <Send size={17} />
      </button>
    </form>
  </div>
)}        
<div className="custom-input-section">
  {hasSelectedProblem && !isFreePractice && selectedProblem && (
    <div className="testcase-toggle-section">
      <button
        className="testcase-toggle-btn"
        onClick={() => setShowTestCases(!showTestCases)}
      >
        {showTestCases ? <><ChevronDown size={15} /> Hide Test Cases</> : <><ChevronRight size={15} /> Show Test Cases</>}
      </button>

      {showTestCases && (
        <div className="testcase-list">
          <h4>Available Test Cases</h4>

          {testCasesByProblem[selectedProblem.title]?.length > 0 ? (
            testCasesByProblem[selectedProblem.title].slice(0, 1).map((test, index) => (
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
{!isFreePractice && (
      <button
        className="submit-code"
        onClick={submitCode}
        disabled={!canSubmit || isSubmitting}
              >
        {isSubmitting ? <><LoaderCircle size={15} /> Submitting...</> : <><CheckCircle2 size={15} /> Submit Code</>}
      </button>
    )}
  </div>

  </div>
<div className="editor-output-column">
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
</div>
</div>
</section>
</main>
</div>
  </>
)}
</div>
)
}

export default CodingPractice



















