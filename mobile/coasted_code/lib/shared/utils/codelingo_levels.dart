import '../models/app_models.dart';

/// All 15 CodeLingo Python levels — ported from app/student/games/codelingo/page.tsx
final kCodeLingoLevels = <CodeLingoLevel>[
  CodeLingoLevel(
    id: 1,
    title: 'Hello, World!',
    concept: 'print() Function',
    difficulty: CodingDifficulty.beginner,
    description:
        "Every programmer starts here! The print() function displays text to the console — it's how Python speaks to the world. Strings (text) are wrapped in quotes.",
    task: 'Use the print() function to display the exact message:\n"Hello, World!"',
    hint: 'Try typing:\nprint("Hello, World!")\nDon\'t forget the comma and exclamation mark!',
    starterCode: '# Your very first Python program!\n# Use print() to say Hello to the World\n\n',
    solution: 'print("Hello, World!")',
    expectedOutput: 'Hello, World!',
    badge: 'First Code! 🚀',
    validate: (code) =>
        RegExp(r'''print\s*\(\s*["']Hello,\s*World!["']\s*\)''').hasMatch(code.trim()),
  ),
  CodeLingoLevel(
    id: 2,
    title: 'Variables',
    concept: 'Storing Data',
    difficulty: CodingDifficulty.beginner,
    description:
        "Variables are named containers that store data. In Python you create one with name = value.",
    task: 'Create a variable called name with the value "Python", then print it.',
    hint: 'Try:\nname = "Python"\nprint(name)',
    starterCode: '# Create a variable called name and print it\n\n',
    solution: 'name = "Python"\nprint(name)',
    expectedOutput: 'Python',
    badge: 'Variable Master 📦',
    validate: (code) =>
        RegExp(r'''name\s*=\s*["']Python["']''').hasMatch(code) &&
        RegExp(r'print\s*\(\s*name\s*\)').hasMatch(code),
  ),
  CodeLingoLevel(
    id: 3,
    title: 'Numbers & Math',
    concept: 'Arithmetic Operators',
    difficulty: CodingDifficulty.beginner,
    description:
        'Python handles numbers natively. Use + add, - subtract, * multiply, / divide.',
    task: 'Variables a = 15 and b = 4 are set. Print their: sum, difference, product, and quotient.',
    hint: 'print(a + b)\nprint(a - b)\nprint(a * b)\nprint(a / b)',
    starterCode: '# Arithmetic in Python\na = 15\nb = 4\n\n# Print sum, difference, product, quotient\n',
    solution: 'a = 15\nb = 4\nprint(a + b)\nprint(a - b)\nprint(a * b)\nprint(a / b)',
    expectedOutput: '19\n11\n60\n3.75',
    badge: 'Calculator 🔢',
    validate: (code) {
      final prints = RegExp(r'print\s*\(').allMatches(code).length;
      return RegExp(r'a\s*=\s*15').hasMatch(code) &&
          RegExp(r'b\s*=\s*4').hasMatch(code) &&
          prints >= 4 &&
          RegExp(r'[+\-*/]').hasMatch(code);
    },
  ),
  CodeLingoLevel(
    id: 4,
    title: 'String Power',
    concept: 'String Concatenation',
    difficulty: CodingDifficulty.beginner,
    description:
        'Strings are sequences of characters in quotes. Combine them with + (concatenation).',
    task: 'Variables first_name = "Hello" and last_name = "Python" are set. Print them joined with a space.',
    hint: 'Use the + operator:\nprint(first_name + " " + last_name)',
    starterCode: '# String concatenation\nfirst_name = "Hello"\nlast_name = "Python"\n\n# Join and print with a space\n',
    solution: 'first_name = "Hello"\nlast_name = "Python"\nprint(first_name + " " + last_name)',
    expectedOutput: 'Hello Python',
    badge: 'Word Smith 📝',
    validate: (code) =>
        RegExp(r'''first_name\s*=\s*["']Hello["']''').hasMatch(code) &&
        RegExp(r'''last_name\s*=\s*["']Python["']''').hasMatch(code) &&
        (RegExp(r'print\s*\(.*first_name.*last_name').hasMatch(code) ||
            RegExp(r'''print\s*\(.*f["']''').hasMatch(code)),
  ),
  CodeLingoLevel(
    id: 5,
    title: 'Type Conversion',
    concept: 'int(), str(), float()',
    difficulty: CodingDifficulty.beginner,
    description:
        'Python has types: int (42), float (3.14), str ("hello"). Use int(), float(), str() to convert.',
    task: 'The string "42" is stored in num_string. Convert it to an integer, add 8, then print: "The answer is: 50"',
    hint: 'num = int(num_string)\nresult = num + 8\nprint("The answer is: " + str(result))',
    starterCode: '# Type conversion\nnum_string = "42"\n\n# Convert to int, add 8, print with message\n',
    solution: 'num_string = "42"\nnum = int(num_string)\nresult = num + 8\nprint("The answer is: " + str(result))',
    expectedOutput: 'The answer is: 50',
    badge: 'Type Wizard 🔮',
    validate: (code) =>
        RegExp(r'int\s*\(').hasMatch(code) &&
        RegExp(r'\+\s*8|8\s*\+').hasMatch(code) &&
        RegExp(r'print\s*\(.*[Tt]he answer is').hasMatch(code),
  ),
  CodeLingoLevel(
    id: 6,
    title: 'User Input',
    concept: 'input() Function',
    difficulty: CodingDifficulty.beginner,
    description:
        'The input() function pauses your program and waits for the user to type something.',
    task: 'Ask the user "Enter your name: " using input(). Store the result and print: "Welcome, [name]!"',
    hint: 'name = input("Enter your name: ")\nprint("Welcome, " + name + "!")',
    starterCode: "# User input\n# Ask for the user's name and welcome them\n\n",
    solution: 'name = input("Enter your name: ")\nprint("Welcome, " + name + "!")',
    expectedOutput: "Welcome, [user's name]!",
    badge: 'Listener 👂',
    validate: (code) =>
        RegExp(r'''input\s*\(\s*["']Enter your name.*["']\s*\)''').hasMatch(code) &&
        RegExp(r'print\s*\(.*[Ww]elcome').hasMatch(code),
  ),
  CodeLingoLevel(
    id: 7,
    title: 'Making Decisions',
    concept: 'if / else',
    difficulty: CodingDifficulty.intermediate,
    description:
        'Conditional statements let programs make decisions. if checks a condition (True/False).',
    task: 'age = 20 is set. If age is 18 or older, print "You can vote!" otherwise print "Too young to vote."',
    hint: 'if age >= 18:\n    print("You can vote!")\nelse:\n    print("Too young to vote.")',
    starterCode: '# if / else decision making\nage = 20\n\n# Check if old enough to vote\n',
    solution: 'age = 20\nif age >= 18:\n    print("You can vote!")\nelse:\n    print("Too young to vote.")',
    expectedOutput: 'You can vote!',
    badge: 'Decision Maker ⚖️',
    validate: (code) =>
        RegExp(r'age\s*=\s*20').hasMatch(code) &&
        RegExp(r'if\s+age\s*>=\s*18').hasMatch(code) &&
        RegExp(r'''print\s*\(\s*["']You can vote!["']\s*\)''').hasMatch(code) &&
        RegExp(r'else\s*:').hasMatch(code),
  ),
  CodeLingoLevel(
    id: 8,
    title: 'Chain Conditions',
    concept: 'elif Statements',
    difficulty: CodingDifficulty.intermediate,
    description:
        'elif (else-if) handles multiple conditions in sequence.',
    task: 'score = 85. Print the letter grade: "A" (≥90), "B" (≥80), "C" (≥70), or "F" (below 70).',
    hint: 'if score >= 90:\n    print("A")\nelif score >= 80:\n    print("B")\nelif score >= 70:\n    print("C")\nelse:\n    print("F")',
    starterCode: '# Grade calculator using elif\nscore = 85\n\n# Print A, B, C, or F\n',
    solution: 'score = 85\nif score >= 90:\n    print("A")\nelif score >= 80:\n    print("B")\nelif score >= 70:\n    print("C")\nelse:\n    print("F")',
    expectedOutput: 'B',
    badge: 'Logic Chain 🔗',
    validate: (code) =>
        RegExp(r'score\s*=\s*85').hasMatch(code) &&
        RegExp(r'if\s+score').hasMatch(code) &&
        RegExp(r'elif\s+score').hasMatch(code) &&
        RegExp(r'''print\s*\(\s*["']B["']\s*\)''').hasMatch(code),
  ),
  CodeLingoLevel(
    id: 9,
    title: 'While Loops',
    concept: 'Repeating with while',
    difficulty: CodingDifficulty.intermediate,
    description:
        'while loops repeat a block as long as a condition is True.',
    task: 'Use a while loop with a count variable to print the numbers 1 through 5, one per line.',
    hint: 'count = 1\nwhile count <= 5:\n    print(count)\n    count += 1',
    starterCode: '# While loop\n# Print numbers 1 to 5 using a while loop\n\n',
    solution: 'count = 1\nwhile count <= 5:\n    print(count)\n    count += 1',
    expectedOutput: '1\n2\n3\n4\n5',
    badge: 'Loop Starter 🔄',
    validate: (code) =>
        RegExp(r'count\s*=\s*1').hasMatch(code) &&
        RegExp(r'while\s+count\s*<=\s*5').hasMatch(code) &&
        RegExp(r'print\s*\(\s*count\s*\)').hasMatch(code) &&
        RegExp(r'count\s*\+=\s*1|count\s*=\s*count\s*\+\s*1').hasMatch(code),
  ),
  CodeLingoLevel(
    id: 10,
    title: 'For Loops',
    concept: 'Iterating with for & range()',
    difficulty: CodingDifficulty.intermediate,
    description:
        'for loops iterate over sequences. range(start, stop) generates numbers.',
    task: 'Use a for loop with range(1, 6) to print each number 1–5, each multiplied by 2.',
    hint: 'for i in range(1, 6):\n    print(i * 2)',
    starterCode: '# For loop with range\n# Print 1-5 each multiplied by 2\n\n',
    solution: 'for i in range(1, 6):\n    print(i * 2)',
    expectedOutput: '2\n4\n6\n8\n10',
    badge: 'Range Rider 🏇',
    validate: (code) =>
        RegExp(r'for\s+\w+\s+in\s+range\s*\(\s*1\s*,\s*6\s*\)').hasMatch(code) &&
        RegExp(r'print\s*\(').hasMatch(code) &&
        RegExp(r'\*\s*2|2\s*\*').hasMatch(code),
  ),
  CodeLingoLevel(
    id: 11,
    title: 'Lists',
    concept: 'Creating & Accessing Lists',
    difficulty: CodingDifficulty.intermediate,
    description:
        'Lists are ordered, mutable collections. Create with [item1, item2].',
    task: 'A list fruits = ["apple", "banana", "cherry"] is defined. Print the first item, the last item, and the total count.',
    hint: 'print(fruits[0])    # first item\nprint(fruits[-1])   # last item\nprint(len(fruits))  # count',
    starterCode: '# Working with lists\nfruits = ["apple", "banana", "cherry"]\n\n# Print: first item, last item, length\n',
    solution: 'fruits = ["apple", "banana", "cherry"]\nprint(fruits[0])\nprint(fruits[-1])\nprint(len(fruits))',
    expectedOutput: 'apple\ncherry\n3',
    badge: 'List Builder 📋',
    validate: (code) =>
        RegExp(r'fruits\s*=\s*\[').hasMatch(code) &&
        RegExp(r'print\s*\(\s*fruits\s*\[\s*0\s*\]\s*\)').hasMatch(code) &&
        (RegExp(r'print\s*\(\s*fruits\s*\[\s*-1\s*\]\s*\)').hasMatch(code) ||
            RegExp(r'print\s*\(\s*fruits\s*\[\s*2\s*\]\s*\)').hasMatch(code)) &&
        RegExp(r'print\s*\(\s*len\s*\(\s*fruits\s*\)\s*\)').hasMatch(code),
  ),
  CodeLingoLevel(
    id: 12,
    title: 'List Methods',
    concept: 'append(), sort(), len()',
    difficulty: CodingDifficulty.intermediate,
    description:
        'Lists come with powerful built-in methods. .append(item) adds to the end. .sort() sorts in place.',
    task: 'Start with numbers = [3, 1, 4, 1, 5]. Append 9, then sort the list, then print it.',
    hint: 'numbers.append(9)\nnumbers.sort()\nprint(numbers)',
    starterCode: '# List methods\nnumbers = [3, 1, 4, 1, 5]\n\n# Append 9, sort the list, then print it\n',
    solution: 'numbers = [3, 1, 4, 1, 5]\nnumbers.append(9)\nnumbers.sort()\nprint(numbers)',
    expectedOutput: '[1, 1, 3, 4, 5, 9]',
    badge: 'List Master 🎯',
    validate: (code) =>
        RegExp(r'numbers\s*=\s*\[3,\s*1,\s*4,\s*1,\s*5\]').hasMatch(code) &&
        RegExp(r'numbers\.append\s*\(\s*9\s*\)').hasMatch(code) &&
        RegExp(r'numbers\.sort\s*\(\s*\)').hasMatch(code) &&
        RegExp(r'print\s*\(\s*numbers\s*\)').hasMatch(code),
  ),
  CodeLingoLevel(
    id: 13,
    title: 'Functions',
    concept: 'def, Parameters & return',
    difficulty: CodingDifficulty.advanced,
    description:
        'Functions are reusable, named blocks of code. def defines them.',
    task: 'Define a function greet(name) that returns "Hello, " + name + "!". Then call it with "Python" and print the result.',
    hint: 'def greet(name):\n    return "Hello, " + name + "!"\n\nprint(greet("Python"))',
    starterCode: '# Functions\n# Define greet(name) that returns a greeting\n\n',
    solution: 'def greet(name):\n    return "Hello, " + name + "!"\n\nprint(greet("Python"))',
    expectedOutput: 'Hello, Python!',
    badge: 'Function Maker ⚙️',
    validate: (code) =>
        RegExp(r'def\s+greet\s*\(\s*name\s*\)\s*:').hasMatch(code) &&
        RegExp(r'return').hasMatch(code) &&
        RegExp(r'''print\s*\(\s*greet\s*\(\s*["']Python["']\s*\)\s*\)''').hasMatch(code),
  ),
  CodeLingoLevel(
    id: 14,
    title: 'Dictionaries',
    concept: 'Key-Value Data',
    difficulty: CodingDifficulty.advanced,
    description:
        'Dictionaries store data as key: value pairs inside {}.',
    task: 'A dictionary person = {"name": "Alice", "age": 25, "city": "Paris"} is defined. Print each value on its own line.',
    hint: 'print(person["name"])\nprint(person["age"])\nprint(person["city"])',
    starterCode: '# Dictionaries\nperson = {"name": "Alice", "age": 25, "city": "Paris"}\n\n# Print each value on its own line\n',
    solution: 'person = {"name": "Alice", "age": 25, "city": "Paris"}\nprint(person["name"])\nprint(person["age"])\nprint(person["city"])',
    expectedOutput: 'Alice\n25\nParis',
    badge: 'Data Keeper 🗄️',
    validate: (code) =>
        RegExp(r'person\s*=\s*\{').hasMatch(code) &&
        RegExp(r'''print\s*\(\s*person\s*\[\s*["']name["']\s*\]\s*\)''').hasMatch(code) &&
        RegExp(r'''print\s*\(\s*person\s*\[\s*["']age["']\s*\]\s*\)''').hasMatch(code) &&
        RegExp(r'''print\s*\(\s*person\s*\[\s*["']city["']\s*\]\s*\)''').hasMatch(code),
  ),
  CodeLingoLevel(
    id: 15,
    title: 'Final Challenge',
    concept: 'All Concepts Combined',
    difficulty: CodingDifficulty.advanced,
    description:
        'Real programs combine everything: functions, loops, conditions, and data structures.',
    task: 'Write a function double_evens(numbers) that takes a list and returns a new list where even numbers are doubled and odd numbers stay the same. Test it with [1, 2, 3, 4, 5].',
    hint: 'def double_evens(numbers):\n    result = []\n    for n in numbers:\n        if n % 2 == 0:\n            result.append(n * 2)\n        else:\n            result.append(n)\n    return result\n\nprint(double_evens([1, 2, 3, 4, 5]))',
    starterCode: '# Final Challenge: double_evens function\n# Double even numbers, keep odd numbers the same\n\n',
    solution: 'def double_evens(numbers):\n    result = []\n    for n in numbers:\n        if n % 2 == 0:\n            result.append(n * 2)\n        else:\n            result.append(n)\n    return result\n\nprint(double_evens([1, 2, 3, 4, 5]))',
    expectedOutput: '[1, 4, 3, 8, 5]',
    badge: 'Python Graduate 🎓',
    validate: (code) =>
        RegExp(r'def\s+double_evens\s*\(\s*\w+\s*\)\s*:').hasMatch(code) &&
        RegExp(r'for\s+\w+\s+in').hasMatch(code) &&
        RegExp(r'if\s+.*%\s*2').hasMatch(code) &&
        RegExp(r'\.append\s*\(').hasMatch(code) &&
        RegExp(r'return').hasMatch(code) &&
        RegExp(r'double_evens\s*\(\s*\[1,\s*2,\s*3,\s*4,\s*5\]').hasMatch(code),
  ),
];
