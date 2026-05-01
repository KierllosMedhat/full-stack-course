# Lecture 13: Asynchronous JavaScript — Callbacks, Promises & async/await

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Explain the difference between synchronous and asynchronous code
- Understand how the event loop, call stack, and task queue work together
- Use callbacks and recognise the "callback hell" problem
- Create and consume Promises with `.then()`, `.catch()`, and `.finally()`
- Chain Promises and use combinators (`Promise.all`, `Promise.allSettled`, `Promise.race`)
- Write clean async code with `async`/`await` and `try`/`catch`
- Fetch data from APIs using the Fetch API and work with JSON

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Synchronous vs asynchronous execution
- The event loop, call stack, and task queue
- Callbacks & callback hell
- Promises: states, `.then()`, `.catch()`, `.finally()`
- Promise chaining & combinators
- `async`/`await` syntax & error handling
- Fetch API & JSON

### Part 2 — Practice / Lab (90–120 min)

- Fetch user data from JSONPlaceholder API and render profiles
- Build a sequential animation chain using Promises
- Create a weather widget using `async`/`await`

---

## Synchronous vs Asynchronous

### Synchronous — One Thing at a Time

```js
console.log("First");
console.log("Second");
console.log("Third");
// Output: First, Second, Third (in order, each waits for the previous)
```

### Asynchronous — Start Now, Finish Later

```js
console.log("Start");
setTimeout(() => console.log("Timer done!"), 2000);
console.log("End");
// Output: Start, End, (after 2 seconds) Timer done!
```

**In plain English:** Synchronous code is like a queue at a coffee shop — each person waits for the one before them. Asynchronous code is like ordering online — you place the order and do other things while it's being prepared.

### Why We Need Async

- **Network requests** (fetching data from APIs) can take seconds
- **Timers** and **animations** run in the background
- The browser's **UI must not freeze** — if JavaScript blocks, the page becomes unresponsive

> [!IMPORTANT]
> JavaScript is **single-threaded** — it has only one call stack and can run one piece of code at a time. Asynchronous programming allows long tasks to run in the background without blocking the UI.

---

## The Event Loop

The event loop is JavaScript's mechanism for handling asynchronous code. Here's how it works:

### The Key Components

| Component | What It Does |
|-----------|-------------|
| **Call Stack** | Tracks function calls — functions execute one at a time, LIFO (last in, first out) |
| **Web APIs** | Browser features (timers, HTTP, DOM events) that work outside the JS engine |
| **Task Queue** (Macrotask) | Holds callbacks from `setTimeout`, `setInterval`, DOM events |
| **Microtask Queue** | Holds callbacks from Promises (`.then`, `.catch`). **Higher priority** than Task Queue |
| **Event Loop** | Continuously checks if the call stack is empty, then moves items from the queues |

### Execution Order

```js
console.log("A");                                    // 1. Runs immediately
setTimeout(() => console.log("B"), 0);               // 3. Task queue (waits)
Promise.resolve().then(() => console.log("C"));      // 2. Microtask queue (priority!)
console.log("D");                                    // 1. Runs immediately

// Output: A, D, C, B
```

**Why this order?**
1. `"A"` and `"D"` run immediately (on the call stack)
2. `"C"` is a microtask (Promise) — microtasks run before macrotasks
3. `"B"` is a macrotask (`setTimeout`) — runs last, even with a 0ms delay

> [!TIP]
> Visualise the event loop at [Loupe](http://latentflip.com/loupe/) — an amazing tool that shows the call stack, task queue, and event loop in action.

---

## Callbacks

**What is a callback?** A function passed to another function to be called later — when the async operation completes.

```js
function fetchData(url, callback) {
  setTimeout(() => {
    const data = { name: "Response from " + url };
    callback(null, data);  // Error-first pattern: (error, result)
  }, 1000);
}

fetchData("/api/users", (err, data) => {
  if (err) console.error(err);
  else console.log(data);
});
```

### The Problem: Callback Hell

When you need to do multiple async operations in sequence, callbacks nest deeper and deeper:

```js
getUser(userId, (err, user) => {
  if (err) return handleError(err);
  getPosts(user.id, (err, posts) => {
    if (err) return handleError(err);
    getComments(posts[0].id, (err, comments) => {
      if (err) return handleError(err);
      // ... more nesting = "Pyramid of Doom" 🔺
    });
  });
});
```

This code is hard to read, hard to debug, and hard to maintain. **Promises solve this problem.**

---

## Promises

**What is a Promise?** An object that represents a value that may not be available yet but will be at some point in the future (or will fail).

**In plain English:** A Promise is like ordering food online. You get a receipt (the Promise) immediately. Later, your food either arrives (fulfilled) or gets cancelled (rejected).

### Promise States

| State | Meaning |
|-------|---------|
| `pending` | The operation is still running — no result yet |
| `fulfilled` | The operation succeeded — has a result value |
| `rejected` | The operation failed — has an error reason |

### Creating a Promise

```js
const promise = new Promise((resolve, reject) => {
  // Simulate an async operation
  setTimeout(() => {
    const success = Math.random() > 0.5;
    
    if (success) {
      resolve("Data loaded!");     // Fulfil the promise
    } else {
      reject("Something went wrong");  // Reject the promise
    }
  }, 1000);
});
```

### Consuming a Promise

```js
promise
  .then(result => console.log("✅ Success:", result))     // Runs if fulfilled
  .catch(error => console.error("❌ Error:", error))       // Runs if rejected
  .finally(() => console.log("Done (either way)"));        // Always runs
```

---

## Promise Chaining

Each `.then()` returns a **new Promise**, enabling flat, readable sequential operations:

```js
// ❌ Nested callbacks (hard to read)
getUser(id, (err, user) => {
  getPosts(user, (err, posts) => {
    getComments(posts[0], (err, comments) => { ... });
  });
});

// ✅ Promise chain (flat and readable)
fetchUser(userId)
  .then(user => fetchPosts(user.id))
  .then(posts => fetchComments(posts[0].id))
  .then(comments => console.log(comments))
  .catch(err => console.error(err));   // ONE catch for the entire chain
```

### Rules for `.then()` Returns

| What You Return | What Happens |
|----------------|-------------|
| A value | Next `.then()` receives it immediately |
| A Promise | Next `.then()` waits for it to resolve |
| Throw an error | Goes to the nearest `.catch()` |

---

## Promise Combinators

Run multiple Promises in parallel or race them:

### `Promise.all()` — Wait for All (Fail-Fast)

```js
const [users, posts] = await Promise.all([
  fetch("/api/users").then(r => r.json()),
  fetch("/api/posts").then(r => r.json())
]);
// Both requests run in parallel — total time = slowest request
// If ANY one fails, the entire Promise.all rejects
```

### `Promise.allSettled()` — Wait for All (No Fail)

```js
const results = await Promise.allSettled([promise1, promise2, promise3]);
// Returns: [{ status: "fulfilled", value: ... }, { status: "rejected", reason: ... }, ...]
// Never rejects — gives you every result regardless of success/failure
```

### `Promise.race()` — First to Finish Wins

```js
const result = await Promise.race([
  fetch("/api/data"),
  new Promise((_, reject) => setTimeout(() => reject("Timeout"), 5000))
]);
// Whoever settles first wins — useful for timeout patterns
```

### `Promise.any()` — First Success Wins

```js
const fastest = await Promise.any([fetchFromServer1(), fetchFromServer2()]);
// Resolves with the first fulfilled Promise (ignores rejections)
// Only rejects if ALL promises reject
```

> [!TIP]
> **`Promise.all`** is the most commonly used combinator. Use it whenever you need to fetch multiple independent pieces of data simultaneously — it's much faster than awaiting each one sequentially.

---

## `async` / `await`

`async`/`await` is syntactic sugar over Promises — it makes async code look and read like synchronous code.

### The Basics

```js
async function getData() {
  try {
    const response = await fetch("/api/data");     // Pause until fetch completes
    
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }
    
    const data = await response.json();            // Pause until JSON parsing completes
    console.log(data);
    return data;
  } catch (err) {
    console.error("Fetch failed:", err);
  }
}
```

### Key Rules

| Rule | Detail |
|------|--------|
| `async` function always returns a Promise | Even if you return a plain value |
| `await` pauses execution | Only inside `async` functions (or top-level modules) |
| Error handling | Use `try`/`catch` around `await` calls |

### Sequential vs Parallel

```js
// ❌ Sequential (slow — waits for each one before starting the next)
const users = await fetchUsers();     // Wait...
const posts = await fetchPosts();     // Then wait...

// ✅ Parallel (fast — starts both at the same time)
const [users, posts] = await Promise.all([
  fetchUsers(),
  fetchPosts()
]);
```

> [!WARNING]
> A common mistake is using `await` for independent operations one after another. If two fetches don't depend on each other, always use `Promise.all` to run them in parallel — it can cut loading time in half.

---

## The Fetch API

The modern, Promise-based way to make HTTP requests from the browser:

```js
// With async/await (recommended)
async function getUsers() {
  const response = await fetch("https://jsonplaceholder.typicode.com/users");
  
  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status}`);
  }
  
  const users = await response.json();
  return users;
}
```

### Key Points About Fetch

| Point | Detail |
|-------|--------|
| Returns a Response object | Not the data directly — call `.json()` to get the data |
| HTTP errors don't reject | A 404 or 500 still resolves! Check `response.ok` |
| Only rejects on network failure | No internet, DNS failure, etc. |
| `.json()` returns a Promise | You need to `await` it or `.then()` it |

### Response Methods

| Method | Returns |
|--------|---------|
| `response.json()` | Parsed JSON data |
| `response.text()` | Plain text string |
| `response.blob()` | Binary data (images, files) |

---

## Working with JSON

**JSON** (JavaScript Object Notation) is the standard data format for web APIs.

```js
// JavaScript object → JSON string
const obj = { name: "Alice", age: 25 };
const jsonString = JSON.stringify(obj);
// '{"name":"Alice","age":25}'

// JSON string → JavaScript object
const parsed = JSON.parse(jsonString);
// { name: "Alice", age: 25 }
```

### Pretty-Printing JSON

```js
JSON.stringify(obj, null, 2);  // 2-space indentation for readability
```

> [!NOTE]
> JSON does **not** support functions, `undefined`, `Symbol`, or circular references. Dates are converted to strings. When you receive JSON from an API, date strings need to be manually converted back to `Date` objects.

---

## 🧪 Practice Labs

### Lab 1 — Fetch User Profiles from JSONPlaceholder (40 min)

1. Use the JSONPlaceholder API: `https://jsonplaceholder.typicode.com/users`
2. Fetch all 10 users using `async`/`await`
3. For each user, create a card element with: name, email, and city (use destructuring)
4. Render cards into the DOM using `createElement` and `textContent`
5. Add error handling: if the fetch fails, show an error message on the page
6. Add a loading spinner that shows while data is loading and hides when done

### Lab 2 — Sequential Animation Chain with Promises (35 min)

1. Create a function `animateBox(element, className, delay)` that returns a Promise
2. It adds a CSS class that triggers a transition, listens for `transitionend`, then resolves
3. Chain multiple animations: move box right → wait → move down → wait → move left
4. Implement using Promise chaining first, then refactor to `async`/`await`

### Lab 3 — Weather Widget with `async`/`await` (45 min)

1. Create a search input and button for city name
2. On submit, fetch current weather from an API:
   - Option A: Use [OpenWeatherMap](https://openweathermap.org/api) (requires free API key)
   - Option B: Use [wttr.in](https://wttr.in/London?format=j1) (no API key needed)
3. Display: city name, temperature, weather description, humidity
4. Handle errors: invalid city → "City not found", network failure → "Connection error"
5. Show a loading spinner during the fetch
6. **Bonus:** Save last 5 searched cities to `localStorage` and display as quick links

---

## 📝 Assignment — GitHub User Explorer

Build a **GitHub User Explorer** using the GitHub REST API (no authentication needed for public data):

### Features

1. **Search:** Input field to search by GitHub username
2. **Profile Display:** Show avatar, name, bio, location, public repos count, followers
3. **Repositories List:** Fetch and display the user's public repos (name, description, ⭐ stars, language)
4. **Followers List:** Show followers (avatar + username), clickable to view that user's profile
5. **Loading State:** Show a spinner or skeleton while data loads
6. **Error Handling:** "User not found" (404), network errors, rate limiting

### Technical Requirements

- Use `async`/`await` for all fetch calls
- API endpoints:
  - User: `https://api.github.com/users/{username}`
  - Repos: `https://api.github.com/users/{username}/repos`
  - Followers: `https://api.github.com/users/{username}/followers`
- Use `Promise.all` to fetch repos and followers **in parallel** after getting the user profile
- Organise code into functions — no global variables for data
- Style with CSS (clean and presentable)

**Submission:** Single HTML file with embedded CSS and JavaScript.

### Optional Bonus Assignments

1. **Pagination:** GitHub returns 30 repos per page. Add a "Load More" button that fetches the next page using the `?page=2` query parameter.
2. **Debounced Search:** Instead of a search button, use the `input` event with the debounce utility from Lecture 12 to search as the user types.
3. **Cache Responses:** Store fetched user data in a JavaScript `Map` object. If the same username is searched again, use the cached data instead of making another API call. Show "(cached)" next to cached results.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [JavaScript.info — Promises, async/await](https://javascript.info/async) | The best tutorial on async JavaScript — covers everything from callbacks to async/await. |
| [MDN — Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API) | Official reference for the Fetch API with detailed examples. |
| [MDN — Using Promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises) | Clear guide to creating, chaining, and error-handling with Promises. |
| [JSONPlaceholder](https://jsonplaceholder.typicode.com/) | Free fake REST API for testing — perfect for practice. |
| [Loupe — Event Loop Visualiser](http://latentflip.com/loupe/) | Interactive tool to visualise the call stack, task queue, and event loop. |
| [GitHub REST API Docs](https://docs.github.com/en/rest) | Complete documentation for the GitHub API used in the assignment. |

---

## 📌 Key Takeaways

- JavaScript is **single-threaded** — the event loop manages async execution
- **Microtasks** (Promises) execute before **macrotasks** (`setTimeout`, events)
- **Callbacks** are the foundation of async, but cause "callback hell" when nested
- **Promises** flatten async chains with `.then()` — one `.catch()` handles all errors
- **`async`/`await`** makes async code read like synchronous code — use `try`/`catch` for errors
- **`Promise.all`** runs independent async operations in parallel — much faster than sequential `await`
- **Fetch API** is the modern way to make HTTP requests — always check `response.ok`
- **JSON** is the universal data format for web APIs

---

*Next Lecture: [Lecture 14 — ES6+ Modern Features & JavaScript Tooling](./14%20-%20ES6+%20Modern%20Features%20%26%20JavaScript%20Tooling.md)*