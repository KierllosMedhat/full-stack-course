# Lecture 14: ES6+ Modern Features & JavaScript Tooling

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Use template literals for string interpolation and multiline strings
- Safely access nested properties with optional chaining (`?.`) and nullish coalescing (`??`)
- Write classes with constructors, methods, inheritance (`extends`), and `static` methods
- Use `Set` and `Map` for specialised data collections
- Set up a modern JavaScript project with npm, Vite, and ESLint
- Understand what bundlers do and why they matter

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Template literals & tagged templates
- Optional chaining (`?.`) & nullish coalescing (`??`)
- Classes: constructor, methods, inheritance, `super`, `static`
- Collections: `Set`, `Map`, `WeakSet`, `WeakMap`
- Tooling: npm, `package.json`, `node_modules`
- Bundlers: Webpack, Vite, Parcel
- Linting: ESLint configuration
- Transpilation, polyfills, and browser support

### Part 2 — Practice / Lab (90–120 min)

- Refactor a project to use ES6 classes
- Set up a project with npm, ESLint, and Vite
- Build a class-based component system with inheritance

---

## Template Literals

Template literals use **backticks** (`` ` ``) instead of quotes, enabling string interpolation and multiline strings:

### String Interpolation

```js
const name = "Alice";
const age = 25;

// ❌ Old way (concatenation)
const greeting = "Hello, " + name + ". You are " + age + " years old.";

// ✅ Template literal
const greeting = `Hello, ${name}. You are ${age} years old.`;
```

Inside `${ }`, you can put **any JavaScript expression**: variables, calculations, function calls, ternaries.

### Multiline Strings

```js
const html = `
  <div class="card">
    <h2>${title}</h2>
    <p>${body}</p>
  </div>
`;
```

### Tagged Templates (Advanced)

A function can process a template literal — useful for escaping HTML, internationalisation, and CSS-in-JS:

```js
function safeHTML(strings, ...values) {
  return strings.reduce((result, str, i) => {
    const escaped = String(values[i] ?? "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return result + str + escaped;
  }, "");
}

const userInput = '<script>alert("xss")</script>';
const safe = safeHTML`<p>User said: ${userInput}</p>`;
// "<p>User said: &lt;script&gt;alert("xss")&lt;/script&gt;</p>"
```

> [!TIP]
> Template literals replace the old `+` concatenation entirely. Use them everywhere — they're cleaner, more readable, and support expressions inline.

---

## Optional Chaining (`?.`) & Nullish Coalescing (`??`)

### Optional Chaining — Safe Property Access

Safely access nested properties that might be `null` or `undefined` — without crashing:

```js
const user = { profile: { name: "Alice" } };

// ❌ Without optional chaining — crashes if address is undefined
const zip = user.address.zip;          // TypeError!

// ✅ With optional chaining — returns undefined gracefully
const zip = user.address?.zip;         // undefined (no error)
const name = user.profile?.name;       // "Alice"
```

Also works with methods and dynamic properties:

```js
const result = obj.method?.();         // Calls method if it exists
const value = obj?.[dynamicKey];       // Accesses dynamic property safely
```

### Nullish Coalescing — Smart Defaults

`??` returns the right side **only** when the left side is `null` or `undefined` — not for other falsy values like `0` or `""`:

```js
const count = data.count ?? 0;     // If count is null/undefined → use 0
                                    // If count is 0 → keeps 0!

// Difference from ||
0 || 10;     // 10   — || treats 0 as falsy
0 ?? 10;     // 0    — ?? only checks null/undefined
```

**In plain English:** `||` means "use the right side if the left is any falsy value." `??` means "use the right side only if the left is null or undefined." Use `??` when `0`, `""`, or `false` are valid values.

> [!IMPORTANT]
> These two operators are essential for working with API data, where properties might be missing or explicitly set to `0` or empty strings. Always use `??` instead of `||` for numeric or boolean defaults.

---

## ES6 Classes

**What is a class?** A blueprint for creating objects with shared structure and behaviour. Classes are syntactic sugar over JavaScript's prototype-based inheritance.

**In plain English:** Think of a class like a cookie cutter. The class defines the shape; each cookie (instance) created from it has the same structure but can have different decorations (property values).

### Basic Class Syntax

```js
class Person {
  constructor(name, age) {
    this.name = name;    // Instance properties
    this.age = age;
  }
  
  greet() {
    return `Hi, I'm ${this.name}`;
  }
  
  static species() {
    return "Homo sapiens";   // Called on the class, not instances
  }
}

const alice = new Person("Alice", 25);
alice.greet();            // "Hi, I'm Alice"
Person.species();         // "Homo sapiens"
```

| Concept | What It Does |
|---------|-------------|
| `constructor()` | Special method that runs when you create a new instance with `new` |
| Instance methods | Methods available on each instance (`greet()`) |
| `static` methods | Methods on the class itself, not on instances (`Person.species()`) |
| `this` | Refers to the current instance inside the class |

### Inheritance with `extends`

Create a specialised class based on an existing one:

```js
class Student extends Person {
  constructor(name, age, major) {
    super(name, age);    // MUST call parent constructor first!
    this.major = major;
  }
  
  greet() {
    return `${super.greet()}, and I study ${this.major}`;
  }
}

const bob = new Student("Bob", 20, "Computer Science");
bob.greet();  // "Hi, I'm Bob, and I study Computer Science"
```

| Keyword | What It Does |
|---------|-------------|
| `extends` | Inherits from a parent class |
| `super()` | Calls the parent's constructor — **must** be called before `this` in derived class |
| `super.method()` | Calls the parent's version of an overridden method |

> [!WARNING]
> You **must** call `super()` in the constructor of a derived class before accessing `this`. Forgetting this causes a `ReferenceError`.

---

## Collections — `Set` and `Map`

### `Set` — Unique Values Only

A `Set` stores **unique values** — duplicates are automatically removed:

```js
const numbers = new Set([1, 2, 2, 3, 3, 3]);
// Set { 1, 2, 3 }

numbers.add(4);          // Set { 1, 2, 3, 4 }
numbers.has(2);          // true
numbers.delete(2);       // Set { 1, 3, 4 }
numbers.size;            // 3
```

**Common use case — remove duplicates from an array:**

```js
const arr = [1, 2, 2, 3, 3];
const unique = [...new Set(arr)];  // [1, 2, 3]
```

### `Map` — Any Key Type

A `Map` stores **key-value pairs** where keys can be **any type** (not just strings like objects):

```js
const userRoles = new Map();
userRoles.set("alice", "admin");
userRoles.set("bob", "editor");

userRoles.get("alice");   // "admin"
userRoles.has("bob");     // true
userRoles.size;           // 2
```

**Why use `Map` over a plain object?**
- Keys can be objects, functions, or any value (not just strings)
- Maintains insertion order
- Has a `size` property (objects don't)
- Better performance for frequent add/delete operations

### `WeakMap` and `WeakSet` (Advanced)

Same as `Map`/`Set` but with **weak references** — entries are automatically garbage-collected when the key object is no longer referenced elsewhere:

```js
const metadata = new WeakMap();
let element = document.querySelector(".card");
metadata.set(element, { clicks: 0 });

// When 'element' is removed from the DOM and no other references exist,
// the WeakMap entry is automatically cleaned up — no memory leak!
```

> [!NOTE]
> `WeakMap` and `WeakSet` are not iterable and have no `size` property. They're designed specifically to prevent memory leaks when associating data with objects that may be deleted later.

---

## JavaScript Tooling — npm

### What is npm?

**npm** (Node Package Manager) manages libraries, tools, and scripts for JavaScript projects. Every modern web project uses it.

### Setting Up a Project

```bash
npm init -y                     # Creates package.json with defaults
npm install lodash              # Installs a dependency
npm install --save-dev eslint   # Installs a dev-only dependency
```

### `package.json` — Your Project's ID Card

```json
{
  "name": "my-app",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint src/"
  },
  "dependencies": {
    "lodash": "^4.17.21"
  },
  "devDependencies": {
    "eslint": "^9.0.0",
    "vite": "^6.0.0"
  }
}
```

| Section | What It Contains |
|---------|-----------------|
| `scripts` | Commands you can run with `npm run <name>` |
| `dependencies` | Libraries needed to run the app |
| `devDependencies` | Tools needed only during development (linters, bundlers, test frameworks) |

### `node_modules` and `package-lock.json`

- `node_modules/` — contains all installed packages. **Never commit to Git** — add to `.gitignore`
- `package-lock.json` — locks exact versions for reproducible installs. **Always commit this**

---

## Bundlers — Vite

### Why Use a Bundler?

| Problem | How a Bundler Solves It |
|---------|------------------------|
| Many small files slow down HTTP | Bundles them into fewer, optimised files |
| Modern JS/TS not supported in old browsers | Transpiles to compatible JavaScript |
| Dead code wastes bandwidth | Tree-shakes unused code |
| Large files slow load time | Code-splits for lazy loading |

### Vite — The Modern Choice

Vite is fast, simple, and requires zero configuration for most projects:

```bash
npm create vite@latest my-app -- --template vanilla
cd my-app
npm install
npm run dev      # Starts dev server with instant Hot Module Replacement
```

**Why Vite?**
- **Lightning-fast** dev server using native ES modules
- **Hot Module Replacement (HMR)** — changes appear instantly without page reload
- **Zero config** for JS, TS, CSS, and more
- **Rollup** for optimised production builds

> [!TIP]
> Vite will be our standard tool for the rest of this course. The Angular CLI also uses a similar build system. Learning Vite now prepares you for professional development workflows.

---

## Linting with ESLint

### What is Linting?

A linter analyses your code **without running it** to find potential errors, enforce style rules, and prevent bugs.

### Setting Up ESLint

```bash
npm init @eslint/config
```

Follow the interactive prompts to configure for your environment (browser, modules, etc.).

### Example `.eslintrc.json`

```json
{
  "env": { "browser": true, "es2021": true },
  "extends": ["eslint:recommended"],
  "parserOptions": { "ecmaVersion": "latest", "sourceType": "module" },
  "rules": {
    "no-unused-vars": "warn",
    "no-console": "off",
    "eqeqeq": "error"
  }
}
```

### Running ESLint

```bash
npx eslint src/            # Check for issues
npx eslint src/ --fix      # Auto-fix what it can
```

> [!TIP]
> Install the **ESLint extension** in VS Code for real-time feedback as you type. Combined with **Prettier** for formatting, your code stays clean and consistent automatically.

---

## Browser Support — Transpilation & Polyfills

### The Problem

Not all browsers support the latest JavaScript features (especially corporate environments using older browsers).

### The Solutions

| Tool | What It Does |
|------|-------------|
| **Babel** | Compiles modern JS (ES6+) into older ES5 syntax |
| **Polyfills** (core-js) | Add missing browser APIs (`Promise`, `fetch`, etc.) |
| **Vite** | Targets modern browsers by default — add `@vitejs/plugin-legacy` for older support |

### Checking Browser Support

[Can I Use](https://caniuse.com/) shows which browsers support which features:

- ✅ Green = supported
- 🟡 Yellow = partial support
- 🔴 Red = not supported

> [!NOTE]
> For this course, we target **modern browsers** (latest 2 versions of Chrome, Firefox, Safari, Edge). This means we can use all ES6+ features without worrying about transpilation. In real-world projects, check your analytics to determine your actual browser requirements.

---

## 🧪 Practice Labs

### Lab 1 — Refactor to ES6 Classes (40 min)

1. Take your GitHub User Explorer from Lecture 13 (or a provided script)
2. Refactor into ES6 classes:
   - `GitHubService` class — handles API calls (`fetchUser`, `fetchRepos`, `fetchFollowers`)
   - `UI` class — manages DOM rendering (`renderProfile`, `renderRepos`, `showError`, `showLoading`)
   - `App` class — orchestrates the flow, sets up event listeners in `constructor`
3. Use `static` methods where appropriate (e.g., utility functions)
4. Keep `async`/`await` patterns — verify the app still works

### Lab 2 — Set Up a Project with npm, ESLint, and Vite (35 min)

1. Create a new Vite project: `npm create vite@latest my-lab -- --template vanilla`
2. Install ESLint: `npm install --save-dev eslint`
3. Configure ESLint (extend `eslint:recommended`)
4. Write `main.js` with deliberate lint errors (use `var`, unused variables)
5. Run `npx eslint src/` — see the errors
6. Fix the errors and run again — clean output
7. Add `"lint": "eslint src/"` to `package.json` scripts
8. Run `npm run build` — inspect the production output in `dist/`

### Lab 3 — Class-Based Component System (45 min)

Build a mini component library using class inheritance:

1. **`BaseComponent`** class:
   - Constructor takes `tagName` and `props`
   - `render()` method returns an HTML string
   - `mount(parent)` method creates the element and appends to the parent
2. **`CardComponent`** extends `BaseComponent`:
   - Takes `title`, `content`, `imageUrl`
   - `render()` returns a card layout
3. **`ButtonComponent`** extends `BaseComponent`:
   - Takes `label` and `onClick` callback
   - Attaches the event listener in `mount()`
4. Create an array of mixed components and mount them all — demonstrating polymorphism:
   ```js
   const components = [
     new CardComponent("Project 1", "My first project", "img.jpg"),
     new ButtonComponent("Click Me", () => alert("Clicked!")),
     new CardComponent("Project 2", "Another project", "img2.jpg"),
   ];
   
   components.forEach(c => c.mount(document.querySelector("#app")));
   ```

---

## 📝 Assignment — Movie Database App

Build a **Movie Database App** using the OMDB API with a modern project setup:

### Setup Requirements

- **Vite** as the bundler
- **ESLint** configured (extend `eslint:recommended`)
- `package.json` with scripts: `dev`, `build`, `lint`

### Architecture — ES6 Classes

- `MovieService` — handles OMDB API calls (search by title, get details by ID)
- `MovieUI` — renders search results, movie cards, detail modal
- `App` — orchestrates the flow, sets up event listeners

### Features

1. **Search:** Input + button to search movies by title
2. **Results Grid:** Display cards with poster, title, year, and "View Details" button
3. **Detail Modal:** Clicking a card shows a modal with plot, cast, rating, runtime
4. **Loading & Error States:** Spinner while loading, user-friendly error messages
5. **Modern JS:** Use optional chaining for API fields, nullish coalescing for defaults (missing poster → placeholder image)

### Technical Requirements

- `async`/`await` with `fetch`
- Template literals for rendering
- No lint errors — run `npm run lint` before submission
- Clean, well-structured code

**API:** Register for a free key at [OMDB API](https://www.omdbapi.com/apikey.aspx)

**Submission:** Entire project folder (without `node_modules`). Include a `README.md`.

### Optional Bonus Assignments

1. **Favourites with `Set`:** Add a "♥ Favourite" toggle on each movie card. Use a `Set` to track favourite movie IDs. Persist to `localStorage`. Add a "Show Favourites" filter button.
2. **Search History with `Map`:** Use a `Map` to cache search results (key = search query, value = results array). If the user searches the same term again, use cached results instead of hitting the API. Display "(cached)" to indicate.
3. **Class Diagram:** Before coding, draw a class diagram (on paper or with a tool like Mermaid) showing the relationships between `App`, `MovieService`, and `MovieUI`. Include methods, properties, and dependencies.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [MDN — Classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes) | Complete reference for class syntax, inheritance, and static methods. |
| [JavaScript.info — Classes](https://javascript.info/classes) | Beginner-friendly tutorial on classes with many interactive examples. |
| [MDN — Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set) / [Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map) | Official docs for `Set` and `Map` with usage examples. |
| [Vite Documentation](https://vitejs.dev/) | Official Vite docs — getting started, configuration, and plugins. |
| [ESLint Getting Started](https://eslint.org/docs/latest/use/getting-started) | Setup guide for ESLint with configuration examples. |
| [Can I Use](https://caniuse.com/) | Check browser support for any CSS or JavaScript feature. |

---

## 📌 Key Takeaways

- **Template literals** (`` ` ``) replace string concatenation — use `${}` for expressions
- **Optional chaining** (`?.`) prevents crashes from null/undefined properties
- **Nullish coalescing** (`??`) provides defaults only for `null`/`undefined` (unlike `||` which catches all falsy values)
- **Classes** provide clear structure for objects with shared behaviour — used heavily in Angular
- `Set` stores unique values; `Map` stores key-value pairs with any key type
- **npm** manages dependencies; **Vite** bundles and serves your code; **ESLint** catches bugs
- A modern project setup: `npm init` → install dependencies → configure ESLint → use ES modules → `npm run dev`
- 🎉 **Congratulations!** You've completed Module 2 — JavaScript Programming. You can now write modern, asynchronous, class-based applications with professional tooling.

---

*Next Lecture: [Lecture 15 — Modern CSS Frameworks: Bootstrap & Tailwind CSS](./15%20-%20Modern%20CSS%20Frameworks%20—%20Bootstrap%20%26%20Tailwind%20CSS.md) — Module 3 begins!*