# Lecture 9: JavaScript Basics — Syntax, Types & Control Flow

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Understand what JavaScript is and how it runs in the browser
- Declare variables using `let`, `const`, and understand why `var` should be avoided
- Identify JavaScript's data types (primitives and references)
- Use arithmetic, comparison, and logical operators
- Control program flow with `if`/`else`, `switch`, and loops (`for`, `while`, `for...of`)
- Understand type coercion, truthy/falsy values, and strict equality (`===`)

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- JavaScript in the browser: inline, internal, external scripts
- Variables & scope (`var`, `let`, `const`), hoisting
- Data types: primitives & references
- Operators: arithmetic, comparison, logical, ternary
- Control flow: `if`/`else`, `switch`, `for`, `while`, `do-while`, `for...of`, `for...in`
- Type coercion, truthy/falsy, strict equality (`===` vs `==`)

### Part 2 — Practice / Lab (90–120 min)

- Console-based calculator with `switch` statements
- Number guessing game with loops & conditionals
- Debugging scope issues using DevTools

---

## Welcome to Module 2: Programming!

**What is JavaScript?** JavaScript is a programming language that runs in your web browser. While HTML defines the structure and CSS defines the appearance, JavaScript adds **behaviour and interactivity** — making buttons work, validating forms, fetching data, and building dynamic user interfaces.

**In plain English:** HTML is the skeleton, CSS is the skin and clothing, JavaScript is the muscles and brain — it makes things move and respond.

### A Brief History

- Created in 1995 by Brendan Eich at Netscape — in just **10 days**
- Originally designed for simple browser interactions
- Now powers entire applications: front-end (Angular, React), back-end (Node.js), mobile (React Native), and more
- Despite some quirks from its rushed creation, it's the **most widely used programming language in the world**

---

## JavaScript in the Browser

There are three ways to include JavaScript in an HTML page:

### 1. Inline (avoid in real projects)

```html
<button onclick="alert('Hello!')">Click me</button>
```

### 2. Internal `<script>` Block

```html
<script>
  console.log('Hello from an internal script');
</script>
```

### 3. External File (recommended ✅)

```html
<script src="app.js" defer></script>
```

### Script Loading Attributes

| Attribute | Behaviour |
|-----------|-----------|
| *None* (default) | **Blocks** HTML parsing until the script downloads and runs. Place at the bottom of `<body>` |
| `defer` | Downloads in parallel, runs **after** HTML parsing. Preserves script order. **Recommended** |
| `async` | Downloads in parallel, runs **as soon as ready**. Order not guaranteed |

> [!TIP]
> **Best practice:** Use external `.js` files with `defer` in the `<head>`. This keeps JavaScript separate from HTML and ensures the page structure (DOM) is fully loaded before your script runs.

---

## Variables — `let`, `const`, and `var`

**What is a variable?** A variable is a named container that stores a value. Think of it like a labelled box — you put something in it, give it a name, and can retrieve or change the contents later.

```js
let name = "Alice";      // Can be changed later
const PI = 3.1416;       // Cannot be changed (constant)
var age = 25;             // Old style — avoid this
```

### The Three Declaration Keywords

| Keyword | Scope | Can Be Reassigned? | Hoisting |
|---------|-------|-------------------|----------|
| `const` | Block `{}` | ❌ No (must be initialised when declared) | Hoisted, but not accessible before declaration (TDZ) |
| `let` | Block `{}` | ✅ Yes | Hoisted, but not accessible before declaration (TDZ) |
| `var` | Function | ✅ Yes | Hoisted and initialised to `undefined` (confusing!) |

### Block Scope vs Function Scope

```js
if (true) {
  let x = 10;    // Only exists inside this { } block
  var y = 20;    // Leaks out of the block! (function-scoped)
}

console.log(y);  // 20 — accessible (var leaked out)
console.log(x);  // ❌ ReferenceError — x doesn't exist outside the block
```

### The Temporal Dead Zone (TDZ)

Variables declared with `let` and `const` exist in a "dead zone" from the start of their block until the declaration is reached — you can't use them before declaring them:

```js
console.log(a);  // ❌ ReferenceError — a is in the TDZ
let a = 5;

console.log(b);  // undefined — var is hoisted and initialised to undefined (confusing!)
var b = 5;
```

> [!IMPORTANT]
> **Rule of thumb:** Use `const` by default. Only use `let` when you need to reassign the variable. **Never use `var`** — it causes subtle bugs due to function scoping and hoisting.

---

## Data Types

JavaScript has **7 primitive types** and **reference types**.

### Primitives (Stored by Value)

| Type | Example | Notes |
|------|---------|-------|
| `string` | `"hello"`, `'world'`, `` `template` `` | Text — can use single quotes, double quotes, or backticks |
| `number` | `42`, `3.14`, `NaN`, `Infinity` | All numbers (integers and decimals) are the same type |
| `boolean` | `true`, `false` | Yes/no, on/off values |
| `null` | `null` | Intentional absence of a value ("I deliberately set this to nothing") |
| `undefined` | `undefined` | Variable declared but never assigned a value |
| `symbol` | `Symbol('id')` | Unique identifiers (advanced — rare for now) |
| `bigint` | `9007199254740991n` | Very large integers (advanced) |

### Reference Types (Stored by Reference)

| Type | Example |
|------|---------|
| Object | `{ name: "Alice", age: 25 }` |
| Array | `[1, 2, 3]` (actually a special kind of object) |
| Function | `function greet() { }` |

### The `typeof` Operator

```js
typeof "hello"     // "string"
typeof 42          // "number"
typeof true        // "boolean"
typeof undefined   // "undefined"
typeof null        // "object"    ← Famous JavaScript bug! null is NOT an object
typeof []          // "object"    ← Use Array.isArray([]) instead
typeof {}          // "object"
typeof alert       // "function"
```

> [!NOTE]
> `typeof null` returning `"object"` is a well-known JavaScript bug from 1995 that was never fixed because too much code depends on it. To check for `null`, use `value === null`.

---

## Operators

### Arithmetic Operators

| Operator | What It Does | Example |
|----------|-------------|---------|
| `+` | Addition (or string concatenation) | `5 + 3` → `8`, `"Hi" + "!"` → `"Hi!"` |
| `-` | Subtraction | `10 - 4` → `6` |
| `*` | Multiplication | `3 * 7` → `21` |
| `/` | Division | `10 / 3` → `3.333...` |
| `%` | Modulus (remainder) | `10 % 3` → `1` |
| `**` | Exponentiation (power) | `2 ** 3` → `8` |
| `++` / `--` | Increment / Decrement | `i++` adds 1 |

### Comparison Operators

| Operator | Meaning | Example |
|----------|---------|---------|
| `===` | Strict equal (value AND type) ✅ | `5 === 5` → `true` |
| `!==` | Strict not equal ✅ | `5 !== "5"` → `true` |
| `==` | Loose equal (converts types first) ⚠️ | `5 == "5"` → `true` |
| `!=` | Loose not equal ⚠️ | — |
| `>` `<` `>=` `<=` | Greater/less than | `10 > 5` → `true` |

### Logical Operators

| Operator | Meaning | Example |
|----------|---------|---------|
| `&&` | AND — both must be true | `true && false` → `false` |
| `\|\|` | OR — at least one must be true | `true \|\| false` → `true` |
| `!` | NOT — flips the value | `!true` → `false` |

### Ternary (Conditional) Operator

A compact `if`/`else` in one line:

```js
const status = age >= 18 ? "adult" : "minor";
// If age >= 18, status is "adult"; otherwise "minor"
```

> [!TIP]
> Use the ternary operator for simple, one-line decisions. For complex logic with multiple conditions, stick with `if`/`else` for readability.

---

## Control Flow — Conditionals

### `if` / `else if` / `else`

```js
const score = 85;

if (score >= 90) {
  console.log("Grade: A");
} else if (score >= 80) {
  console.log("Grade: B");      // ← This runs
} else if (score >= 70) {
  console.log("Grade: C");
} else {
  console.log("Grade: F");
}
```

### `switch` Statement

Best for matching **one value** against many options:

```js
const day = "Monday";

switch (day) {
  case "Monday":
    console.log("Start of the work week");
    break;           // Don't forget break!
  case "Friday":
    console.log("Almost weekend!");
    break;
  case "Saturday":
  case "Sunday":     // Fall-through: both cases run the same code
    console.log("Weekend!");
    break;
  default:
    console.log("Midweek day");
}
```

> [!WARNING]
> Always include `break` in each `case` unless you intentionally want "fall-through." Forgetting `break` is one of the most common bugs with `switch` statements.

---

## Loops

### `for` Loop — When You Know How Many Times

```js
for (let i = 0; i < 5; i++) {
  console.log(i);   // Prints 0, 1, 2, 3, 4
}
```

**In plain English:** "Start at 0, keep going while less than 5, add 1 each time."

### `while` Loop — When You Don't Know How Many Times

```js
let attempts = 0;
while (attempts < 3) {
  console.log("Attempt:", attempts);
  attempts++;
}
```

### `do...while` Loop — Runs At Least Once

```js
let input;
do {
  input = prompt("Enter 'yes' to continue:");
} while (input !== "yes");
```

### `for...of` — Loop Over Array Values

```js
const fruits = ["apple", "banana", "cherry"];
for (const fruit of fruits) {
  console.log(fruit);   // Prints each fruit
}
```

### `for...in` — Loop Over Object Keys

```js
const person = { name: "Alice", age: 25 };
for (const key in person) {
  console.log(key, person[key]);  // "name Alice", "age 25"
}
```

> [!TIP]
> Use `for...of` for arrays and `for...in` for objects. Never use `for...in` on arrays — it can include unexpected properties and cause bugs.

---

## Type Coercion & Truthy/Falsy

JavaScript automatically converts types in certain situations — this is called **type coercion**:

```js
console.log("5" + 2);    // "52" — number is converted to string (concatenation)
console.log("5" - 2);    // 3   — string is converted to number (subtraction)
console.log(true + 1);   // 2   — true becomes 1
```

### Falsy Values (Memorise These!)

These 8 values evaluate to `false` in a boolean context:

| Value | Type |
|-------|------|
| `false` | Boolean |
| `0`, `-0`, `0n` | Number / BigInt |
| `""` (empty string) | String |
| `null` | Null |
| `undefined` | Undefined |
| `NaN` | Number |

**Everything else is truthy** — including empty arrays `[]`, empty objects `{}`, and the string `"0"`.

### Strict vs Loose Equality

```js
5 == "5"      // true  — loose equality converts types first
5 === "5"     // false — strict equality checks BOTH value AND type

null == undefined    // true  — special loose equality rule
null === undefined   // false — different types
```

> [!IMPORTANT]
> **Always use `===` and `!==`.** Loose equality (`==`) causes unpredictable bugs because of implicit type conversion. The only common use case for `==` is checking `value == null` (which matches both `null` and `undefined`), but even this is debatable.

---

## Putting It Together — A Complete Script

```js
// Calculate average grade from a list of scores
const scores = [85, 92, 78, 95, 88];
let total = 0;

for (const score of scores) {           // Loop through each score
  if (typeof score !== "number") {      // Validate the data type
    console.log("Invalid score:", score);
    continue;                            // Skip this iteration
  }
  total += score;                        // Add to running total
}

const average = total / scores.length;   // Calculate average
let grade;

// Determine letter grade
if (average >= 90)      grade = "A";
else if (average >= 80) grade = "B";
else if (average >= 70) grade = "C";
else if (average >= 60) grade = "D";
else                    grade = "F";

// Output using template literal (backticks + ${})
console.log(`Average: ${average.toFixed(1)}, Grade: ${grade}`);
// Output: "Average: 87.6, Grade: B"
```

---

## 🧪 Practice Labs

### Lab 1 — Console-Based Calculator (45 min)

1. Write a script that asks the user for two numbers and an operator (`+`, `-`, `*`, `/`, `%`) using `prompt()`
2. Use a `switch` statement to perform the correct operation
3. Handle edge cases:
   - Invalid operator → display an error message
   - Division by zero → display a warning
   - Non-numeric input → display a validation error
4. Log the result to the console
5. **Bonus:** Wrap it in a `while` loop so the calculator asks again until the user types `"exit"`

### Lab 2 — Number Guessing Game (45 min)

1. Generate a random number between 1 and 100:
   ```js
   const secret = Math.floor(Math.random() * 100) + 1;
   ```
2. Use a `while` loop to repeatedly ask the user to guess (via `prompt()`)
3. After each guess, tell them if it's "Too high!", "Too low!", or "Correct! 🎉"
4. Track and display the number of attempts
5. **Bonus:** Limit to 10 guesses. If they run out, reveal the answer
6. **Bonus:** Validate that the input is a number — if not, show "Please enter a valid number" and don't count it as an attempt

### Lab 3 — Debugging Scope Issues with DevTools (20 min)

1. Open a prepared script with intentional scope bugs (your instructor will provide it, or write your own):
   - Using `var` inside a block and expecting it to be block-scoped
   - Accessing a `let` variable before declaration (TDZ error)
   - Missing variable declaration entirely
2. Open Chrome DevTools (F12) → Sources tab
3. Set breakpoints, step through the code, and inspect variable values in the Scope panel
4. Fix all the bugs

---

## 📝 Assignment — Grade Calculator

Build a **Grade Calculator** that runs in the browser console:

### Requirements

1. **Input:** Accept multiple assignment scores and their weights. Use `prompt()` for now (e.g., comma-separated scores and weights, or one at a time in a loop)
2. **Validation:**
   - Each score must be a number between 0 and 100
   - Each weight must be a positive number
   - Display clear error messages for invalid inputs
3. **Calculation:** Compute the weighted average:
   ```
   weightedAverage = (score₁ × weight₁ + score₂ × weight₂ + ...) / (weight₁ + weight₂ + ...)
   ```
4. **Output:** Determine the letter grade using `switch` or `if`/`else`:
   - A: 90–100, B: 80–89, C: 70–79, D: 60–69, F: 0–59
5. **Code quality:** Use `const` and `let` (no `var`), with descriptive variable names and comments

**Submission:** A single `.js` file or HTML page with comments explaining the logic.

### Optional Bonus Assignments

1. **Multi-Student Report:** Extend the calculator to handle multiple students. Store each student's name, scores, and calculated grade. At the end, display a summary table in the console using `console.table()`.
2. **Input Retry Loop:** Instead of accepting invalid input, loop the prompt until the user enters a valid value. Add a way to cancel (e.g., entering "q" exits the program).
3. **Temperature Converter:** Build a separate program that converts temperatures between Celsius, Fahrenheit, and Kelvin. Use a `switch` statement for the conversion direction and validate that the input is a valid number.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [JavaScript.info](https://javascript.info/) | Comprehensive, modern JavaScript tutorial. Excellent for beginners. Start here. |
| [MDN JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide) | Official reference for all JavaScript features. |
| [Eloquent JavaScript — Chapters 1-2](https://eloquentjavascript.net/) | Free online book — deep explanations of values, types, and program structure. |
| [Chrome DevTools — Debug JavaScript](https://developer.chrome.com/docs/devtools/javascript/) | Learn to use breakpoints, step through code, and inspect variables. |
| [freeCodeCamp — Basic JavaScript](https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/#basic-javascript) | Interactive exercises to practice syntax and fundamentals. |

---

## 📌 Key Takeaways

- JavaScript adds **behaviour and interactivity** to web pages
- Use `const` by default, `let` when you need to reassign — **never use `var`**
- JavaScript has 7 primitive types — know the difference between `null` (intentional) and `undefined` (unset)
- **Always use `===`** for comparison — never `==`
- Memorise the **8 falsy values** — everything else is truthy
- Use `for...of` for arrays and `for...in` for objects
- The browser console (F12) is your programming playground — experiment freely

---

*Next Lecture: [Lecture 10 — Functions, Arrays & Objects](./10%20-%20Functions,%20Arrays%20%26%20Objects.md)*