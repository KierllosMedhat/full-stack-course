# Lecture 19: TypeScript Fundamentals — Types, Interfaces & Compilation

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Explain why TypeScript exists and the benefits of static typing
- Install TypeScript and configure `tsconfig.json`
- Use basic types: `string`, `number`, `boolean`, `null`, `undefined`, `any`, `unknown`, `never`
- Type arrays, tuples, and enums
- Understand type inference vs explicit type annotations
- Define object shapes with interfaces and type aliases
- Compile TypeScript to JavaScript

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Why TypeScript? Compile-time errors, IDE support, large-scale apps
- Installation: global vs local, `tsconfig.json`
- Basic types: primitives and special types
- Arrays, tuples, and enums
- Type inference & type annotations
- Interfaces: object shapes, optional & readonly properties, index signatures
- Type aliases vs interfaces

### Part 2 — Practice / Lab (90–120 min)

- Convert a JavaScript project to TypeScript with strict mode
- Build typed interfaces for API response shapes
- Configure `tsconfig.json` with strict options

---

## Why TypeScript?

**TypeScript** is a typed superset of JavaScript that compiles to plain JavaScript. It adds optional static typing to catch errors **before** your code runs.

**In plain English:** JavaScript lets you run code and discover bugs at runtime ("why is `undefined` not a function?!"). TypeScript catches those bugs in your editor, before you even open the browser. It's like a spell-checker for your code.

### What TypeScript Gives You

| Benefit | Example |
|---------|---------|
| **Compile-time errors** | Typos, wrong types, missing properties caught immediately |
| **Rich IDE support** | Autocompletion, inline docs, rename across entire project |
| **Self-documenting code** | Types describe exactly what functions expect and return |
| **Safer refactoring** | Change a property → every usage becomes a compile error until fixed |
| **Gradual adoption** | Add types to existing JS file by file |

### A Quick Example

```ts
function add(a: number, b: number): number {
  return a + b;
}

add(1, 2);     // ✅ Works fine
add(1, "2");   // ❌ Compile error: Argument of type 'string' is not assignable to 'number'
```

> [!IMPORTANT]
> TypeScript is **not** a new language — it's JavaScript with a type-checking layer on top. All valid JavaScript is valid TypeScript. The compiler removes all type annotations and produces clean JavaScript that runs everywhere.

---

## Installation & `tsconfig.json`

### Installing TypeScript

```bash
# Locally per project (recommended)
npm install --save-dev typescript

# Or globally
npm install -g typescript
```

### Creating the Config File

```bash
npx tsc --init
```

This generates a `tsconfig.json` with all available options:

```json
{
  "compilerOptions": {
    "target": "ES2020",              // JavaScript output version
    "module": "ESNext",              // Module system (ES modules)
    "strict": true,                  // Enable ALL strict type-checking
    "outDir": "./dist",              // Output folder for compiled JS
    "rootDir": "./src",              // Root folder for TypeScript source
    "esModuleInterop": true,         // Better CommonJS/ES module interop
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/"]
}
```

### Compiling

```bash
npx tsc                # Compile once
npx tsc --watch        # Recompile on every file change
```

### What Does `strict: true` Enable?

| Option | What It Does |
|--------|-------------|
| `noImplicitAny` | Error when a type can't be inferred (forces you to annotate) |
| `strictNullChecks` | `null` and `undefined` are not assignable to other types |
| `strictFunctionTypes` | Stricter checking of function parameter types |
| `strictPropertyInitialization` | Class properties must be initialised in the constructor |

> [!TIP]
> Always start new projects with `strict: true` — it catches the most bugs. You can disable individual options if needed, but strict mode is the recommended default.

---

## Basic Types

### Primitive Types

```ts
let name: string = "Alice";
let age: number = 25;
let isStudent: boolean = true;
let nothing: null = null;
let notDefined: undefined = undefined;
```

### Special Types

| Type | Use Case | Example |
|------|----------|---------|
| `any` | Opt out of type checking (avoid!) | `let data: any = "hello"; data = 42;` |
| `unknown` | Type-safe version of `any` — must narrow before use | See below |
| `void` | Functions that don't return a value | `function log(msg: string): void` |
| `never` | Functions that never return (throw errors, infinite loops) | `function fail(): never { throw new Error(); }` |

### `unknown` vs `any`

```ts
// any — dangerous: no type checking at all
let data: any = "hello";
data.toUpperCase();     // No error, but could crash at runtime if data were a number

// unknown — safe: must prove the type before using
let input: unknown = "hello";
// input.toUpperCase();   // ❌ Error: Object is of type 'unknown'

if (typeof input === "string") {
  input.toUpperCase();   // ✅ Now TypeScript knows it's a string
}
```

> [!WARNING]
> Avoid `any` — it defeats the purpose of TypeScript. Use `unknown` when you genuinely don't know the type, and narrow it with type checks (`typeof`, `instanceof`, or custom type guards).

---

## Arrays, Tuples & Enums

### Arrays

```ts
let numbers: number[] = [1, 2, 3];
let names: string[] = ["Alice", "Bob"];

// Alternative syntax
let scores: Array<number> = [85, 92, 78];
```

### Tuples — Fixed-Length, Typed Arrays

```ts
let person: [string, number] = ["Alice", 25];
// person[0] is string, person[1] is number

let httpResponse: [number, string] = [200, "OK"];

let optional: [string, number?] = ["Bob"];  // Second element optional
```

### Enums — Named Constants

**Numeric enum (auto-increments from 0):**

```ts
enum Direction {
  Up,      // 0
  Down,    // 1
  Left,    // 2
  Right    // 3
}

let move: Direction = Direction.Up;
```

**String enum (explicit values):**

```ts
enum Status {
  Active = "ACTIVE",
  Inactive = "INACTIVE",
  Pending = "PENDING"
}

let userStatus: Status = Status.Active;
```

> [!NOTE]
> Many modern TypeScript developers prefer **union types** over enums for simplicity: `type Status = "ACTIVE" | "INACTIVE" | "PENDING"`. Enums generate runtime code; union types are types only and disappear after compilation.

---

## Type Inference & Type Annotations

### Type Inference — TypeScript Figures It Out

```ts
let message = "Hello";     // Inferred as string
message = 42;              // ❌ Error: Type 'number' is not assignable to type 'string'

const PI = 3.14159;        // Inferred as literal type 3.14159
```

### When to Annotate Explicitly

```ts
// ✅ Always annotate function parameters (no inference for params)
function greet(name: string): string {
  return `Hello, ${name}`;
}

// ✅ Annotate when the type isn't obvious from the value
let id: number | null = null;

// ✅ Annotate when you want a broader type than inference gives
let scores: number[] = [];  // Without annotation, inferred as never[]
```

### When to Let Inference Work

```ts
// ✅ Local variables with immediate assignment — inference is fine
const user = { name: "Alice", age: 25 };  // Inferred correctly

// ✅ Simple return types — inference works, but annotating is good practice
const double = (n: number) => n * 2;       // Return type inferred as number
```

> [!TIP]
> **Rule of thumb:** Let TypeScript infer local variables, but **always annotate** function parameters and return types. This makes your function contracts explicit and catches bugs at the boundary.

---

## Interfaces — Object Shapes

**What is an interface?** A blueprint that defines what properties an object must have and what types they are.

```ts
interface User {
  id: number;
  name: string;
  email: string;
  age?: number;              // Optional — may or may not be present
  readonly createdAt: string; // Cannot be changed after creation
}
```

### Using an Interface

```ts
const alice: User = {
  id: 1,
  name: "Alice",
  email: "alice@example.com",
  createdAt: "2024-01-15"
  // age is optional — can be omitted
};

// alice.createdAt = "2025-01-01";  // ❌ Error: Cannot assign to 'createdAt' (readonly)
```

### Index Signatures — Dynamic Keys

```ts
interface Dictionary {
  [key: string]: string;   // Any string key, string value
}

const translations: Dictionary = {
  hello: "مرحبا",
  goodbye: "وداعا"
};
```

### Extending Interfaces

```ts
interface Admin extends User {
  permissions: string[];
}

const admin: Admin = {
  id: 2,
  name: "Bob",
  email: "bob@example.com",
  createdAt: "2024-01-10",
  permissions: ["read", "write", "delete"]
};
```

---

## Type Aliases vs Interfaces

| Feature | Interface | Type Alias |
|---------|----------|------------|
| Extending | `extends` keyword | Intersection (`&`) |
| Declaration merging | ✅ Can be merged automatically | ❌ Cannot be re-declared |
| Union types | ❌ Objects/classes only | ✅ Can alias any type |
| Tuples | ❌ Cannot define | ✅ Can define |

### When to Use Which

```ts
// Interface — for object shapes (recommended for data models)
interface User {
  id: number;
  name: string;
}

// Type alias — for unions, intersections, primitives
type ID = string | number;
type Coordinates = [number, number];
type Result = User & { role: string };
```

> [!TIP]
> Use **interfaces** for object shapes (they're more conventional and produce better error messages). Use **type aliases** for unions, intersections, and primitive aliases.

---

## Putting It Together — Typed API Response

```ts
interface User {
  id: number;
  name: string;
  email: string;
  address: {
    street: string;
    city: string;
    zipcode: string;
  };
}

interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
}

async function fetchUser(id: number): Promise<ApiResponse<User>> {
  const response = await fetch(`/api/users/${id}`);
  const json: ApiResponse<User> = await response.json();
  return json;
}

// Usage — TypeScript knows exactly what properties exist
fetchUser(1).then(res => {
  console.log(res.data.name.toUpperCase());   // ✅ Autocomplete works!
  console.log(res.data.address.city);          // ✅ Nested types too!
});
```

---

## 🧪 Practice Labs

### Lab 1 — Convert a JavaScript Project to TypeScript (50 min)

1. Take your Movie Database App from Lecture 14 (or a provided JS project)
2. Rename `.js` files to `.ts`
3. Add `tsconfig.json` with `strict: true`
4. Run `npx tsc` — you'll get errors. Fix them by:
   - Annotating function parameters and return types
   - Defining interfaces for objects (Movie, SearchResult, etc.)
   - Typing arrays (`Movie[]`)
   - Handling null/undefined with type guards or optional chaining
5. Compile and run the JS output to verify everything still works

### Lab 2 — Typed Interfaces for API Responses (35 min)

1. Fetch `/users` and `/posts` from [JSONPlaceholder](https://jsonplaceholder.typicode.com)
2. Define TypeScript interfaces for `User` and `Post` (include all API fields)
3. Write typed functions:
   - `fetchUsers(): Promise<User[]>`
   - `fetchUserPosts(userId: number): Promise<Post[]>`
4. Call both functions and log results — demonstrate autocomplete and type safety

### Lab 3 — Explore `tsconfig.json` Strict Options (25 min)

1. Start with the generated `tsconfig.json`
2. Enable one strict option at a time and observe the effect:
   - `noImplicitAny` — untyped parameters become errors
   - `strictNullChecks` — `null` must be handled explicitly
   - `noUnusedLocals` — unused variables are flagged
3. Document what each flag catches

---

## 📝 Assignment — Student Management System

Build a typed **Student Management System** in TypeScript:

### Interfaces

```ts
interface Student { id: number; name: string; email: string; enrolled: boolean; }
interface Course { id: number; title: string; credits: number; instructor: string; }
interface Enrollment { studentId: number; courseId: number; grade?: string; }
```

### Required Functions (All Typed)

1. `addStudent(student: Student): void`
2. `addCourse(course: Course): void`
3. `enrollStudent(studentId: number, courseId: number): void`
4. `getStudentCourses(studentId: number): Course[]`
5. `getCourseStudents(courseId: number): Student[]`
6. `setGrade(studentId: number, courseId: number, grade: string): void`
7. `getStudentsByEnrollmentStatus(enrolled: boolean): Student[]`

### Requirements

- Typed arrays for all data stores
- Prevent duplicate enrollments
- Validate that student/course exists before enrolling
- Throw meaningful errors for invalid operations
- Must compile with `strict: true` and **zero errors**

**Submission:** Folder with `src/`, `tsconfig.json`, and compiled JS in `dist/`.

### Optional Bonus Assignments

1. **Enum Grades:** Use an enum for grade scale (`A`, `B`, `C`, `D`, `F`) and a `calculateGPA` function that maps grades to numeric values and calculates the average.
2. **Search & Filter:** Add `searchStudents(query: string): Student[]` that searches by name or email (case-insensitive), and `filterCoursesByCredits(min: number, max: number): Course[]`.
3. **Export to JSON:** Add `exportData(): string` that serializes all students, courses, and enrollments to a formatted JSON string, and `importData(json: string): void` that validates and loads data.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) | The official, comprehensive guide to TypeScript — start here. |
| [TypeScript Playground](https://www.typescriptlang.org/play) | Online editor to test TypeScript code instantly — great for experiments. |
| [TSConfig Reference](https://www.typescriptlang.org/tsconfig) | Every compiler option explained with examples. |
| [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/) | Free, in-depth open-source book covering advanced topics. |

---

## 📌 Key Takeaways

- TypeScript is JavaScript + static types — it catches bugs **at compile time**, not runtime
- All valid JavaScript is valid TypeScript — adoption is gradual
- Basic types: `string`, `number`, `boolean` + special: `any` (avoid!), `unknown` (safe), `void`, `never`
- **Interfaces** define object shapes — use them for all data models and API responses
- **Type inference** handles local variables; **annotate** function parameters and return types
- `strict: true` is the recommended starting point — it enables maximum type safety
- `tsc` compiles TypeScript to plain JavaScript that runs anywhere

---

*Next Lecture: [Lecture 20 — TypeScript Advanced: Functions, Classes & Generics](./20%20-%20TypeScript%20Advanced%20—%20Functions,%20Classes%20%26%20Generics.md)*