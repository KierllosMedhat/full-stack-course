# Lecture 12: Advanced JavaScript — Scope, Closures & `this`

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Understand lexical scope and the scope chain
- Define closures and use them for data privacy and function factories
- Explain how the `this` keyword works in different calling contexts
- Use `call`, `apply`, and `bind` to control `this` explicitly
- Understand why arrow functions behave differently with `this`
- Organise code using ES modules (`import` / `export`)

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Lexical scope vs dynamic scope; scope chain
- Closures: definition, use cases, memory considerations
- The `this` keyword: default, implicit, explicit (`call`/`apply`/`bind`), `new` binding
- Arrow functions and lexical `this`
- IIFE pattern and module encapsulation
- ES modules: `import`/`export`, default vs named exports

### Part 2 — Practice / Lab (90–120 min)

- Counter module using closures (private state)
- Debounce utility with closures
- Refactor a script into ES modules

---

## Lexical Scope

**What is scope?** Scope determines **where variables are accessible** in your code. Think of it like rooms in a building — a variable declared inside a room (function/block) is only visible inside that room.

**JavaScript uses lexical (static) scope** — scope is determined by **where** functions are written in the source code, not where they are called from.

```js
const name = "Alice";

function greet() {
  console.log(`Hello, ${name}`);  // Looks for 'name' where greet was DEFINED
}

function caller() {
  const name = "Bob";
  greet();  // Prints "Hello, Alice" — NOT "Bob"!
}

caller();
```

**Why?** `greet()` was defined in the global scope, so it looks for `name` in the global scope — regardless of where it's called from.

### The Scope Chain

When JavaScript needs a variable, it searches from the **innermost scope outward**:

```js
const globalVar = "global";

function outer() {
  const outerVar = "outer";
  
  function inner() {
    const innerVar = "inner";
    console.log(innerVar);   // ✅ Found locally
    console.log(outerVar);   // ✅ Found in outer's scope
    console.log(globalVar);  // ✅ Found in global scope
  }
  
  inner();
}

outer();
```

**In plain English:** Each function has access to its own variables AND all variables from the functions that contain it, all the way up to the global scope. It's like nested boxes — an inner box can see everything in the outer boxes.

> [!NOTE]
> `let` and `const` are **block-scoped** — they respect `{ }` braces. `var` is **function-scoped** — it ignores blocks (which is why we avoid `var`). This is one more reason to always use `let` and `const`.

---

## Closures

**What is a closure?** A closure is when a function **remembers** and can access variables from its outer scope, even after the outer function has finished running.

### The Classic Example

```js
function createCounter() {
  let count = 0;  // Private variable — only accessible inside this function
  
  return function() {
    count++;
    return count;
  };
}

const counter = createCounter();
console.log(counter());  // 1
console.log(counter());  // 2
console.log(counter());  // 3
// count is NOT accessible directly — it's private!
```

**What happened step by step:**

1. `createCounter()` runs and creates a `count` variable
2. It returns an inner function that references `count`
3. `createCounter()` finishes — but `count` is NOT destroyed because the inner function still references it
4. Each call to `counter()` accesses and modifies the same `count` variable

**In plain English:** The inner function "closes over" the variable `count`, keeping it alive in memory. It's like a backpack — the function carries its variables with it wherever it goes.

### Why Closures Matter — Practical Use Cases

**1. Data Privacy (Encapsulation):**

```js
function createUser(name) {
  let loginCount = 0;  // Private — can't be accessed from outside
  
  return {
    getName: () => name,
    login: () => {
      loginCount++;
      return `${name} logged in ${loginCount} times`;
    }
  };
}

const user = createUser("Alice");
user.login();         // "Alice logged in 1 times"
user.login();         // "Alice logged in 2 times"
// user.loginCount    — undefined! It's private.
```

**2. Function Factories:**

```js
function createMultiplier(factor) {
  return (number) => number * factor;
}

const double = createMultiplier(2);
const triple = createMultiplier(3);

double(5);   // 10
triple(5);   // 15
```

**3. The Classic `var` Loop Bug (and Closure Fix):**

```js
// ❌ Bug with var
for (var i = 1; i <= 3; i++) {
  setTimeout(() => console.log(i), i * 1000);
}
// Prints: 4, 4, 4 — because var is function-scoped, all callbacks share the same i

// ✅ Fix with let (creates a new i for each iteration)
for (let i = 1; i <= 3; i++) {
  setTimeout(() => console.log(i), i * 1000);
}
// Prints: 1, 2, 3
```

> [!TIP]
> Every function in JavaScript creates a closure — it's not something you opt into. Understanding closures helps you write cleaner code and debug mysterious bugs. They're also the foundation of many design patterns used in Angular and React.

---

## Memory Considerations

Closures keep references to outer variables alive, which means those variables **cannot be garbage collected** as long as the closure exists.

```js
function createBigData() {
  const bigArray = new Array(1_000_000).fill("data");
  
  return () => {
    console.log("Hello");  // Doesn't use bigArray, but still holds a reference!
  };
}

const fn = createBigData();
// bigArray stays in memory because fn's closure references it
```

### Best Practices

- Only close over variables you actually need
- Set closures to `null` when no longer needed in long-running applications
- Be mindful of event listeners that hold large DOM references

> [!WARNING]
> In single-page applications (like Angular apps) that stay open for hours, closure-based memory leaks can degrade performance. Use Chrome DevTools → Memory → Heap Snapshot to identify retained objects.

---

## The `this` Keyword

`this` is a special keyword that refers to the **execution context** of a function. Unlike other languages, `this` in JavaScript is determined by **how the function is called**, not where it's defined.

### Rule 1: Default Binding (Standalone Call)

```js
function showThis() {
  console.log(this);
}

showThis();  // window (browser) or global (Node.js)
             // In strict mode: undefined
```

### Rule 2: Implicit Binding (Method Call)

```js
const person = {
  name: "Alice",
  greet() {
    console.log(`Hi, I'm ${this.name}`);
  }
};

person.greet();  // "Hi, I'm Alice" — this = person
```

**Common pitfall — losing `this`:**

```js
const greetFn = person.greet;
greetFn();  // "Hi, I'm undefined" — this = window/global (standalone call!)
```

### Rule 3: Explicit Binding (`call`, `apply`, `bind`)

Force a specific `this` value:

```js
function greet(greeting) {
  console.log(`${greeting}, I'm ${this.name}`);
}

const alice = { name: "Alice" };

greet.call(alice, "Hello");    // "Hello, I'm Alice" — call: comma-separated args
greet.apply(alice, ["Hi"]);    // "Hi, I'm Alice" — apply: args in array
const bound = greet.bind(alice, "Hey");
bound();                        // "Hey, I'm Alice" — bind: returns new function
```

| Method | Invokes Immediately? | Arguments |
|--------|---------------------|-----------|
| `call` | ✅ Yes | Comma-separated |
| `apply` | ✅ Yes | Array |
| `bind` | ❌ No — returns a new function | Comma-separated |

### Rule 4: `new` Binding (Constructor Call)

```js
function Person(name) {
  this.name = name;  // this = the new object being created
}

const bob = new Person("Bob");
// bob.name === "Bob"
```

> [!TIP]
> **The golden rule:** Look at the **call site** (how the function is called). `obj.method()` → `this` is `obj`. `fn()` → `this` is `window`/`undefined`. `new Fn()` → `this` is the new object. `fn.call(obj)` → `this` is `obj`.

---

## Arrow Functions and Lexical `this`

Arrow functions do **NOT** have their own `this`. They inherit `this` from the **enclosing lexical scope** where they are defined:

```js
const person = {
  name: "Alice",
  
  // ❌ Regular function inside setTimeout — loses this
  greet() {
    setTimeout(function() {
      console.log(this.name);  // undefined (this = window)
    }, 1000);
  },
  
  // ✅ Arrow function — inherits this from greet()
  greetArrow() {
    setTimeout(() => {
      console.log(this.name);  // "Alice" (this = person)
    }, 1000);
  }
};
```

### When NOT to Use Arrow Functions

**Don't use arrow functions as object methods:**

```js
const obj = {
  name: "Test",
  sayName: () => console.log(this.name)  // ❌ this = global, not obj
};

obj.sayName();  // undefined
```

> [!IMPORTANT]
> Use **arrow functions** for callbacks (inside `map`, `filter`, `setTimeout`, event handlers inside methods). Use **regular functions** for object methods and constructors.

---

## IIFE (Immediately Invoked Function Expression)

A function that runs immediately after being defined — used to create a private scope:

```js
(function() {
  const secret = "hidden";
  console.log("This runs immediately!");
})();

// secret is NOT accessible here
```

### The Module Pattern (Pre-ES6)

```js
const CounterModule = (function() {
  let count = 0;  // Private
  
  return {
    increment: () => ++count,
    decrement: () => --count,
    getCount: () => count
  };
})();

CounterModule.increment();     // 1
CounterModule.getCount();      // 1
// count is inaccessible directly
```

> [!NOTE]
> IIFEs were the standard way to create modules before ES6. You'll encounter them in legacy code. Modern code uses ES modules instead.

---

## ES Modules — `import` / `export`

Modern JavaScript uses native modules for code organisation and encapsulation.

### Named Exports (Multiple Per File)

```js
// math.js
export const add = (a, b) => a + b;
export const subtract = (a, b) => a - b;
```

```js
// app.js
import { add, subtract } from './math.js';
console.log(add(2, 3));  // 5
```

### Default Export (One Per File)

```js
// logger.js
export default function log(msg) {
  console.log(`[LOG]: ${msg}`);
}
```

```js
// app.js
import log from './logger.js';  // No braces for default imports
log("Hello!");
```

### Using Modules in HTML

```html
<script type="module" src="app.js"></script>
```

Key differences from regular scripts:
- Modules are **deferred** by default (run after HTML parsing)
- **Strict mode** is enabled automatically
- Top-level variables are **not global** — you must explicitly `export`/`import`

> [!WARNING]
> ES modules require an HTTP server — they don't work with `file://` URLs. Use Live Server in VS Code, or any local dev server.

---

## 🧪 Practice Labs

### Lab 1 — Counter Module with Closures (40 min)

1. Create a function `createCounter(initialValue, step)` that returns an object with methods:
   - `increment()` — increases by `step`
   - `decrement()` — decreases by `step`
   - `reset()` — resets to `initialValue`
   - `getValue()` — returns current count
2. The `count` variable must be **truly private** — not accessible on the returned object
3. Instantiate **multiple counters** and prove they have independent state
4. **Bonus:** Add a `getHistory()` method that returns an array of all operations with timestamps

### Lab 2 — Debounce Utility with Closures (35 min)

1. Implement `debounce(fn, delay)`:
   - Returns a new function that waits `delay` ms after the last call before executing `fn`
   - Uses a closure variable to store the timeout ID
   - Clears the previous timeout on each call
2. Connect it to the DOM: create an input field that logs the value only after the user stops typing for 500ms:
   ```js
   const debouncedSearch = debounce((value) => {
     console.log("Searching:", value);
   }, 500);
   
   input.addEventListener('input', (e) => debouncedSearch(e.target.value));
   ```
3. **Bonus:** Implement `throttle(fn, interval)` — ensures `fn` is called at most once per `interval`

### Lab 3 — Refactor to ES Modules (35 min)

1. Take your Task Manager code from Lecture 11 (or a provided script)
2. Split it into separate files:
   - `taskModel.js` — manages the tasks array, add/delete/toggle functions
   - `taskView.js` — DOM rendering functions
   - `app.js` — main entry point, imports the modules
3. Use named exports and imports
4. Ensure it works via Live Server
5. **Bonus:** Add `storage.js` that exports `saveTasks()`/`loadTasks()` using `localStorage`

---

## 📝 Assignment — Bank Account Simulator

Build a **Bank Account Simulator** using closures for private state:

### Requirements

1. **Factory function** `createAccount(holder, initialBalance)`:
   - `holder` and `balance` must be **private** — accessible only through methods
   - `balance` cannot be read or modified directly from the returned object
   
2. **Methods:**
   - `deposit(amount)` — adds to balance. Throws error if amount ≤ 0
   - `withdraw(amount)` — subtracts from balance. Throws error if insufficient funds
   - `transfer(amount, targetAccount)` — withdraws from this account and deposits into another
   - `getBalance()` — returns current balance
   - `getStatement()` — returns a copy of all transactions

3. **Transaction History:**
   - Private `transactions` array inside the closure
   - Each operation records `{ type, amount, date, balanceAfter }`
   - `getStatement()` returns a **deep copy** (to prevent external mutation)

4. **Test:** Create multiple accounts, perform deposits, withdrawals, and transfers. Prove accounts have independent state.

**Submission:** HTML file or ES module with `createAccount` factory and test code.

### Optional Bonus Assignments

1. **Interest Calculator:** Add a `addInterest(rate)` method that applies compound interest and logs it as a transaction. Then write a function `projectBalance(account, rate, years)` that simulates yearly interest without modifying the actual balance.
2. **`this` Binding Challenge:** Create an object `bankManager` with methods that use `this.accounts` (an array of accounts). Demonstrate the "lost `this`" problem by passing a method as a callback to `setTimeout`, then fix it three ways: `bind`, arrow function in the method, and wrapping in an outer function.
3. **Module Architecture:** Split the bank simulator into ES modules: `account.js` (factory), `bank.js` (manages multiple accounts), and `app.js` (demo). Export and import functions across files.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [JavaScript.info — Closures](https://javascript.info/closure) | The best beginner-friendly explanation of closures with step-by-step examples. |
| [MDN — Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures) | Official reference with practical use cases and common patterns. |
| [MDN — `this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this) | Complete guide to how `this` works in every calling context. |
| [MDN — ES Modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules) | Official guide to `import`/`export` syntax and module features. |
| [You Don't Know JS — Scope & Closures](https://github.com/getify/You-Dont-Know-JS) | Free, in-depth book on scope, closures, and hoisting. The definitive resource. |

---

## 📌 Key Takeaways

- JavaScript uses **lexical scope** — variable access is determined by where code is written, not where it runs
- A **closure** is a function that retains access to its outer scope even after the outer function returns
- Closures enable **data privacy**, **function factories**, and **state in async callbacks**
- The `this` keyword depends on the **call site**: `obj.method()` → `obj`, `fn()` → `window`/`undefined`
- **Arrow functions** inherit `this` from the surrounding scope — perfect for callbacks
- Use `call`/`apply` to invoke with a specific `this`; use `bind` to create a permanently bound function
- **ES modules** (`import`/`export`) are the modern standard for code organisation — they replace IIFEs

---

*Next Lecture: [Lecture 13 — Asynchronous JavaScript: Callbacks, Promises & async/await](./13%20-%20Asynchronous%20JavaScript%20—%20Callbacks,%20Promises%20%26%20async-await.md)*