'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Code2, CheckCircle2, XCircle, Lightbulb, RotateCcw, Star,
  Trophy, Flame, Play, Award, ArrowLeft, Terminal, ChevronRight,
  BookOpen, Zap, Target, Sparkles, Lock, GraduationCap
} from 'lucide-react'

// ── Types ────────────────────────────────────────────────────────────────────
interface Level {
  id: number
  title: string
  concept: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  description: string
  task: string
  hint: string
  starterCode: string
  solution: string
  expectedOutput: string
  badge: string
  validate: (code: string) => boolean
}

// ── 15 Levels ────────────────────────────────────────────────────────────────
const LEVELS: Level[] = [
  {
    id: 1,
    title: 'Hello, World!',
    concept: 'print() Function',
    difficulty: 'Beginner',
    description:
      'Every programmer starts here! The print() function displays text to the console — it\'s how Python speaks to the world. Strings (text) are wrapped in quotes.',
    task: 'Use the print() function to display the exact message:\n"Hello, World!"',
    hint: 'Try typing:\nprint("Hello, World!")\nDon\'t forget the comma and exclamation mark!',
    starterCode: '# Your very first Python program!\n# Use print() to say Hello to the World\n\n',
    solution: 'print("Hello, World!")',
    expectedOutput: 'Hello, World!',
    badge: 'First Code! 🚀',
    validate: (code) =>
      /print\s*\(\s*["']Hello,\s*World!["']\s*\)/.test(code.trim()),
  },
  {
    id: 2,
    title: 'Variables',
    concept: 'Storing Data',
    difficulty: 'Beginner',
    description:
      'Variables are named containers that store data. In Python you create one with name = value. Unlike many languages, you don\'t need to declare a type — Python figures it out.',
    task: 'Create a variable called name with the value "Python", then print it.',
    hint: 'Try:\nname = "Python"\nprint(name)\n\nNotice: no quotes around name in print()!',
    starterCode: '# Create a variable called name and print it\n\n',
    solution: 'name = "Python"\nprint(name)',
    expectedOutput: 'Python',
    badge: 'Variable Master 📦',
    validate: (code) =>
      /name\s*=\s*["']Python["']/.test(code) &&
      /print\s*\(\s*name\s*\)/.test(code),
  },
  {
    id: 3,
    title: 'Numbers & Math',
    concept: 'Arithmetic Operators',
    difficulty: 'Beginner',
    description:
      'Python handles numbers natively. Use + add, - subtract, * multiply, / divide (returns float), // floor divide, ** power, and % modulo (remainder).',
    task: 'Variables a = 15 and b = 4 are set. Print their: sum, difference, product, and quotient (all on separate lines).',
    hint: 'print(a + b)\nprint(a - b)\nprint(a * b)\nprint(a / b)',
    starterCode: '# Arithmetic in Python\na = 15\nb = 4\n\n# Print sum, difference, product, quotient\n',
    solution: 'a = 15\nb = 4\nprint(a + b)\nprint(a - b)\nprint(a * b)\nprint(a / b)',
    expectedOutput: '19\n11\n60\n3.75',
    badge: 'Calculator 🔢',
    validate: (code) => {
      const prints = (code.match(/print\s*\(/g) || []).length
      return (
        /a\s*=\s*15/.test(code) &&
        /b\s*=\s*4/.test(code) &&
        prints >= 4 &&
        /[+\-*/]/.test(code)
      )
    },
  },
  {
    id: 4,
    title: 'String Power',
    concept: 'String Concatenation',
    difficulty: 'Beginner',
    description:
      'Strings are sequences of characters in quotes. Combine them with + (concatenation). You can also use f-strings: f"Hello, {name}!" for cleaner formatting.',
    task: 'Variables first_name = "Hello" and last_name = "Python" are set. Print them joined with a space between them.',
    hint: 'Use the + operator:\nprint(first_name + " " + last_name)\nOr f-string:\nprint(f"{first_name} {last_name}")',
    starterCode: '# String concatenation\nfirst_name = "Hello"\nlast_name = "Python"\n\n# Join and print with a space\n',
    solution: 'first_name = "Hello"\nlast_name = "Python"\nprint(first_name + " " + last_name)',
    expectedOutput: 'Hello Python',
    badge: 'Word Smith 📝',
    validate: (code) =>
      /first_name\s*=\s*["']Hello["']/.test(code) &&
      /last_name\s*=\s*["']Python["']/.test(code) &&
      /print\s*\(.*first_name.*last_name|print\s*\(.*f["']/.test(code),
  },
  {
    id: 5,
    title: 'Type Conversion',
    concept: 'int(), str(), float()',
    difficulty: 'Beginner',
    description:
      'Python has types: int (42), float (3.14), str ("hello"), bool (True/False). Use int(), float(), str() to convert between them. input() always returns a string!',
    task: 'The string "42" is stored in num_string. Convert it to an integer, add 8, then print: "The answer is: 50"',
    hint: 'num = int(num_string)\nresult = num + 8\nprint("The answer is: " + str(result))',
    starterCode: '# Type conversion\nnum_string = "42"\n\n# Convert to int, add 8, print with message\n',
    solution: 'num_string = "42"\nnum = int(num_string)\nresult = num + 8\nprint("The answer is: " + str(result))',
    expectedOutput: 'The answer is: 50',
    badge: 'Type Wizard 🔮',
    validate: (code) =>
      /int\s*\(/.test(code) &&
      /\+\s*8|8\s*\+/.test(code) &&
      /print\s*\(.*[Tt]he answer is/.test(code),
  },
  {
    id: 6,
    title: 'User Input',
    concept: 'input() Function',
    difficulty: 'Beginner',
    description:
      'The input() function pauses your program and waits for the user to type something. It always returns a string. Pass a prompt string to show the user what to enter.',
    task: 'Ask the user "Enter your name: " using input(). Store the result and print: "Welcome, [name]!"',
    hint: 'name = input("Enter your name: ")\nprint("Welcome, " + name + "!")',
    starterCode: '# User input\n# Ask for the user\'s name and welcome them\n\n',
    solution: 'name = input("Enter your name: ")\nprint("Welcome, " + name + "!")',
    expectedOutput: 'Welcome, [user\'s name]!',
    badge: 'Listener 👂',
    validate: (code) =>
      /input\s*\(\s*["']Enter your name.*["']\s*\)/.test(code) &&
      /print\s*\(.*[Ww]elcome/.test(code),
  },
  {
    id: 7,
    title: 'Making Decisions',
    concept: 'if / else',
    difficulty: 'Intermediate',
    description:
      'Conditional statements let programs make decisions. if checks a condition (True/False). The indented block only runs when the condition is True. else handles the opposite.',
    task: 'age = 20 is set. If age is 18 or older, print "You can vote!" otherwise print "Too young to vote."',
    hint: 'if age >= 18:\n    print("You can vote!")\nelse:\n    print("Too young to vote.")\n\n(Use 4 spaces for indentation!)',
    starterCode: '# if / else decision making\nage = 20\n\n# Check if old enough to vote\n',
    solution: 'age = 20\nif age >= 18:\n    print("You can vote!")\nelse:\n    print("Too young to vote.")',
    expectedOutput: 'You can vote!',
    badge: 'Decision Maker ⚖️',
    validate: (code) =>
      /age\s*=\s*20/.test(code) &&
      /if\s+age\s*>=\s*18/.test(code) &&
      /print\s*\(\s*["']You can vote!["']\s*\)/.test(code) &&
      /else\s*:/.test(code),
  },
  {
    id: 8,
    title: 'Chain Conditions',
    concept: 'elif Statements',
    difficulty: 'Intermediate',
    description:
      'elif (else-if) handles multiple conditions in sequence. Python checks each in order and runs the first matching block. Once a match is found, the rest are skipped.',
    task: 'score = 85. Print the letter grade: "A" (≥90), "B" (≥80), "C" (≥70), or "F" (below 70).',
    hint: 'if score >= 90:\n    print("A")\nelif score >= 80:\n    print("B")\nelif score >= 70:\n    print("C")\nelse:\n    print("F")',
    starterCode: '# Grade calculator using elif\nscore = 85\n\n# Print A, B, C, or F\n',
    solution: 'score = 85\nif score >= 90:\n    print("A")\nelif score >= 80:\n    print("B")\nelif score >= 70:\n    print("C")\nelse:\n    print("F")',
    expectedOutput: 'B',
    badge: 'Logic Chain 🔗',
    validate: (code) =>
      /score\s*=\s*85/.test(code) &&
      /if\s+score/.test(code) &&
      /elif\s+score/.test(code) &&
      /print\s*\(\s*["']B["']\s*\)/.test(code),
  },
  {
    id: 9,
    title: 'While Loops',
    concept: 'Repeating with while',
    difficulty: 'Intermediate',
    description:
      'while loops repeat a block as long as a condition is True. Always update the condition variable inside the loop — otherwise it runs forever (infinite loop)!',
    task: 'Use a while loop with a count variable to print the numbers 1 through 5, one per line.',
    hint: 'count = 1\nwhile count <= 5:\n    print(count)\n    count += 1\n\n(count += 1 is shorthand for count = count + 1)',
    starterCode: '# While loop\n# Print numbers 1 to 5 using a while loop\n\n',
    solution: 'count = 1\nwhile count <= 5:\n    print(count)\n    count += 1',
    expectedOutput: '1\n2\n3\n4\n5',
    badge: 'Loop Starter 🔄',
    validate: (code) =>
      /count\s*=\s*1/.test(code) &&
      /while\s+count\s*<=\s*5/.test(code) &&
      /print\s*\(\s*count\s*\)/.test(code) &&
      /count\s*\+=\s*1|count\s*=\s*count\s*\+\s*1/.test(code),
  },
  {
    id: 10,
    title: 'For Loops',
    concept: 'Iterating with for & range()',
    difficulty: 'Intermediate',
    description:
      'for loops iterate over sequences. range(start, stop) generates numbers from start up to (not including) stop. range(5) = 0,1,2,3,4. range(1,6) = 1,2,3,4,5.',
    task: 'Use a for loop with range(1, 6) to print each number 1–5, each multiplied by 2.',
    hint: 'for i in range(1, 6):\n    print(i * 2)',
    starterCode: '# For loop with range\n# Print 1-5 each multiplied by 2\n\n',
    solution: 'for i in range(1, 6):\n    print(i * 2)',
    expectedOutput: '2\n4\n6\n8\n10',
    badge: 'Range Rider 🏇',
    validate: (code) =>
      /for\s+\w+\s+in\s+range\s*\(\s*1\s*,\s*6\s*\)/.test(code) &&
      /print\s*\(/.test(code) &&
      /\*\s*2|2\s*\*/.test(code),
  },
  {
    id: 11,
    title: 'Lists',
    concept: 'Creating & Accessing Lists',
    difficulty: 'Intermediate',
    description:
      'Lists are ordered, mutable collections. Create with [item1, item2]. Access by index: list[0] (first), list[-1] (last). Get count with len(). They\'re one of Python\'s most useful data structures!',
    task: 'A list fruits = ["apple", "banana", "cherry"] is defined. Print the first item, the last item, and the total count of items.',
    hint: 'print(fruits[0])    # first item\nprint(fruits[-1])   # last item\nprint(len(fruits))  # count',
    starterCode: '# Working with lists\nfruits = ["apple", "banana", "cherry"]\n\n# Print: first item, last item, length\n',
    solution: 'fruits = ["apple", "banana", "cherry"]\nprint(fruits[0])\nprint(fruits[-1])\nprint(len(fruits))',
    expectedOutput: 'apple\ncherry\n3',
    badge: 'List Builder 📋',
    validate: (code) =>
      /fruits\s*=\s*\[/.test(code) &&
      /print\s*\(\s*fruits\s*\[\s*0\s*\]\s*\)/.test(code) &&
      /print\s*\(\s*fruits\s*\[\s*-1\s*\]\s*\)|print\s*\(\s*fruits\s*\[\s*2\s*\]\s*\)/.test(code) &&
      /print\s*\(\s*len\s*\(\s*fruits\s*\)\s*\)/.test(code),
  },
  {
    id: 12,
    title: 'List Methods',
    concept: 'append(), sort(), len()',
    difficulty: 'Intermediate',
    description:
      'Lists come with powerful built-in methods. .append(item) adds to the end. .sort() sorts in place. .remove(item) deletes by value. .pop() removes the last item. All modify the list directly!',
    task: 'Start with numbers = [3, 1, 4, 1, 5]. Append 9, then sort the list, then print it.',
    hint: 'numbers.append(9)\nnumbers.sort()\nprint(numbers)',
    starterCode: '# List methods\nnumbers = [3, 1, 4, 1, 5]\n\n# Append 9, sort the list, then print it\n',
    solution: 'numbers = [3, 1, 4, 1, 5]\nnumbers.append(9)\nnumbers.sort()\nprint(numbers)',
    expectedOutput: '[1, 1, 3, 4, 5, 9]',
    badge: 'List Master 🎯',
    validate: (code) =>
      /numbers\s*=\s*\[3,\s*1,\s*4,\s*1,\s*5\]/.test(code) &&
      /numbers\.append\s*\(\s*9\s*\)/.test(code) &&
      /numbers\.sort\s*\(\s*\)/.test(code) &&
      /print\s*\(\s*numbers\s*\)/.test(code),
  },
  {
    id: 13,
    title: 'Functions',
    concept: 'def, Parameters & return',
    difficulty: 'Advanced',
    description:
      'Functions are reusable, named blocks of code. def defines them. Parameters receive input values. return sends a value back. Call a function by name with (). They make code modular and reusable!',
    task: 'Define a function greet(name) that returns "Hello, " + name + "!". Then call it with "Python" and print the result.',
    hint: 'def greet(name):\n    return "Hello, " + name + "!"\n\nprint(greet("Python"))',
    starterCode: '# Functions\n# Define greet(name) that returns a greeting\n\n',
    solution: 'def greet(name):\n    return "Hello, " + name + "!"\n\nprint(greet("Python"))',
    expectedOutput: 'Hello, Python!',
    badge: 'Function Maker ⚙️',
    validate: (code) =>
      /def\s+greet\s*\(\s*name\s*\)\s*:/.test(code) &&
      /return/.test(code) &&
      /print\s*\(\s*greet\s*\(\s*["']Python["']\s*\)\s*\)/.test(code),
  },
  {
    id: 14,
    title: 'Dictionaries',
    concept: 'Key-Value Data',
    difficulty: 'Advanced',
    description:
      'Dictionaries store data as key: value pairs inside {}. Access values with dict["key"]. Add with dict["key"] = value. Check membership with "key" in dict. Perfect for structured data!',
    task: 'A dictionary person = {"name": "Alice", "age": 25, "city": "Paris"} is defined. Print each value on its own line.',
    hint: 'print(person["name"])\nprint(person["age"])\nprint(person["city"])',
    starterCode: '# Dictionaries\nperson = {"name": "Alice", "age": 25, "city": "Paris"}\n\n# Print each value on its own line\n',
    solution: 'person = {"name": "Alice", "age": 25, "city": "Paris"}\nprint(person["name"])\nprint(person["age"])\nprint(person["city"])',
    expectedOutput: 'Alice\n25\nParis',
    badge: 'Data Keeper 🗄️',
    validate: (code) =>
      /person\s*=\s*\{/.test(code) &&
      /print\s*\(\s*person\s*\[\s*["']name["']\s*\]\s*\)/.test(code) &&
      /print\s*\(\s*person\s*\[\s*["']age["']\s*\]\s*\)/.test(code) &&
      /print\s*\(\s*person\s*\[\s*["']city["']\s*\]\s*\)/.test(code),
  },
  {
    id: 15,
    title: 'Final Challenge',
    concept: 'All Concepts Combined',
    difficulty: 'Advanced',
    description:
      'Real programs combine everything: functions, loops, conditions, and data structures. You now know enough Python to build genuinely useful software. Time to prove it!',
    task: 'Write a function double_evens(numbers) that takes a list and returns a new list where even numbers are doubled and odd numbers stay the same. Test it with [1, 2, 3, 4, 5].',
    hint: 'def double_evens(numbers):\n    result = []\n    for n in numbers:\n        if n % 2 == 0:\n            result.append(n * 2)\n        else:\n            result.append(n)\n    return result\n\nprint(double_evens([1, 2, 3, 4, 5]))',
    starterCode: '# Final Challenge: double_evens function\n# Double even numbers, keep odd numbers the same\n\n',
    solution: 'def double_evens(numbers):\n    result = []\n    for n in numbers:\n        if n % 2 == 0:\n            result.append(n * 2)\n        else:\n            result.append(n)\n    return result\n\nprint(double_evens([1, 2, 3, 4, 5]))',
    expectedOutput: '[1, 4, 3, 8, 5]',
    badge: 'Python Graduate 🎓',
    validate: (code) =>
      /def\s+double_evens\s*\(\s*\w+\s*\)\s*:/.test(code) &&
      /for\s+\w+\s+in/.test(code) &&
      /if\s+.*%\s*2/.test(code) &&
      /\.append\s*\(/.test(code) &&
      /return/.test(code) &&
      /double_evens\s*\(\s*\[1,\s*2,\s*3,\s*4,\s*5\]/.test(code),
  },
]

// ── Difficulty config ────────────────────────────────────────────────────────
const DIFFICULTY_CONFIG = {
  Beginner:     { color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
  Intermediate: { color: 'bg-amber-100 text-amber-700',    dot: 'bg-amber-500'   },
  Advanced:     { color: 'bg-red-100 text-red-700',        dot: 'bg-red-500'     },
}

// ── Persistent storage helpers ───────────────────────────────────────────────
const STORAGE_KEY = 'codelingo-progress'

interface Progress {
  completed: number[]
  streak: number
  lastDate: string
}

function loadProgress(): Progress {
  if (typeof window === 'undefined') return { completed: [], streak: 0, lastDate: '' }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : { completed: [], streak: 0, lastDate: '' }
  } catch {
    return { completed: [], streak: 0, lastDate: '' }
  }
}

function saveProgress(p: Progress) {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(p))
}

// ── Main Component ───────────────────────────────────────────────────────────
export default function CodeLingoPage() {
  const router = useRouter()
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const [progress, setProgress] = useState<Progress>({ completed: [], streak: 0, lastDate: '' })
  const [currentIdx, setCurrentIdx] = useState(0)
  const [codes, setCodes] = useState<Record<number, string>>({})
  const [result, setResult] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [showHint, setShowHint] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const [wrongAttempts, setWrongAttempts] = useState(0)
  const [newBadge, setNewBadge] = useState<string | null>(null)
  const [showBadgeToast, setShowBadgeToast] = useState(false)

  const level = LEVELS[currentIdx]
  const code = codes[level.id] ?? level.starterCode

  // Load progress on mount
  useEffect(() => {
    const p = loadProgress()
    setProgress(p)
  }, [])

  // Reset per-level UI state when switching levels
  useEffect(() => {
    setResult('idle')
    setShowHint(false)
    setShowSolution(false)
    setWrongAttempts(0)
  }, [currentIdx])

  const setCode = (val: string) =>
    setCodes(prev => ({ ...prev, [level.id]: val }))

  // Tab key → insert 4 spaces
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const ta = textareaRef.current!
      const start = ta.selectionStart
      const end = ta.selectionEnd
      const next = code.substring(0, start) + '    ' + code.substring(end)
      setCode(next)
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 4
      })
    }
  }

  const handleRun = () => {
    const trimmed = code.trim()
    if (!trimmed || trimmed === level.starterCode.trim()) return

    const isCorrect = level.validate(code)
    setResult(isCorrect ? 'correct' : 'wrong')
    setShowHint(false)

    if (isCorrect) {
      const today = new Date().toDateString()
      const alreadyDone = progress.completed.includes(level.id)
      let newCompleted = progress.completed
      let newStreak = progress.streak

      if (!alreadyDone) {
        newCompleted = [...progress.completed, level.id]
        // Streak: increment if last activity was yesterday or today
        const last = progress.lastDate
        const yesterday = new Date(Date.now() - 86_400_000).toDateString()
        if (last === today || last === yesterday) newStreak += 1
        else newStreak = 1

        const updated: Progress = { completed: newCompleted, streak: newStreak, lastDate: today }
        setProgress(updated)
        saveProgress(updated)

        // Show badge toast
        setNewBadge(level.badge)
        setShowBadgeToast(true)
        setTimeout(() => setShowBadgeToast(false), 3500)
      } else {
        const updated = { ...progress, lastDate: today }
        setProgress(updated)
        saveProgress(updated)
      }
    } else {
      const next = wrongAttempts + 1
      setWrongAttempts(next)
      if (next >= 3) setShowSolution(true)
    }
  }

  const handleReset = () => {
    setCode(level.starterCode)
    setResult('idle')
    setShowHint(false)
    setShowSolution(false)
    setWrongAttempts(0)
  }

  const selectLevel = (idx: number) => {
    // Can always go to any completed level + the next unlocked one
    const targetLevel = LEVELS[idx]
    const isUnlocked =
      idx === 0 ||
      progress.completed.includes(LEVELS[idx - 1].id) ||
      progress.completed.includes(targetLevel.id)
    if (!isUnlocked) return
    setCurrentIdx(idx)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const completedCount = progress.completed.length
  const overallPct = Math.round((completedCount / LEVELS.length) * 100)
  const isLevelDone = progress.completed.includes(level.id)

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">

      {/* ── Badge Toast ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showBadgeToast && newBadge && (
          <motion.div
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999] bg-yellow-400 text-slate-900 px-6 py-3 rounded-2xl shadow-2xl font-black text-lg flex items-center gap-3"
          >
            <Award size={22} />
            Badge Earned: {newBadge}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-4 py-3 flex items-center gap-4">
          {/* Back */}
          <button
            onClick={() => router.push('/student/games')}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition text-slate-500 dark:text-slate-400"
          >
            <ArrowLeft size={20} />
          </button>

          {/* Logo */}
          <div className="flex items-center gap-2 mr-auto">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-blue-500 rounded-xl flex items-center justify-center shadow-md">
              <Code2 size={20} className="text-white" />
            </div>
            <div>
              <h1 className="font-black text-slate-900 dark:text-white text-lg leading-none">CodeLingo</h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Python Learning</p>
            </div>
          </div>

          {/* Progress */}
          <div className="hidden sm:flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-slate-400 dark:text-slate-500 font-medium">{completedCount}/{LEVELS.length}</span>
              <div className="w-32 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${overallPct}%` }}
                  transition={{ duration: 0.6 }}
                />
              </div>
              <span className="text-slate-400 dark:text-slate-500 font-medium text-xs">{overallPct}%</span>
            </div>
          </div>

          {/* Streak */}
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-black text-sm ${
            progress.streak > 0
              ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
          }`}>
            <Flame size={16} />
            <span>{progress.streak}</span>
          </div>

          {/* Trophy if all done */}
          {completedCount === LEVELS.length && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 font-black text-sm">
              <Trophy size={16} />
              <span>Grad!</span>
            </div>
          )}
        </div>

        {/* Full-width progress bar */}
        <div className="h-0.5 bg-slate-100 dark:bg-slate-800">
          <motion.div
            className="h-full bg-gradient-to-r from-blue-500 to-blue-600"
            initial={{ width: 0 }}
            animate={{ width: `${overallPct}%` }}
            transition={{ duration: 0.6 }}
          />
        </div>
      </header>

      {/* ── Body ────────────────────────────────────────────────────────── */}
      <div className="flex flex-1 max-w-[1400px] mx-auto w-full">

        {/* ── Sidebar ──────────────────────────────────────────────────── */}
        <aside className="hidden lg:flex flex-col w-64 xl:w-72 flex-shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-[57px] h-[calc(100vh-57px)] overflow-y-auto">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <BookOpen size={12} /> Curriculum
            </h2>
          </div>

          <nav className="flex-1 p-3 space-y-1">
            {LEVELS.map((l, idx) => {
              const isDone = progress.completed.includes(l.id)
              const isCurrent = idx === currentIdx
              const isUnlocked =
                idx === 0 ||
                progress.completed.includes(LEVELS[idx - 1].id) ||
                progress.completed.includes(l.id)
              const diff = DIFFICULTY_CONFIG[l.difficulty]

              return (
                <button
                  key={l.id}
                  onClick={() => selectLevel(idx)}
                  disabled={!isUnlocked}
                  className={`w-full text-left px-3 py-2.5 rounded-xl transition-all flex items-center gap-3 group ${
                    isCurrent
                      ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'
                      : isDone
                      ? 'hover:bg-slate-50 dark:hover:bg-slate-800'
                      : isUnlocked
                      ? 'hover:bg-slate-50 dark:hover:bg-slate-800'
                      : 'opacity-40 cursor-not-allowed'
                  }`}
                >
                  {/* Status icon */}
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-black ${
                    isDone
                      ? 'bg-green-500 text-white'
                      : isCurrent
                      ? 'bg-blue-600 text-white'
                      : isUnlocked
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      : 'bg-slate-100 dark:bg-slate-800'
                  }`}>
                    {isDone ? <CheckCircle2 size={14} /> : isUnlocked ? l.id : <Lock size={12} />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-bold truncate ${
                      isCurrent ? 'text-blue-700 dark:text-blue-300' :
                      isDone ? 'text-slate-600 dark:text-slate-300' :
                      'text-slate-500 dark:text-slate-400'
                    }`}>{l.title}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${diff.dot}`} />
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{l.concept}</p>
                    </div>
                  </div>

                  {isCurrent && <ChevronRight size={14} className="text-blue-500 flex-shrink-0" />}
                </button>
              )
            })}
          </nav>

          {/* Sidebar footer */}
          <div className="p-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500 font-medium">
              <span>{completedCount} completed</span>
              <span className="flex items-center gap-1">
                <Star size={11} className="text-yellow-400 fill-yellow-400" />
                {completedCount * 10} XP
              </span>
            </div>
          </div>
        </aside>

        {/* ── Main content ─────────────────────────────────────────────── */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 space-y-6 min-w-0">

          {/* Level header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                  Level {level.id} of {LEVELS.length}
                </span>
                <span className={`px-2 py-0.5 text-[10px] font-black rounded-full ${DIFFICULTY_CONFIG[level.difficulty].color}`}>
                  {level.difficulty}
                </span>
                {isLevelDone && (
                  <span className="px-2 py-0.5 text-[10px] font-black rounded-full bg-green-100 text-green-700 flex items-center gap-1">
                    <CheckCircle2 size={10} /> Completed
                  </span>
                )}
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">{level.title}</h2>
              <p className="text-blue-600 dark:text-blue-400 font-bold text-sm mt-0.5">{level.concept}</p>
            </div>

            {/* Mobile level nav */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                onClick={() => currentIdx > 0 && selectLevel(currentIdx - 1)}
                disabled={currentIdx === 0}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-sm disabled:opacity-30"
              >←</button>
              <span className="text-sm text-slate-500 font-medium">{currentIdx + 1}/{LEVELS.length}</span>
              <button
                onClick={() => {
                  const next = currentIdx + 1
                  if (next < LEVELS.length) selectLevel(next)
                }}
                disabled={
                  currentIdx === LEVELS.length - 1 ||
                  !progress.completed.includes(level.id)
                }
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-sm disabled:opacity-30"
              >→</button>
            </div>
          </div>

          {/* Two-column layout on large screens */}
          <div className="grid xl:grid-cols-2 gap-6">

            {/* Left: Info + Editor */}
            <div className="space-y-5">
              {/* Description */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <BookOpen size={12} /> What You'll Learn
                </h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{level.description}</p>
              </div>

              {/* Task */}
              <div className="bg-blue-50 dark:bg-blue-950/40 rounded-2xl border border-blue-200 dark:border-blue-900 p-5">
                <h3 className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <Target size={12} /> Your Task
                </h3>
                <p className="text-slate-700 dark:text-slate-200 text-sm leading-relaxed font-medium whitespace-pre-line">
                  {level.task}
                </p>
              </div>

              {/* Code Editor */}
              <div className="rounded-2xl overflow-hidden border border-slate-700 shadow-xl">
                {/* Editor header */}
                <div className="bg-[#161b22] px-4 py-3 flex items-center justify-between border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
                      <div className="w-3 h-3 rounded-full bg-[#febc2e]" />
                      <div className="w-3 h-3 rounded-full bg-[#28c840]" />
                    </div>
                    <span className="text-[11px] font-bold text-slate-500 ml-2 font-mono">solution.py</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    <Terminal size={11} /> Python 3
                  </div>
                </div>

                {/* Line numbers + textarea */}
                <div className="bg-[#0d1117] flex" style={{ minHeight: '220px' }}>
                  <div className="select-none text-right pr-4 pt-4 pb-4 pl-3 text-slate-600 font-mono text-xs leading-6 border-r border-white/5 min-w-[40px]">
                    {code.split('\n').map((_, i) => (
                      <div key={i}>{i + 1}</div>
                    ))}
                  </div>
                  <textarea
                    ref={textareaRef}
                    value={code}
                    onChange={e => setCode(e.target.value)}
                    onKeyDown={handleKeyDown}
                    spellCheck={false}
                    autoCorrect="off"
                    autoCapitalize="off"
                    className="flex-1 bg-transparent text-[#e6edf3] font-mono text-xs leading-6 resize-none outline-none p-4 caret-blue-400 placeholder-slate-600"
                    style={{ minHeight: '220px', tabSize: 4 }}
                  />
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-3 flex-wrap">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleRun}
                  className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black text-sm shadow-md shadow-blue-600/20 transition-colors"
                >
                  <Play size={16} fill="currentColor" /> Run Code
                </motion.button>

                <button
                  onClick={() => { setShowHint(h => !h); setShowSolution(false) }}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all border ${
                    showHint
                      ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-300'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-yellow-300'
                  }`}
                >
                  <Lightbulb size={16} /> Hint
                </button>

                <button
                  onClick={handleReset}
                  className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-red-300 text-slate-500 dark:text-slate-400 hover:text-red-500 rounded-xl font-bold text-sm transition-all"
                >
                  <RotateCcw size={15} /> Reset
                </button>

                {/* Next level button */}
                {isLevelDone && currentIdx < LEVELS.length - 1 && (
                  <motion.button
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => selectLevel(currentIdx + 1)}
                    className="ml-auto flex items-center gap-2 px-4 py-2.5 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 rounded-xl font-bold text-sm"
                  >
                    Next Level <ChevronRight size={16} />
                  </motion.button>
                )}
              </div>

              {/* Hint panel */}
              <AnimatePresence>
                {showHint && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-2xl p-4"
                  >
                    <p className="text-xs font-black text-yellow-700 dark:text-yellow-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                      <Lightbulb size={13} /> Hint
                    </p>
                    <pre className="text-sm text-yellow-800 dark:text-yellow-200 font-mono leading-relaxed whitespace-pre-wrap">{level.hint}</pre>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right: Expected output + Feedback */}
            <div className="space-y-5">
              {/* Expected output */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <Terminal size={14} className="text-slate-400" />
                  <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Expected Output</h3>
                </div>
                <div className="bg-[#0d1117] p-5 font-mono text-sm text-green-400 leading-relaxed">
                  <pre className="whitespace-pre-wrap">{level.expectedOutput}</pre>
                </div>
              </div>

              {/* Result feedback */}
              <AnimatePresence mode="wait">
                {result === 'correct' && (
                  <motion.div
                    key="correct"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl p-6 text-center"
                  >
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.4 }}
                      className="w-16 h-16 bg-green-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/30"
                    >
                      <CheckCircle2 size={36} className="text-white" />
                    </motion.div>
                    <h3 className="text-xl font-black text-green-700 dark:text-green-300 mb-2">
                      {isLevelDone ? 'Already Mastered!' : 'Correct! 🎉'}
                    </h3>
                    <p className="text-green-600 dark:text-green-400 text-sm font-medium mb-4">
                      {isLevelDone
                        ? 'Great review! Your solution is correct.'
                        : `You earned the "${level.badge}" badge!`}
                    </p>
                    {!isLevelDone && (
                      <div className="inline-flex items-center gap-2 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 px-4 py-2 rounded-xl font-black text-sm">
                        <Award size={16} /> {level.badge}
                      </div>
                    )}
                  </motion.div>
                )}

                {result === 'wrong' && (
                  <motion.div
                    key="wrong"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-5"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-red-500 rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
                        <XCircle size={22} className="text-white" />
                      </div>
                      <div>
                        <h3 className="font-black text-red-700 dark:text-red-300">Not quite right</h3>
                        <p className="text-red-500 text-xs font-medium">
                          {wrongAttempts < 3
                            ? `Attempt ${wrongAttempts}/3 — keep trying!`
                            : 'Check the solution below 👇'}
                        </p>
                      </div>
                    </div>

                    <p className="text-red-600 dark:text-red-400 text-sm font-medium mb-3">
                      Your code doesn't match the expected output yet. Check the hints or review the task description.
                    </p>

                    {/* Show solution after 3 wrong attempts */}
                    {showSolution && (
                      <div className="mt-4">
                        <p className="text-xs font-black text-red-500 dark:text-red-400 uppercase tracking-widest mb-2">Expected Solution:</p>
                        <div className="bg-[#0d1117] rounded-xl p-4 font-mono text-xs text-green-400 leading-relaxed overflow-x-auto">
                          <pre>{level.solution}</pre>
                        </div>
                        <p className="text-xs text-red-400 dark:text-red-500 mt-2 font-medium">
                          Study it, then reset and type it yourself to build muscle memory!
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}

                {result === 'idle' && (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5"
                  >
                    <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Zap size={12} /> How It Works
                    </h3>
                    <ol className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
                      {[
                        'Read the task description carefully',
                        'Write your Python code in the editor',
                        'Click Run Code to check your answer',
                        'Use Hint if you\'re stuck — no shame!',
                        'Earn a badge when you get it right 🏅',
                      ].map((step, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10px] font-black flex items-center justify-center flex-shrink-0 mt-0.5">
                            {i + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Earned badges panel */}
              {progress.completed.length > 0 && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
                  <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Trophy size={12} className="text-yellow-400" /> Earned Badges
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {LEVELS.filter(l => progress.completed.includes(l.id)).map(l => (
                      <span
                        key={l.id}
                        className="px-2.5 py-1 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-300 text-xs font-bold rounded-lg"
                      >
                        {l.badge}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Completion card */}
              {completedCount === LEVELS.length && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl p-6 text-center text-white shadow-xl"
                >
                  <GraduationCap size={40} className="mx-auto mb-3" />
                  <h3 className="text-2xl font-black mb-2">Python Graduate! 🎓</h3>
                  <p className="text-blue-200 text-sm">
                    You've completed all 15 levels. You now know the fundamentals of Python!
                  </p>
                </motion.div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
