# Lecture 10: Functions, Arrays & Objects

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Write functions using declarations, expressions, and arrow syntax
- Use default parameters, rest parameters, and the spread operator
- Understand higher-order functions and callbacks
- Create, modify, and search arrays using built-in methods
- Transform data with `map()`, `filter()`, `reduce()`, `find()`, `some()`, `every()`
- Create and access objects using dot and bracket notation
- Extract values with array and object destructuring
- Use immutable update patterns with the spread operator

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Function declarations, expressions, arrow functions
- Parameters: defaults, rest, spread
- Higher-order functions & callbacks
- Array basics: creation, `push`/`pop`, `splice`, `slice`, `indexOf`, `includes`
- Array iteration: `forEach`, `map`, `filter`, `reduce`, `find`, `some`, `every`
- Objects: literals, dot/bracket notation, property shorthand, computed properties
- Destructuring: arrays, objects, nested, function parameters

### Part 2 — Practice / Lab (90–120 min)

- Todo list with CRUD array methods
- Data transformation pipeline (`map`, `filter`, `reduce`)
- Student record system with objects and destructuring

---

## Functions

**What is a function?** A function is a reusable block of code that performs a specific task. Instead of writing the same code over and over, you define it once as a function and call it whenever you need it.

**In plain English:** Think of a function like a recipe. You write the recipe once (the function definition), and every time you want to make the dish, you follow the recipe (calling the function). You can change the ingredients (parameters) each time.

### Three Ways to Write Functions

**1. Function Declaration** (hoisted — can be called before it's defined):

```js
function greet(name) {
  return `Hello, ${name}!`;
}

greet("Alice");  // "Hello, Alice!"
```

**2. Function Expression** (not hoisted — must be defined before calling):

```js
const greet = function(name) {
  return `Hello, ${name}!`;
};
```

**3. Arrow Function** (concise syntax, great for callbacks):

```js
// Full form
const greet = (name) => {
  return `Hello, ${name}!`;
};

// Short form (single expression — implicit return)
const greet = (name) => `Hello, ${name}!`;

// One parameter — parentheses optional
const greet = name => `Hello, ${name}!`;

// No parameters — parentheses required
const sayHello = () => console.log("Hello!");
```

### Key Difference: Arrow Functions and `this`

Arrow functions do NOT have their own `this` — they inherit `this` from the surrounding scope. This matters later with objects and classes, but for now just know:
- Use **arrow functions** for short callbacks (inside `map`, `filter`, etc.)
- Use **function declarations** for main named functions

> [!TIP]
> When an arrow function has a **single expression**, you can omit the `{ }` braces and the `return` keyword — the value is returned automatically. This is called an "implicit return."

---

## Parameters — Default, Rest, and Spread

### Default Parameters

Give a parameter a fallback value if no argument is provided:

```js
function greet(name = "Guest") {
  return `Hello, ${name}!`;
}

greet();          // "Hello, Guest!"
greet("Alice");   // "Hello, Alice!"
```

### Rest Parameters (`...args`)

Collects all remaining arguments into an **array**:

```js
function sum(...numbers) {
  return numbers.reduce((total, n) => total + n, 0);
}

sum(1, 2, 3, 4);  // 10
sum(5, 10);        // 15
```

### Spread Operator (`...`)

Expands an array (or object) into individual elements:

```js
const nums = [1, 2, 3];
console.log(Math.max(...nums));  // 3 (same as Math.max(1, 2, 3))

// Merge arrays
const arr1 = [1, 2];
const arr2 = [3, 4];
const combined = [...arr1, ...arr2];  // [1, 2, 3, 4]
```

> [!NOTE]
> **Rest** collects: `...args` in function parameters gathers arguments into an array. **Spread** expands: `...array` in expressions expands an array into individual values. Same `...` syntax, opposite directions!

---

## Higher-Order Functions & Callbacks

### What is a Higher-Order Function?

A function that **takes another function as an argument** or **returns a function**.

### What is a Callback?

A function passed as an argument to another function, to be "called back" later:

```js
function processUserInput(callback) {
  const name = prompt("Enter your name:");
  callback(name);  // Call the function we received
}

processUserInput((name) => console.log(`Hello, ${name}!`));
```

### Returning a Function

```js
function createMultiplier(factor) {
  return (number) => number * factor;
}

const double = createMultiplier(2);
const triple = createMultiplier(3);

console.log(double(5));   // 10
console.log(triple(5));   // 15
```

> [!TIP]
> You've already seen higher-order functions without realising it — `addEventListener`, `setTimeout`, and the array methods we'll learn next (`map`, `filter`, `reduce`) all take callback functions.

---

## Arrays — Creation & Basic Methods

**What is an array?** An ordered list of values. Each value has a position (index), starting from `0`.

```js
const fruits = ["apple", "banana", "cherry"];
console.log(fruits[0]);      // "apple" (first item)
console.log(fruits.length);  // 3
```

### Adding and Removing Elements

| Method | What It Does | Mutates Original? |
|--------|-------------|-------------------|
| `push(item)` | Adds to the **end** | ✅ Yes |
| `pop()` | Removes from the **end** | ✅ Yes |
| `unshift(item)` | Adds to the **start** | ✅ Yes |
| `shift()` | Removes from the **start** | ✅ Yes |

### `splice()` — The Swiss Army Knife (Mutating)

```js
const arr = [1, 2, 3, 4, 5];

arr.splice(2, 1);          // Remove 1 item at index 2 → [1, 2, 4, 5]
arr.splice(2, 0, 99);      // Insert 99 at index 2 → [1, 2, 99, 4, 5]
arr.splice(2, 1, 99, 100); // Replace 1 item with 2 → [1, 2, 99, 100, 5]
```

### `slice()` — Copy a Portion (Non-Mutating)

```js
const arr = [1, 2, 3, 4, 5];

arr.slice(1, 3);   // [2, 3] — from index 1 up to (not including) 3
arr.slice();       // [1, 2, 3, 4, 5] — shallow copy of entire array
```

### Searching

```js
const fruits = ["apple", "banana", "cherry"];

fruits.indexOf("banana");    // 1 (returns index, or -1 if not found)
fruits.includes("cherry");   // true (returns boolean)
```

---

## Array Iteration Methods

These are the most important methods in JavaScript. They take a callback function and loop through the array automatically.

### `forEach()` — Do Something With Each Item (No Return Value)

```js
["apple", "banana", "cherry"].forEach((fruit, index) => {
  console.log(`${index}: ${fruit}`);
});
```

### `map()` — Transform Each Item → New Array

```js
const numbers = [1, 2, 3, 4];
const doubled = numbers.map(n => n * 2);
// doubled: [2, 4, 6, 8]
// numbers: [1, 2, 3, 4] (unchanged!)
```

### `filter()` — Keep Items That Pass a Test → New Array

```js
const numbers = [1, 2, 3, 4, 5, 6];
const evens = numbers.filter(n => n % 2 === 0);
// evens: [2, 4, 6]
```

### `find()` — Get the First Match (or `undefined`)

```js
const users = [
  { name: "Alice", age: 25 },
  { name: "Bob", age: 30 }
];

const bob = users.find(u => u.name === "Bob");
// { name: "Bob", age: 30 }
```

### `reduce()` — Combine Everything Into a Single Value

```js
const numbers = [1, 2, 3, 4];
const total = numbers.reduce((accumulator, current) => accumulator + current, 0);
// total: 10
```

**How `reduce` works step by step:**

| Step | `accumulator` | `current` | Result |
|------|---------------|-----------|--------|
| 1 | `0` (initial) | `1` | `0 + 1 = 1` |
| 2 | `1` | `2` | `1 + 2 = 3` |
| 3 | `3` | `3` | `3 + 3 = 6` |
| 4 | `6` | `4` | `6 + 4 = 10` |

### `some()` and `every()` — Boolean Tests

```js
const numbers = [1, 2, 3, 4, 5];

numbers.some(n => n > 4);    // true — at least one is > 4
numbers.every(n => n > 0);   // true — ALL are > 0
```

### `sort()` — Sort In Place (Mutating!)

```js
// ⚠️ Default sort converts to strings: [1, 10, 2, 3] — wrong!
// Always provide a comparison function for numbers:
const sorted = [...numbers].sort((a, b) => a - b);  // Ascending
const desc = [...numbers].sort((a, b) => b - a);     // Descending
```

> [!IMPORTANT]
> `map`, `filter`, `find`, `some`, `every`, and `reduce` all return new values — they **don't modify** the original array. `sort` and `splice` **do** modify the original — always spread first (`[...arr].sort(...)`) if you want to keep the original intact.

---

## Objects

**What is an object?** A collection of **key-value pairs** (also called properties). Objects represent real-world entities — a user, a product, a car.

```js
const person = {
  name: "Alice",            // key: value
  age: 25,
  "favourite colour": "blue"  // Keys with spaces must be quoted
};
```

### Accessing Properties

```js
person.name;                  // "Alice" — dot notation (most common)
person["favourite colour"];   // "blue" — bracket notation (required for special keys)

const key = "age";
person[key];                  // 25 — bracket notation with a variable
```

### Property Shorthand

When the variable name matches the key name:

```js
const name = "Bob";
const age = 30;
const user = { name, age };  // { name: "Bob", age: 30 }
```

### Adding, Updating, and Removing Properties

```js
person.city = "Cairo";       // Add new property
person.age = 26;             // Update existing property
delete person.age;           // Remove property
```

### Checking if a Property Exists

```js
"name" in person;                // true
person.hasOwnProperty("name");  // true
```

---

## Destructuring

**What is destructuring?** A shorthand way to extract values from arrays and objects into individual variables.

### Array Destructuring

```js
const numbers = [1, 2, 3];

const [first, second, third] = numbers;
// first: 1, second: 2, third: 3

const [a, , b] = numbers;     // Skip the second element
// a: 1, b: 3

const [head, ...rest] = numbers;  // Rest collects remaining
// head: 1, rest: [2, 3]
```

### Object Destructuring

```js
const person = { name: "Alice", age: 25, city: "Cairo" };

const { name, age } = person;           // Extract by key name
const { name: userName } = person;      // Rename the variable
const { country = "Egypt" } = person;   // Default value if key missing
```

### Nested Destructuring

```js
const user = {
  id: 1,
  details: { firstName: "Alice", lastName: "Smith" }
};

const { details: { firstName, lastName } } = user;
// firstName: "Alice", lastName: "Smith"
```

### Destructuring in Function Parameters

```js
function displayUser({ name, age }) {
  console.log(`${name} is ${age} years old`);
}

displayUser({ name: "Alice", age: 25 });
```

> [!TIP]
> Destructuring is used **everywhere** in modern JavaScript — function parameters, import statements, React/Angular components. Practice it until it feels natural.

---

## Immutable Updates with Spread

Instead of modifying (mutating) the original array or object, create a **new copy** with the changes applied:

### Array — Immutable Updates

```js
const todos = ["Buy milk", "Clean house"];

// Add item (instead of push)
const added = [...todos, "Walk dog"];

// Remove item (instead of splice)
const removed = todos.filter(todo => todo !== "Buy milk");

// Update item
const updated = todos.map(todo =>
  todo === "Clean house" ? "Deep clean house" : todo
);
```

### Object — Immutable Updates

```js
const user = { name: "Alice", age: 25 };

// Update a property
const updatedUser = { ...user, age: 26 };

// Add a property
const withCity = { ...user, city: "Cairo" };
```

> [!IMPORTANT]
> **Immutable updates** are a core pattern in modern web development. Angular, React, and Redux all rely on creating new objects/arrays rather than modifying existing ones. This makes change detection faster and bugs easier to find.

---

## 🧪 Practice Labs

### Lab 1 — Todo List with CRUD Array Methods (45 min)

1. Create an empty array `todos`
2. Implement these functions using arrow functions:
   - `addTodo(title)` — adds `{ id, title, completed: false }` using spread (immutable)
   - `removeTodo(id)` — removes the todo with that `id` using `filter`
   - `toggleTodo(id)` — toggles `completed` status using `map` (immutable)
   - `editTodo(id, newTitle)` — updates the title using `map`
3. Display the list after each operation using `console.table()`
4. Keep all functions **pure** — return new arrays, don't mutate the original

### Lab 2 — Data Transformation Pipeline (35 min)

Given a product dataset:

```js
const products = [
  { name: "Laptop", price: 1200, category: "Electronics" },
  { name: "Shirt", price: 25, category: "Clothing" },
  { name: "Phone", price: 800, category: "Electronics" },
  { name: "Pants", price: 45, category: "Clothing" },
  { name: "Tablet", price: 500, category: "Electronics" },
];
```

1. **Filter** — Get only "Electronics" products
2. **Map** — Create an array of product names in uppercase
3. **Reduce** — Calculate the total price of all products
4. **Reduce (advanced)** — Group products by category into an object: `{ Electronics: [...], Clothing: [...] }`
5. **Sort** — Sort products by price descending (use spread + sort)
6. **Chain** — In one expression, filter electronics, sort by price, and map to names
7. Check with `some`/`every` if all products are under $2000

### Lab 3 — Student Record System (30 min)

1. Create a function that takes a student object and returns a summary using **destructuring in the parameter**:
   ```js
   function summarise({ name, scores: { math, english, science } }) {
     const avg = (math + english + science) / 3;
     return `${name}: Average ${avg.toFixed(1)}`;
   }
   ```
2. Create an array of 5 student objects with nested `scores`
3. Use `map` to generate an array of summaries
4. Use `filter` to find students with average above 80
5. Use `reduce` to find the student with the highest average

---

## 📝 Assignment — Library Management System

Build a **Library Management System** using arrays of book objects:

### Book Structure

```js
{ id: 1, title: "1984", author: "George Orwell", genre: "Fiction", rating: 4.5, year: 1949 }
```

### Required Functions

1. `addBook(library, book)` — Returns a new array with the book added
2. `removeBook(library, id)` — Returns a new array without the book
3. `searchBooks(library, query)` — Returns books where title or author contains the query (case-insensitive)
4. `filterByGenre(library, genre)` — Returns books matching the genre
5. `sortByRating(library, ascending = true)` — Returns a new sorted array
6. `getAverageRating(library)` — Returns the average rating using `reduce`
7. `getTopRated(library, n = 3)` — Returns the top N rated books
8. `updateBookRating(library, id, newRating)` — Returns a new array with the updated rating

### Requirements

- All functions must be **pure** (return new arrays/objects, never mutate the original)
- Use arrow functions where appropriate
- Use destructuring where helpful
- Test with a seed dataset of at least 6 books

**Submission:** Single `.js` file with functions and demonstration calls logged to console.

### Optional Bonus Assignments

1. **Statistics Dashboard:** Add functions that return: total books, books per genre (using `reduce` to group), oldest book, newest book, and a reading time estimate (assume 250 words/page, 300 pages per book).
2. **Method Chaining:** Write a single expression that filters books by genre, sorts by rating descending, takes the top 3, and maps to a formatted string like `"1984 by George Orwell (★ 4.5)"`. Use chaining: `library.filter(...).sort(...).slice(0, 3).map(...)`.
3. **Undo System:** Implement a simple undo stack. Each time you modify the library (add, remove, update), push the previous state onto an `undoStack` array. Implement an `undo()` function that restores the last state.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [JavaScript.info — Functions](https://javascript.info/function-basics) | Clear, beginner-friendly guide to function syntax and concepts. |
| [JavaScript.info — Array Methods](https://javascript.info/array-methods) | Comprehensive guide to all array methods with interactive examples. Bookmark this! |
| [JavaScript.info — Destructuring](https://javascript.info/destructuring-assignment) | Complete guide to array and object destructuring with many examples. |
| [MDN — Array Reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array) | Official reference for every array method with full documentation. |
| [JavaScript.info — Objects](https://javascript.info/object) | Everything about object creation, access, and manipulation. |

---

## 📌 Key Takeaways

- **Arrow functions** are concise and inherit `this` — use them for callbacks
- **Rest** (`...args`) collects arguments; **Spread** (`...arr`) expands them
- `map`, `filter`, `reduce` are the **core trio** of array methods — master them
- **Destructuring** extracts values from arrays and objects into variables in one step
- Prefer **immutable updates** (spread + `map`/`filter`) over mutation (`push`/`splice`)
- `sort()` mutates the original — always spread first: `[...arr].sort(...)`
- Use `console.table()` to display arrays and objects in a readable format

---

*Next Lecture: [Lecture 11 — DOM Manipulation & Events](./11%20-%20DOM%20Manipulation%20%26%20Events.md)*
