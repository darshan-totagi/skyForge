export interface ReferenceTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface LessonChallenge {
  title: string;
  prompt: string;
  hint: string;
  solutionCode: string;
  solutionOutput: string;
}

export interface LessonSection {
  stepLabel?: string;
  heading: string;
  body: string;
  analogy?: string;
  bulletPoints?: { label: string; desc: string }[];
  table?: ReferenceTable;
  code?: string;
  codeTitle?: string;
  codeOutput?: string;
  tip?: string;
  mistake?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseLesson {
  id: number;
  title: string;
  duration: string;
  summary: string;
  goals: string[];
  sections: LessonSection[];
  challenge: LessonChallenge;
  keyTakeaways: string[];
  quiz: QuizQuestion[];
}

export interface Course {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  duration: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  image: string;
  price: string;
  priceAmount: number;
  originalPrice?: string;
  lessons: number;
  rating: number;
  reviews: number;
  students: number;
  author: string;
  highlights: string[];
  lessonItems: CourseLesson[];
}

export const COURSES: Course[] = [
  {
    id: 1,
    title: "Python Certification",
    subtitle: "5 Step-by-Step Lessons • Cheat Sheets • Live-Style Outputs • Certificate",
    description:
    "Learn Python the clear, practical way through 5 step-wise lessons packed with plain-English analogies, cheat-sheet tables, syntax-highlighted code snippets with outputs, practice challenges, and MCQ checkpoints. Complete all 5 lessons to unlock your SkyForger Python Certificate.",
    category: "Certification",
    duration: "5 Lessons",
    level: "Beginner",
    image:
      "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=1000&auto=format&fit=crop",
    price: "₹199",
    priceAmount: 199,
    originalPrice: "₹999",
    lessons: 5,
    rating: 4.9,
    reviews: 340,
    students: 1850,
    author: "SkyForger Academy",
    highlights: [
      "Step-by-step lessons with analogies & comparison tables",
      "IDE-style Python snippets paired with console outputs",
      "Hands-on practice challenges with revealable solutions",
      "MCQ checkpoints & printable SkyForger Certificate (₹199)",
    ],
    lessonItems: [
      {
        id: 1,
        title: "Python Basics & Variables",
        duration: "22 min read",
        summary:
        "Start from zero: learn how Python runs, store data in variables, master core types, operators, strings, and build your first mini calculator.",
        goals: [
          "Write and read clean Python syntax using indentation",
          "Choose the right core data type (int, float, str, bool, None)",
          "Perform math and comparisons without subtle bugs",
          "Convert user input and format strings cleanly with f-strings",
        ],
        sections: [
          {
            stepLabel: "Step 1",
            heading: "Meet Python — Readable Code That Just Works",
            body:
              "Python is designed to read almost like plain English. Created by Guido van Rossum, it lets you focus on solving problems instead of fighting complicated punctuation like semicolons and curly braces.\n\nIt is an interpreted language, meaning Python runs your code line by line from top to bottom. That's why Python powers Instagram, YouTube, Netflix recommendation pipelines, AI models, and automation scripts everywhere.",
            analogy:
              "If C++ is like building a car engine from raw bolts, Python is like driving a smooth automatic — you get where you're going fast without memorizing extra boilerplate.",
            codeTitle: "01_hello.py",
            code: `# Lines starting with # are comments(notes for humans)
            name = "Aarav"
goal = "become Python certified"

print(f"Hi {name}! Ready to {goal}?")
print("2 + 2 =", 2 + 2)`,
          codeOutput: `Hi Aarav! Ready to become Python certified?
2 + 2 = 4`,
          tip: "Python uses 4 spaces of indentation (PEP 8 standard) to mark code blocks. Stay consistent — never mix tabs and spaces.",
          },
      {
        stepLabel: "Step 2",
        heading: "Variables & Naming Rules",
        body:
              "A variable lets you give a name to a value so you can reuse and update it later. Python is dynamically typed, which means you never have to write `int age = 21` — just write `age = 21` and Python figures out the type automatically.",
            analogy:
              "Think of a variable as a sticky-note label placed on a box. You can peel the label off the box holding 21 and stick it on a box holding 'twenty-one' whenever you reassign it.",
            bulletPoints: [
              { label: "Use snake_case", desc: "Prefer `student_name` over `StudentName` or `x1` for variables." },
              { label: "Start properly", desc: "Names must start with a letter or underscore (_), never a digit." },
              { label: "Case-sensitive", desc: "`score`, `Score`, and `SCORE` are three completely different variables." },
              { label: "Avoid keywords", desc: "Don't name variables `if`, `for`, `class`, `def`, or `return `." },
            ],
            codeTitle: "02_variables.py",
            code: `# Assigning multiple variables cleanly in one line
student_name, lessons_done, paid = "Priya", 1, True

print(student_name)
print("Lessons completed:", lessons_done)

# Updating a variable using its previous value
lessons_done = lessons_done + 1
print("Now completed:", lessons_done)`,
          codeOutput: `Priya
Lessons completed: 1
Now completed: 2`,
          },
{
    stepLabel: "Step 3",
      heading: "The 5 Core Data Types",
        body:
              "Every value in Python has a type that determines what you can do with it — you can divide two numbers, capitalize a string, or flip a boolean. Check any value's type anytime with the built-in `type()` function.",
            table: {
              caption: "Python Core Data Types at a Glance",
              headers: ["Type", "Meaning", "Examples", "Common Use"],
              rows: [
                ["int", "Whole number", "0, 21, -5, 1000", "Counts, ages, IDs, indexes"],
                ["float", "Decimal number", "3.14, 199.5, -0.5", "Prices, scores, measurements"],
                ["str", "Text sequence", "\"Python\", 'Hi'", "Names, messages, emails"],
                ["bool", "True / False", "True, False", "Conditions, flags, checks"],
                ["NoneType", "Empty / missing", "None", "Unset values, empty returns"],
              ],
            },
            codeTitle: "03_types.py",
            code: `age = 21
  rating = 4.9
  course = "Python"
  is_active = True
  certificate = None

print(type(age))
print(type(rating))
print(type(course))
print(type(is_active))
print(type(certificate))`,
    codeOutput: `<class 'int'>
<class 'float'>
<class 'str'>
<class 'bool'>
<class 'NoneType'>`,
          },
{
    stepLabel: "Step 4",
      heading: "Operators: Math & Comparisons",
        body:
              "Python gives you everyday math operators plus a few super useful extras (`//`, `%`, `**`). Always notice the difference between `/` (decimal division) and `//` (whole-number floor division).",
  table: {
    caption: "Essential Python Operators",
      headers: ["Operator", "Name", "Example", "Result"],
        rows: [
          ["+", "Addition", "7 + 3", "10"],
          ["-", "Subtraction", "7 - 3", "4"],
          ["*", "Multiplication", "7 * 3", "21"],
          ["/", "True Division", "7 / 2", "3.5 (always float)"],
          ["//", "Floor Division", "7 // 2", "3 (rounds down)"],
          ["%", "Modulus (remainder)", "7 % 2", "1 (great for even/odd)"],
          ["**", "Power / Exponent", "2 ** 4", "16"],
          ["== / !=", "Equal / Not equal", "5 == 5 / 5 != 3", "True / True"],
        ],
            },
  codeTitle: "04_operators.py",
    code: `total_apples = 17
people = 5

each_gets = total_apples // people
leftover = total_apples % people

      print(f"Each person gets {each_gets} apples")
  print(f"Leftover apples: {leftover}")
  print("Is 12 even?", 12 % 2 == 0)`,
            codeOutput: `Each person gets 3 apples
Leftover apples: 2
Is 12 even ? True`,
            mistake: "Confusing `= ` (assign a value) with ` == ` (compare two values). Writing `if x = 5: ` causes a SyntaxError — always use `if x == 5: `.",
          },
          {
            stepLabel: "Step 5",
            heading: "Strings, Input & Type Conversion",
            body:
  "Whenever your program asks a user to type something using `input()`, Python ALWAYS gives you back a string (`str`) — even if they type `199`. Convert strings into numbers with `int()` or `float()` before doing math.\n\nUse f-strings (`f\"...\"`) to drop variables right into text, and chain handy built-in string methods like `.strip()`, `.lower()`, `.upper()`, `.title()`, and `.replace()` to clean messy text.",
    codeTitle: "05_strings_input.py",
      code: `raw_input = "  199  "
price = int(raw_input.strip())       # clean spaces, convert to int
gst = price * 0.18

raw_name = "  rohan sharma "
clean_name = raw_name.strip().title()

          print(f"Learner: {clean_name}")
  print(f"Course Fee: Rs. {price}")
  print(f"With 18% GST: Rs. {price + gst:.2f}")
  print("Characters in name:", len(clean_name))`,
            codeOutput: `Learner: Rohan Sharma
Course Fee: Rs. 199
With 18 % GST: Rs. 234.82
  Characters in name: 12`,
            tip: "Strings are immutable — `.strip()` and `.title()` return a brand-new string and never modify `raw_name` itself.",
          },
        ],
        challenge: {
          title: "Mini Challenge: Course Discount Calculator",
          prompt:
            "Store `original_price = 999` and `discount_pct = 80`. Calculate how much a learner saves and the final payable amount rounded to the nearest rupee, then print a clean summary using f-strings.",
          hint: "savings = original_price * (discount_pct / 100), then subtract savings from original_price.",
          solutionCode: `original_price = 999
  discount_pct = 80

  savings = original_price * (discount_pct / 100)
  final_price = round(original_price - savings)

  print(f"Original Price : Rs. {original_price}")
  print(f"You Save ({discount_pct}%) : Rs. {savings:.2f}")
  print(f"Final Payable  : Rs. {final_price}")`,
          solutionOutput: `Original Price: Rs. 999
You Save(80 %) : Rs. 799.20
Final Payable: Rs. 200`,
        },
        keyTakeaways: [
          "Python executes line by line and structures code with 4-space indentation.",
          "Variables are labels — assign with `= `, compare with ` == `, use `snake_case`.",
          "Core types: `int`, `float`, `str`, `bool`, and `NoneType`.",
          "Use `//` for floor division, `%` for remainders, and `**` for exponents.",
  "`input()` always returns a `str` — cast with `int()` or `float()` before math.",
        ],
  quiz: [
    {
      id: "l1-q1",
      question: "Which function displays the data type of a variable in Python?",
      options: ["typeof()", "type()", "varType()", "check()"],
      correctIndex: 1,
      explanation:
        "The built-in type() function returns the class/type of any object in Python (e.g., <class 'int'>).",
    },
    {
      id: "l1-q2",
      question: "What data type does Python's input() function always return?",
      options: ["int", "float", "str", "Depends on what the user types"],
      correctIndex: 2,
      explanation:
        "input() always returns a string (str). You must explicitly cast it using int() or float() for numeric operations.",
    },
    {
      id: "l1-q3",
      question: "How does Python define a block of code (like inside an if statement or function)?",
      options: [
        "Curly braces { }",
        "Square brackets [ ]",
        "Consistent indentation",
        "begin / end keywords",
      ],
      correctIndex: 2,
      explanation:
        "Python uses indentation (standard is 4 spaces) to group statements belonging to the same block.",
    },
  ],
      },
{
  id: 2,
    title: "Control Flow: Conditionals & Loops",
      duration: "24 min read",
        summary:
    "Teach your code to make smart decisions with if/elif/else and repeat work effortlessly with for loops, range(), enumerate(), and while loops.",
    goals: [
      "Branch program logic cleanly using if / elif / else",
      "Combine rules safely with and, or, not, and truthiness",
      "Loop over sequences with range(), enumerate(), and zip()",
      "Control loop execution with break, continue, and loop else",
    ],
      sections: [
        {
          stepLabel: "Step 1",
          heading: "Making Decisions with if / elif / else",
          body:
          "Without conditionals, every line runs blindly every time. With `if`, `elif` (else-if), and `else`, Python checks conditions from top to bottom and executes ONLY the first branch that evaluates to `True`.\n\nOrder matters! Always check your strictest threshold first (e.g., check `>= 90` before `>= 75`).",
          analogy:
            "Think of `if / elif / else` like a ticket counter sorting queue: VIP lane first, Regular lane second, everyone else in the General lane — each person enters only one lane.",
          codeTitle: "01_conditionals.py",
          code: `score = 84

if score >= 90:
    grade = "A+"
elif score >= 75:
    grade = "A"
elif score >= 60:
    grade = "B"
else:
    grade = "Needs Practice"

# Inline shortcut (ternary expression) for simple choices
status = "Passed" if score >= 60 else "Retry"

          print(f"Score: {score} | Grade: {grade} | Status: {status}")`,
            codeOutput: `Score: 84 | Grade: A | Status: Passed`,
          },
          {
            stepLabel: "Step 2",
            heading: "Combining Conditions: and, or, not & Truthiness",
            body:
              "Real rules rarely check just one thing. Use `and` when every rule must pass, `or` when any rule is enough, and `not` to reverse a boolean.\n\nPython also supports short-circuit evaluation: in `A and B`, if `A` is already `False`, Python skips evaluating `B` completely — super handy for avoiding division-by-zero crashes!",
        table: {
          caption: "Logical Operators & Falsy Values",
          headers: ["Expression", "Result", "When to Use"],
          rows: [
            ["True and False", "False", "Both conditions must be True"],
            ["True or False", "True", "At least one condition must be True"],
            ["not True", "False", "Flip a boolean value"],
            ["bool(0), bool(\"\"), bool([]), bool(None)", "False", "Falsy values (empty / zero / None)"],
            ["bool(5), bool(\"hi\"), bool([1])", "True", "Truthy values (non-empty / non-zero)"],
          ],
        },
        codeTitle: "02_logic.py",
        code: `enrolled = True
lessons_done = 5
is_blocked = False

if enrolled and lessons_done == 5 and not is_blocked:
    print("Certificate unlocked!")

# Safe guard using short-circuiting
total_q = 3
correct = 2
if total_q > 0 and (correct / total_q) >= 0.67:
    print("Quiz passed!")`,
        codeOutput: `Certificate unlocked!
Quiz passed!`,
        mistake: "Never write `if role == 'admin' or 'mentor':` — Python reads `'mentor'` as a separate truthy string, so the check is ALWAYS True! Write `if role in ('admin', 'mentor'):` instead.",
          },
{
    stepLabel: "Step 3",
      heading: "Repeating with for Loops & range()",
        body:
              "A `for` loop walks through every item in a collection (a list, string, tuple, or range) automatically. Use `range(start, stop, step)` to generate number sequences — always remember `stop` is EXCLUDED.\n\nWhen you need both a counter AND the item, use `enumerate(items, start = 1)` instead of manually tracking `i = 0`.",
            codeTitle: "03_for_loops.py",
            code: `# range(1, 6) yields 1, 2, 3, 4, 5
  for num in range(1, 6):
    print(f"Step {num}")

  print("---")

# enumerate() gives clean numbering
modules = ["Basics", "Loops", "Functions"]
for idx, name in enumerate(modules, start=1):
    print(f"Lesson {idx}: {name}")`,
      codeOutput: `Step 1
Step 2
Step 3
Step 4
Step 5
---
Lesson 1: Basics
Lesson 2: Loops
Lesson 3: Functions`,
        tip: "You can count backwards with a negative step: `range(5, 0, -1)` produces `5, 4, 3, 2, 1`.",
          },
{
    stepLabel: "Step 4",
      heading: "while Loops, break, continue & pass",
        body:
        "Use a `while` loop when you don't know ahead of time how many repeats you'll need — like retrying a password until it's right. Make sure something inside the loop changes the condition, or it will run forever!",
        table: {
    caption: "Loop Control Keywords",
      headers: ["Keyword", "What It Does", "Typical Use"],
        rows: [
          ["break", "Stops the loop immediately", "Exit early once you find a match"],
          ["continue", "Skips to the next iteration", "Ignore invalid/blank items"],
          ["pass", "Does nothing (placeholder)", "Keep an empty block syntactically valid"],
        ],
            },
  codeTitle: "04_while_control.py",
    code: `attempt = 0
while attempt < 5:
    attempt += 1
    if attempt == 2:
        continue       # skip printing attempt 2
    if attempt == 4:
        print("Found it! Stopping early.")
        break          # stop the loop at 4
    print(f"Attempt #{attempt}")`,
      codeOutput: `Attempt #1
Attempt #3
Found it! Stopping early.`,
          },
{
    stepLabel: "Step 5",
      heading: "Real-World Example: Automatic MCQ Grader",
        body:
              "Let's pair `zip()` (which loops over two lists side-by-side) with `enumerate()` and `if/else` to grade an entire lesson quiz automatically.",
            codeTitle: "05_mcq_grader.py",
      code: `student = ["B", "C", "A"]
answer_key = ["B", "C", "C"]
score = 0

for q_no, (got, expected) in enumerate(zip(student, answer_key), start=1):
    if got == expected:
        score += 1
        print(f"Q{q_no}: ✓ Correct")
    else:
        print(f"Q{q_no}: ✗ Got {got}, expected {expected}")

        print(f"Score: {score}/{len(answer_key)}")`,
            codeOutput: `Q1: ✓ Correct
  Q2: ✓ Correct
  Q3: ✗ Got A, expected C
  Score: 2 / 3`,
          },
        ],
        challenge: {
          title: "Mini Challenge: FizzBuzz Classic (1 to 10)",
          prompt:
            "Loop through numbers 1 to 10. Print `Fizz` for multiples of 3, `Buzz` for multiples of 5, `FizzBuzz` for multiples of both 3 and 5, and the number itself otherwise.",
          hint: "Check `n % 3 == 0 and n % 5 == 0` FIRST before checking 3 or 5 separately.",
          solutionCode: `for n in range(1, 11):
    if n % 3 == 0 and n % 5 == 0:
  print("FizzBuzz")
    elif n % 3 == 0:
  print("Fizz")
    elif n % 5 == 0:
  print("Buzz")
    else:
  print(n)`,
          solutionOutput: `1
  2
  Fizz
  4
  Buzz
  Fizz
  7
  8
  Fizz
  Buzz`,
        },
        keyTakeaways: [
          "Order `if / elif / else ` branches from most specific condition to fallback.",
          "Use `in (...)` instead of chained `or` string comparisons.",
          "`range(start, stop, step)` always excludes `stop`.",
          "Prefer `enumerate()` for numbered loops and `zip()` for parallel lists.",
          "`break` exits a loop; `continue` jumps to the next pass.",
        ],
        quiz: [
          {
            id: "l2-q1",
            question: "Which numbers does range(2, 6) generate?",
            options: ["2, 3, 4, 5, 6", "2, 3, 4, 5", "1, 2, 3, 4, 5", "2, 4, 6"],
            correctIndex: 1,
            explanation:
              "range(start, stop) is inclusive of start (2) and exclusive of stop (6), so it yields 2, 3, 4, 5.",
          },
          {
            id: "l2-q2",
            question: "What keyword immediately exits a loop before it finishes all iterations?",
            options: ["stop", "exit", "break", "continue"],
            correctIndex: 2,
            explanation:
              "break terminates the nearest enclosing loop immediately, whereas continue only skips to the next iteration.",
          },
          {
            id: "l2-q3",
            question: "Which operator returns True only when BOTH conditions are True?",
            options: ["or", "and", "not", "xor"],
            correctIndex: 1,
            explanation:
              "The logical 'and' operator evaluates to True only if both operands are truthy.",
          },
        ],
      },
      {
        id: 3,
        title: "Functions & Modular Code",
        duration: "25 min read",
        summary:
          "Stop repeating yourself! Package logic into clean functions with parameters, defaults, *args/**kwargs, scope rules (LEGB), and lambdas.",
        goals: [
          "Define reusable functions with def, docstrings, and return",
          "Understand the crucial difference between print() and return",
          "Use default parameters, keyword arguments, *args, and **kwargs",
          "Apply LEGB scope rules and concise lambda functions",
        ],
        sections: [
          {
            stepLabel: "Step 1",
            heading: "What Is a Function? (DRY Principle)",
            body:
              "Imagine copy-pasting the same 8 lines of fee-calculation code in 10 places — when tax changes, you have to edit all 10 places. A function wraps that logic once under a clear name so you can call it anywhere (**DRY — Don't Repeat Yourself**).\n\nAlways distinguish `print()` (shows text to a human) from `return ` (hands a value back to your code so you can store or reuse it). A function without `return ` automatically returns `None`.",
            analogy:
              "A function is like a coffee machine: you give it inputs (beans, water), it runs its internal recipe, and it returns a result (coffee). You don't need to rewire the machine every morning.",
            codeTitle: "01_functions.py",
            code: `def calculate_percentage(obtained, total):
  """Return percentage rounded to 2 decimal places."""
  if total == 0:
    return 0.0
  return round((obtained / total) * 100, 2)

    pct = calculate_percentage(13, 15)
  print(f"Final Percentage: {pct}%")

# Returning multiple values(tuple unpacking)
def score_summary(scores):
  return min(scores), max(scores), sum(scores)

low, high, total = score_summary([2, 3, 3, 2, 3])
print(f"Min: {low}, Max: {high}, Total: {total}/15")`,
    codeOutput: `Final Percentage: 86.67%
Min: 2, Max: 3, Total: 13/15`,
          },
{
    stepLabel: "Step 2",
      heading: "Default Values & Keyword Arguments",
        body:
              "Default parameters let you make some inputs optional. Keyword arguments let callers specify values by name in any order, which makes function calls super readable.",
            codeTitle: "02_defaults.py",
            code: `def create_badge(name, course = "Python Certification", fee = 199):
  return f"{name} | {course} | Rs. {fee}"

# Using defaults
print(create_badge("Ananya"))

# Overriding with keyword arguments (order doesn't matter!)
print(create_badge(fee=199, name="Rohan", course="Python Mastery"))`,
    codeOutput: `Ananya | Python Certification | Rs. 199
Rohan | Python Mastery | Rs. 199`,
      mistake: "Never write `def add_item(x, items=[]):`! Python creates that default list ONCE, so every future call mutates the same list. Use `items=None`, then `if items is None: items = []`.",
          },
{
    stepLabel: "Step 3",
      heading: "Flexible Inputs: *args and **kwargs",
        body:
              "Not sure how many inputs a user will pass? Python lets a function accept any number of positional or keyword arguments cleanly.",
            table: {
              caption: "Python Parameter Styles",
              headers: ["Syntax", "Collects Into", "Example Call"],
              rows: [
                ["def f(a, b):", "Required positional", "f(1, 2)"],
                ["def f(a, b=10):", "Optional with default", "f(1) or f(1, 5)"],
                ["def f(*args):", "Tuple of extra values", "f(1, 2, 3, 4)"],
                ["def f(**kwargs):", "Dict of key=value pairs", "f(name='Dev', age=22)"],
              ],
            },
            codeTitle: "03_args_kwargs.py",
            code: `def average_score(* scores):
  return round(sum(scores) / len(scores), 2)

  print("Average:", average_score(80, 90, 100))

def build_learner(name, ** extra):
  profile = { "name": name }
  profile.update(extra)
  return profile

print(build_learner("Meera", city="Bengaluru", level="Beginner"))`,
    codeOutput: `Average: 90.0
{'name': 'Meera', 'city': 'Bengaluru', 'level': 'Beginner'}`,
          },
{
    stepLabel: "Step 4",
      heading: "Variable Scope — The LEGB Rule",
        body:
              "Variables created inside a function are private (local) to that function — they vanish once the function finishes. When looking up a name, Python searches in **LEGB** order:",
            bulletPoints: [
              { label: "L — Local", desc: "Inside the current function." },
              { label: "E — Enclosing", desc: "Inside any outer wrapper function." },
              { label: "G — Global", desc: "At the top level of the Python file." },
              { label: "B — Built-in", desc: "Python's built-in names like `len`, `sum`, `print`." },
            ],
            codeTitle: "04_scope.py",
            code: `platform = "SkyForger"  # Global

def greet_user(name):
  message = f"Welcome to {platform}, {name}!"  # Local
  return message

print(greet_user("Kabir"))
# Accessing 'message' outside raises NameError!`,
    codeOutput: `Welcome to SkyForger, Kabir!`,
      tip: "Avoid mutating global variables inside functions. Pass data in via parameters and send results back with `return` — your code will be far easier to debug.",
          },
{
    stepLabel: "Step 5",
      heading: "One-Line Lambda Functions",
        body:
      "A `lambda` creates a small anonymous function in a single expression: `lambda arguments: expression`. It shines when passed inline to helpers like `sorted()`, `map()`, or `filter()`.",
      codeTitle: "05_lambda.py",
        code: `square = lambda x: x * x
print("6 squared:", square(6))

learners = [
    {"name": "Rohan", "score": 11},
    {"name": "Meera", "score": 15},
    {"name": "Kabir", "score": 13},
]

# Rank learners highest score first
  ranked = sorted(learners, key = lambda l: l["score"], reverse = True)
  for person in ranked:
    print(f"{person['name']}: {person['score']}/15")`,
            codeOutput: `6 squared: 36
  Meera: 15 / 15
  Kabir: 13 / 15
  Rohan: 11 / 15`,
          },
        ],
        challenge: {
          title: "Mini Challenge: Clean Pass/Fail Helper",
          prompt:
            "Write a function `check_pass(correct, total = 3)` that returns `'Passed'` if the learner scores at least 67%, otherwise `'Retry'`. Test it with `(2)` and `(1, 3)`.",
          hint: "Compute `ratio = correct / total` and return `'Passed' if ratio >= 0.67 else 'Retry'` (or `round(ratio, 2)`).",
          solutionCode: `def check_pass(correct, total = 3):
  if total <= 0:
    return "Invalid total"
  percentage = (correct / total) * 100
  return "Passed" if percentage >= 66 else "Retry"

  print("2 out of 3:", check_pass(2))
  print("1 out of 3:", check_pass(1, 3))
  print("5 out of 5:", check_pass(5, 5))`,
          solutionOutput: `2 out of 3: Passed
  1 out of 3: Retry
  5 out of 5: Passed`,
        },
        keyTakeaways: [
          "Define functions with `def` and use `return ` to pass values back (default is `None`).",
          "Default parameters come after required ones; never default to `[]` or `{ } `.",
          "`* args` captures extra positional values as a tuple; ` ** kwargs` captures keyword pairs as a dict.",
          "Python resolves names using LEGB: Local → Enclosing → Global → Built-in.",
          "Use `lambda` for short inline expressions with `sorted()`, `map()`, or `filter()`.",
        ],
        quiz: [
          {
            id: "l3-q1",
            question: "What does a Python function return if it has no return statement?",
            options: ["0", "False", "None", "An empty string"],
            correctIndex: 2,
            explanation:
              "Every Python function implicitly returns None if execution reaches the end without hitting a return statement.",
          },
          {
            id: "l3-q2",
            question: "Which keyword is used to create a named function in Python?",
            options: ["func", "function", "def", "define"],
            correctIndex: 2,
            explanation:
              "Python uses the def keyword followed by the function name and parentheses to define a function.",
          },
          {
            id: "l3-q3",
            question: "What is the output of (lambda x: x + 5)(10)?",
            options: ["5", "10", "15", "SyntaxError"],
            correctIndex: 2,
            explanation:
              "The lambda function takes x, adds 5, and when immediately called with 10 returns 15.",
          },
        ],
      },
      {
        id: 4,
        title: "Data Structures: Lists, Tuples, Sets & Dictionaries",
        duration: "26 min read",
        summary:
          "Pick the perfect container every time! Master Python's 4 core collections, slicing, comprehensions, uniqueness, and safe dictionary lookups.",
        goals: [
          "Compare Lists, Tuples, Sets, and Dictionaries side by side",
          "Slice, mutate, and transform lists using comprehensions",
          "Unpack tuples and deduplicate effortlessly with sets",
          "Model real JSON-like records safely with dictionaries and .get()",
        ],
        sections: [
          {
            stepLabel: "Step 1",
            heading: "Quick Comparison: Which Collection Should I Use?",
            body:
              "Choosing the right data structure makes your code simpler and faster. Before writing a line of code, glance at this cheat sheet used by Python developers every day:",
            table: {
              caption: "Python's 4 Built-in Collections Compared",
              headers: ["Collection", "Syntax", "Ordered?", "Mutable?", "Duplicates?", "Best For"],
              rows: [
                ["list", "[1, 2, 3]", "Yes", "Yes", "Yes", "Ordered items you add/remove"],
                ["tuple", "(1, 2, 3)", "Yes", "No", "Yes", "Fixed records, coordinates"],
                ["set", "{1, 2, 3}", "No", "Yes", "No", "Unique tags, fast lookup"],
                ["dict", "{\"a\": 1}", "Yes", "Yes", "Unique keys", "User profiles, JSON, maps"],
              ],
            },
            analogy:
              "List = editable shopping list. Tuple = carved stone coordinates. Set = guest wristband list (no duplicates). Dictionary = phonebook (look up a number by name instantly).",
          },
          {
            stepLabel: "Step 2",
            heading: "Lists & Slicing",
            body:
  "Lists hold ordered items that can grow, shrink, or change anytime. Index from the front with `0, 1, 2...` or from the back with `-1, -2...`. Slicing `list[start:stop:step]` grabs a brand-new sublist cleanly.",
    codeTitle: "01_lists.py",
      code: `skills = ["Python", "Git", "SQL", "Docker"]
skills.append("FastAPI")        # add to end
skills.insert(1, "Linux")       # insert at index 1
removed = skills.pop()          # remove & return last item

        print("First:", skills[0])
  print("Last:", skills[-1])
  print("Middle slice:", skills[1: 4])
  print("Reversed:", skills[:: -1])
  print("Removed:", removed)`,
            codeOutput: `First: Python
  Last: Docker
Middle slice: ['Linux', 'Git', 'SQL']
  Reversed: ['Docker', 'SQL', 'Git', 'Linux', 'Python']
  Removed: FastAPI`,
            mistake: "`copy = skills` does NOT copy the list — both names point to the exact same list! Use `skills.copy()` or `skills[:]` for an independent copy.",
          },
          {
            stepLabel: "Step 3",
            heading: "Comprehensions — Clean One-Line Transforms",
            body:
  "Instead of creating an empty list and calling `.append()` inside a loop, Python comprehensions express filtering and mapping in one crystal-clear line. They work for lists, sets, AND dictionaries!",
    codeTitle: "02_comprehensions.py",
      code: `# List comprehension: squares of even numbers 1..8
even_squares = [n ** 2 for n in range(1, 9) if n % 2 == 0]
print("Even squares:", even_squares)

# Dict comprehension: lesson name -> word length
  topics = ["Basics", "Loops", "Functions"]
  lengths = { t: len(t) for t in topics }
  print("Lengths:", lengths)`,
            codeOutput: `Even squares: [4, 16, 36, 64]
  Lengths: { 'Basics': 6, 'Loops': 5, 'Functions': 9 } `,
          },
          {
            stepLabel: "Step 4",
            heading: "Tuples (Fixed) & Sets (Unique)",
            body:
  "Use a **tuple** when values shouldn't accidentally change (like GPS coordinates or RGB colors). Use a **set** to automatically eliminate duplicates and run instant math operations like union (`|`), intersection (`&`), and difference (`-`).",
    codeTitle: "03_tuples_sets.py",
      code: `# Tuple unpacking
point = (12.9716, 77.5946)
lat, lng = point
print(f"Bengaluru -> Lat: {lat}, Lng: {lng}")

# Set operations
  python_stack = { "python", "sql", "api", "python"}
  web_stack = { "html", "css", "api", "react"}

  print("Unique python tags:", len(python_stack))
  print("Shared skill:", python_stack & web_stack)
  print("Only in Python stack:", python_stack - web_stack)`,
            codeOutput: `Bengaluru -> Lat: 12.9716, Lng: 77.5946
Unique python tags: 3
Shared skill: { 'api' }
  Only in Python stack: { 'python', 'sql' } `,
            tip: "Create an empty set with `set()`, NOT `{ } ` (empty braces create an empty dictionary!). Also, a 1-item tuple needs a trailing comma: `('Python',)`.",
          },
          {
            stepLabel: "Step 5",
            heading: "Dictionaries — Modeling Real Data",
            body:
              "Dictionaries map unique keys to values with blazing-fast O(1) lookups — they're the exact structure Python uses when working with API JSON responses. Prefer `.get(key, default )` over `dict[key]` whenever a key might be missing so you avoid `KeyError` crashes.",
            codeTitle: "04_dictionaries.py",
            code: `enrollment = {
    "student": "Rohan",
    "course": "Python Certification",
    "fee_paid": 199,
    "completed": 4,
  }

# Safe lookup for a key that doesn't exist yet
  cert = enrollment.get("certificate_id", "Locked (finish 5 lessons)")
  print("Certificate:", cert)

# Loop through key - value pairs cleanly
  for key, value in enrollment.items():
    print(f"• {key}: {value}")`,
      codeOutput: `Certificate: Locked (finish 5 lessons)
• student: Rohan
• course: Python Certification
• fee_paid: 199
• completed: 4`,
          },
        ],
challenge: {
  title: "Mini Challenge: Word Frequency Counter",
    prompt:
  "Given `tags = ['python', 'ai', 'python', 'web', 'ai', 'python']`, build a dictionary counting how many times each tag appears, and print the result.",
    hint: "Loop through `tags` and use `counts[tag] = counts.get(tag, 0) + 1`.",
      solutionCode: `tags = ["python", "ai", "python", "web", "ai", "python"]
counts = {}

for tag in tags:
    counts[tag] = counts.get(tag, 0) + 1

print("Unique tags:", len(set(tags)))
print("Tag counts:", counts)`,
        solutionOutput: `Unique tags: 3
Tag counts: {'python': 3, 'ai': 2, 'web': 1}`,
        },
keyTakeaways: [
  "Lists are ordered & mutable; tuples are ordered & immutable.",
  "Single-element tuples require a trailing comma: `('item',)`.",
  "Sets store unique items automatically; use `set()` for an empty set.",
  "Dictionaries power JSON-like key-value data; use `.get(key, default)` safely.",
  "Comprehensions make filtering and mapping concise and readable.",
],
  quiz: [
    {
      id: "l4-q1",
      question: "Which built-in Python collection is ordered and immutable (cannot be modified after creation)?",
      options: ["list", "dict", "set", "tuple"],
      correctIndex: 3,
      explanation:
        "Tuples preserve order like lists, but their elements cannot be changed, added, or removed after creation.",
    },
    {
      id: "l4-q2",
      question: "What does len({1, 2, 2, 3, 3, 3}) evaluate to?",
      options: ["6", "3", "2", "1"],
      correctIndex: 1,
      explanation:
        "A set automatically eliminates duplicate elements, so {1, 2, 2, 3, 3, 3} becomes {1, 2, 3}, which has length 3.",
    },
    {
      id: "l4-q3",
      question: "Which dictionary method safely retrieves a value with a fallback if the key does not exist?",
      options: ["student.find(key)", "student.get(key, default)", "student.fetch(key)", "student.safe(key)"],
      correctIndex: 1,
      explanation:
        "dict.get(key, default) returns the value if key exists, or default (None if omitted) instead of raising KeyError.",
    },
  ],
      },
{
  id: 5,
    title: "OOP & Error Handling",
      duration: "26 min read",
        summary:
    "Think like a software engineer! Design clean classes with inheritance and @property, and keep apps crash-proof with try/except/else/finally.",
    goals: [
      "Create classes, instance attributes, __init__, and __str__",
      "Extend existing classes cleanly using inheritance and super()",
      "Protect data with encapsulation and @property validation",
      "Handle runtime errors cleanly and raise custom exceptions",
    ],
      sections: [
        {
          stepLabel: "Step 1",
          heading: "Classes, Objects & __init__",
          body:
          "Object-Oriented Programming (OOP) lets you bundle related **data** (attributes) and **actions** (methods) together into clean custom types. When you create an object, Python automatically runs `__init__` and passes that brand-new object as `self`.\n\nAdd `__str__` to control how your object looks when printed — way nicer than `<Learner object at 0x0001A2B>`!",
          analogy:
            "A **class** is the architectural blueprint of a house. Every **object** (instance) is an actual house built from that blueprint — same structure, different paint colors and owners.",
          codeTitle: "01_classes.py",
          code: `class Learner:
    platform = "SkyForger"  # shared across all learners

    def __init__(self, name, track):
        self.name = name                  # unique per learner
        self.track = track
        self.completed = 0

    def finish_lesson(self):
        self.completed += 1
        return f"{self.name}: {self.completed}/5 lessons done!"

    def __str__(self):
        return f"Learner({self.name}, track={self.track})"

user = Learner("Ananya", "Python")
print(user)
print(user.finish_lesson())
          print(user.finish_lesson())`,
            codeOutput: `Learner(Ananya, track = Python)
Ananya: 1 / 5 lessons done!
Ananya: 2 / 5 lessons done!`,
          },
          {
            stepLabel: "Step 2",
            heading: "Inheritance & super() — Reusing Blueprints",
            body:
              "Inheritance lets a child class reuse and extend a parent class instead of duplicating code. Call `super().__init__(...)` so the parent initializes its own attributes properly, then add child-specific attributes or override methods.",
            codeTitle: "02_inheritance.py",
            code: `class CertifiedLearner(Learner):
        def __init__(self, name, track, cert_id):
        super().__init__(name, track)   # reuse parent setup
        self.completed = 5
        self.cert_id = cert_id

    def badge(self):
  return f"★ {self.name} — Verified {self.track} ({self.cert_id})"

grad = CertifiedLearner("Ananya", "Python", "SF-PY-8K2M")
print(grad)
print(grad.badge())`,
    codeOutput: `Learner(Ananya, track=Python)
★ Ananya — Verified Python (SF-PY-8K2M)`,
      tip: "Use the 'is-a' test: a `CertifiedLearner` IS A `Learner` (great for inheritance). A `Learner` HAS A `Certificate` (better as a separate attribute / composition).",
          },
{
    stepLabel: "Step 3",
      heading: "Encapsulation with @property",
        body:
              "In Python, prefixing an internal attribute with a single underscore (like `_price`) tells other developers: 'Don't modify this directly — go through the class rules!' The `@property` decorator lets you enforce validation while keeping clean dot-access syntax.",
            codeTitle: "03_property.py",
            code: `class CourseFee:
    def __init__(self, amount):
  self._amount = amount

  @property
    def amount(self):
  return self._amount

  @amount.setter
    def amount(self, value):
  if value < 0:
            raise ValueError("Fee cannot be negative!")
  self._amount = value

fee = CourseFee(199)
print("Current fee: Rs.", fee.amount)
fee.amount = 299
print("Updated fee: Rs.", fee.amount)`,
    codeOutput: `Current fee: Rs. 199
Updated fee: Rs. 299`,
          },
{
    stepLabel: "Step 4",
      heading: "Graceful Error Handling (try / except / else / finally)",
        body:
      "Even bug-free code runs into bad input, dividing by zero, or missing keys. Wrap risky code in `try` and catch exact error types so your program responds gracefully instead of crashing with a scary traceback.",
      table: {
    caption: "Common Built-in Python Exceptions",
      headers: ["Exception", "When It Happens", "Example"],
        rows: [
          ["ValueError", "Right type, invalid value", "int(\"abc\")"],
          ["TypeError", "Wrong data type used", "\"5\" + 2"],
          ["ZeroDivisionError", "Dividing by zero", "10 / 0"],
          ["KeyError", "Missing dictionary key", "d[\"missing\"]"],
          ["IndexError", "List index out of bounds", "[1, 2][5]"],
        ],
            },
  codeTitle: "04_try_except.py",
    code: `def safe_divide(a, b):
    try:
        result = a / b
    except ZeroDivisionError:
        return "Cannot divide by zero"
    except TypeError:
        return "Please enter numbers only"
    else:
        return f"Result: {result}"
    finally:
        print("-> Check finished")

        print(safe_divide(10, 2))
  print(safe_divide(10, 0))`,
            codeOutput: `-> Check finished
  Result: 5.0
    -> Check finished
Cannot divide by zero`,
            mistake: "Never write a bare `except: ` — it hides typos, bugs, and even Ctrl+C! Always catch specific exceptions like `ValueError` or `ZeroDivisionError`.",
          },
          {
            stepLabel: "Step 5",
            heading: "Custom Exceptions — Clear Domain Rules",
            body:
  "You can define your own exception classes by inheriting from `Exception` and trigger them with `raise`. This makes business rules (like requiring enrollment before unlocking a certificate) super explicit and readable.",
    codeTitle: "05_custom_exception.py",
      code: `class EnrollmentRequired(Exception):
    """Raised when a locked feature is accessed before payment."""

def unlock_certificate(enrolled, lessons_done):
    if not enrolled:
        raise EnrollmentRequired("Enroll for Rs. 199 first.")
    if lessons_done < 5:
        raise ValueError(f"Finish {5 - lessons_done} more lesson(s).")
    return "Certificate Ready to Download!"

try:
        print(unlock_certificate(True, 5))
  print(unlock_certificate(False, 5))
  except(EnrollmentRequired, ValueError) as err:
  print("Blocked:", err)`,
            codeOutput: `Certificate Ready to Download!
  Blocked: Enroll for Rs. 199 first.`,
          },
        ],
        challenge: {
          title: "Mini Challenge: Build a Safe Quiz Class",
          prompt:
            "Create a `CourseProgress` class starting at `done = 0`, with a `complete()` method (caps at 5) and a `percent()` method returning the completion percentage.",
          hint: "Inside `complete()`, only increment if `self.done < 5`. In `percent()`, return `(self.done / 5) * 100`.",
          solutionCode: `class CourseProgress:
  TOTAL = 5

    def __init__(self, student):
  self.student = student
  self.done = 0

    def complete(self):
  if self.done < self.TOTAL:
    self.done += 1

    def percent(self):
  return int((self.done / self.TOTAL) * 100)

  p = CourseProgress("Dev")
  p.complete()
  p.complete()
  print(f"{p.student}: {p.done}/5 ({p.percent()}%)")`,
          solutionOutput: `Dev: 2 / 5(40 %)`,
        },
        keyTakeaways: [
          "`__init__` initializes each new object; `self` refers to that specific instance.",
          "`__str__` gives your class a clean, readable print representation.",
          "`super()` lets a child class reuse its parent's initializer or methods.",
          "`@property` adds safe validation without changing clean attribute syntax.",
          "Catch specific exceptions in `try/except`; `else` runs on success, `finally` always runs.",
        ],
  quiz: [
    {
      id: "l5-q1",
      question: "What is the purpose of the __init__ method inside a Python class?",
      options: [
        "To delete an object from memory",
        "To initialize a new object's attributes when created",
        "To import external libraries",
        "To handle syntax errors",
      ],
      correctIndex: 1,
      explanation:
        "__init__ is Python's initializer (constructor) method, called automatically when a new instance of a class is created.",
    },
    {
      id: "l5-q2",
      question: "In a try / except / finally block, when does the finally block execute?",
      options: [
        "Only when an exception occurs",
        "Only when no exception occurs",
        "Always, whether an exception occurred or not",
        "Only when a return statement is skipped",
      ],
      correctIndex: 2,
      explanation:
        "The finally block always runs after try/except completes, making it ideal for cleanup actions like closing files.",
    },
    {
      id: "l5-q3",
      question: "Which built-in function lets a subclass call a method (such as __init__) from its parent class?",
      options: ["parent()", "base()", "super()", "extends()"],
      correctIndex: 2,
      explanation:
        "super() returns a proxy object that delegates method calls to the parent (super) class.",
    },
  ],
      },
    ],
  },
];
