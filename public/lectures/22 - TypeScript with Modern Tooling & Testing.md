# Lecture 22: TypeScript with Modern Tooling & Testing

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Choose the right TypeScript build tool: `tsc`, Vite, `ts-node`, or `tsx`
- Enable source maps for debugging TypeScript in browsers and VS Code
- Write unit tests for TypeScript with Jest and `ts-jest`
- Lint TypeScript code with ESLint and `@typescript-eslint`
- Set up pre-commit hooks with Husky and lint-staged
- Use type narrowing: `typeof`, `instanceof`, type predicates, discriminated unions
- Write advanced mapped types and conditional types

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Build pipeline: `tsc`, Vite with TypeScript, `ts-node`, `tsx`
- Source maps for browser debugging
- Testing: Jest + `ts-jest`, type testing with `expect-type`
- Linting: ESLint + `@typescript-eslint`
- Pre-commit hooks: Husky & lint-staged
- Type narrowing: `typeof`, `instanceof`, type predicates, discriminated unions
- Advanced types: mapped types and conditional types

### Part 2 — Practice / Lab (90–120 min)

- Set up a TypeScript project with Jest and write tests for generic functions
- Configure ESLint with TypeScript rules and a pre-commit hook

---

## TypeScript Build Pipeline

There are several ways to compile and run TypeScript:

### 1. `tsc` — The TypeScript Compiler

```bash
npx tsc              # Compile once
npx tsc --watch      # Recompile on every change
```

**Best for:** Libraries, Node.js back-ends, simple projects.

### 2. Vite with TypeScript

Vite uses **esbuild** for lightning-fast TypeScript transpilation during development:

```bash
npm create vite@latest my-app -- --template vanilla-ts
```

**Best for:** Web apps, SPAs (Angular, React, Vue).

### 3. `ts-node` — Execute TypeScript Directly

```bash
npm install -g ts-node
ts-node src/index.ts
```

**Best for:** Quick scripts, Node.js development, prototyping.

### 4. `tsx` — Modern Alternative

```bash
npx tsx src/index.ts
```

Fast, ESM-friendly, zero-config.

| Tool | Speed | Use Case |
|------|-------|----------|
| `tsc` | Moderate | Libraries, full type checking |
| Vite | Very fast | Web apps, HMR |
| `ts-node` | Moderate | Node.js scripts |
| `tsx` | Fast | Quick execution, ESM |

---

## Source Maps for Debugging

Source maps link compiled JavaScript back to your original TypeScript source, enabling debugging in the browser:

### Enable in `tsconfig.json`

```json
{
  "compilerOptions": {
    "sourceMap": true
  }
}
```

This generates `.js.map` files alongside your compiled `.js` output.

### What You Get

- **Browser DevTools** shows your original `.ts` files, not compiled JS
- **Breakpoints** work directly in TypeScript code
- **Variable names** are preserved, not minified

### VS Code Debugging

Create `.vscode/launch.json` for Chrome debugging — breakpoints in `.ts` files work correctly.

> [!TIP]
> Vite always generates source maps in development mode. Always enable `sourceMap: true` in `tsconfig.json` for any project you need to debug.

---

## Testing TypeScript with Jest

**Jest** is the most popular JavaScript testing framework. **`ts-jest`** adds TypeScript support.

### Setup

```bash
npm install --save-dev jest @types/jest ts-jest typescript
npx ts-jest config:init
```

### `jest.config.ts`

```ts
export default {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
};
```

### Writing Tests

```ts
// math.ts
export function add(a: number, b: number): number {
  return a + b;
}

// math.test.ts
import { add } from './math';

describe('add', () => {
  it('adds two positive numbers', () => {
    expect(add(2, 3)).toBe(5);
  });

  it('handles negative numbers', () => {
    expect(add(-1, -1)).toBe(-2);
  });

  it('handles zero', () => {
    expect(add(0, 5)).toBe(5);
  });
});
```

### Running Tests

```bash
npx jest                    # Run all tests
npx jest --watch            # Re-run on changes
npx jest --coverage         # Generate coverage report
```

### Common Jest Matchers

| Matcher | What It Checks |
|---------|---------------|
| `toBe(value)` | Strict equality (`===`) |
| `toEqual(object)` | Deep equality for objects/arrays |
| `toBeTruthy()` / `toBeFalsy()` | Truthiness check |
| `toThrow()` | Function throws an error |
| `toContain(item)` | Array/string contains |
| `toBeUndefined()` | Value is `undefined` |
| `toHaveLength(n)` | Array/string length |

---

## Testing Types with `expect-type`

Sometimes you need to verify the **types themselves**, not just runtime values:

```bash
npm install --save-dev expect-type
```

```ts
import { expectTypeOf } from 'expect-type';

function identity<T>(value: T): T { return value; }

// These are compile-time checks — if the type is wrong, the file won't compile
expectTypeOf(identity<string>).returns.toBeString();
expectTypeOf(identity<number>).returns.toBeNumber();
expectTypeOf(identity('hello')).toEqualTypeOf<string>();
```

> [!NOTE]
> Type testing is primarily useful for library authors and complex generic types. It ensures your generics behave correctly even as the codebase evolves.

---

## Linting TypeScript with ESLint

ESLint analyses code for potential errors and enforces consistent style. For TypeScript, you need the parser and plugin:

### Setup

```bash
npm install --save-dev eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin
```

### `.eslintrc.json`

```json
{
  "root": true,
  "parser": "@typescript-eslint/parser",
  "plugins": ["@typescript-eslint"],
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended"
  ],
  "rules": {
    "@typescript-eslint/no-explicit-any": "warn",
    "@typescript-eslint/no-unused-vars": "error",
    "no-console": "warn"
  }
}
```

### Key TypeScript ESLint Rules

| Rule | What It Catches |
|------|----------------|
| `no-explicit-any` | Discourages `any` usage |
| `no-unused-vars` | Unused imports/variables |
| `consistent-type-imports` | Enforces `import type` |
| `no-non-null-assertion` | Discourages `!` assertions |
| `explicit-function-return-type` | Requires return type annotations |

### Running

```bash
npx eslint src/              # Check for issues
npx eslint src/ --fix         # Auto-fix what it can
```

> [!TIP]
> Install the **ESLint extension** in VS Code for real-time feedback as you type. Combine with **Prettier** for consistent formatting.

---

## Pre-Commit Hooks — Husky & lint-staged

Automatically lint and test before every `git commit` — bad code never reaches the repository:

### Setup

```bash
npm install --save-dev husky lint-staged
npx husky init
```

### `package.json`

```json
{
  "lint-staged": {
    "*.ts": ["eslint --fix", "jest --findRelatedTests --passWithNoTests"]
  }
}
```

### `.husky/pre-commit`

```bash
npx lint-staged
```

### How It Works

1. You run `git commit`
2. Husky triggers the pre-commit hook
3. lint-staged runs ESLint (with auto-fix) and related Jest tests on **staged files only**
4. If any check fails → commit is **blocked**
5. Fix the issue → stage → commit again

> [!IMPORTANT]
> Set this up early in any project. It catches issues before they reach your teammates and prevents broken code from entering the repository. It's standard practice on professional teams.

---

## Type Narrowing

TypeScript needs help to determine a more specific type inside conditional branches:

### 1. `typeof` Guard

```ts
function format(value: string | number): string {
  if (typeof value === "string") {
    return value.toUpperCase();    // Narrowed to string
  }
  return value.toFixed(2);          // Narrowed to number
}
```

### 2. `instanceof` Guard

```ts
class ApiError { constructor(public message: string, public code: number) {} }
class NetworkError { constructor(public message: string) {} }

function handleError(err: ApiError | NetworkError) {
  if (err instanceof ApiError) {
    console.log(`API Error ${err.code}: ${err.message}`);   // Narrowed to ApiError
  } else {
    console.log(`Network Error: ${err.message}`);            // Narrowed to NetworkError
  }
}
```

### 3. Type Predicates (`is`)

Custom narrowing functions that tell TypeScript the result of a check:

```ts
interface Fish { swim(): void; }
interface Bird { fly(): void; }

function isFish(animal: Fish | Bird): animal is Fish {
  return (animal as Fish).swim !== undefined;
}

const pet: Fish | Bird = getPet();
if (isFish(pet)) {
  pet.swim();   // TypeScript knows it's a Fish
}
```

### 4. Discriminated Unions — The Most Important Pattern

A union where each member has a **literal type discriminant** property:

```ts
interface Success { kind: "success"; data: string; }
interface Failure { kind: "error"; message: string; }
interface Loading { kind: "loading"; }

type RequestState = Success | Failure | Loading;

function render(state: RequestState): string {
  switch (state.kind) {
    case "success": return state.data;        // Narrowed to Success
    case "error":   return state.message;     // Narrowed to Failure
    case "loading": return "Loading...";      // Narrowed to Loading
  }
}
```

> [!IMPORTANT]
> **Discriminated unions** are the single most important TypeScript pattern for modelling complex data flows. They're used for API responses, state machines, form states, and more. The `kind` (or `type`) property is the discriminant — TypeScript narrows automatically inside each `case`.

---

## Mapped Types — Transform Object Shapes

Mapped types create new types by transforming properties of an existing type:

```ts
// How Readonly<T> works under the hood:
type MyReadonly<T> = {
  readonly [K in keyof T]: T[K];
};

// How Partial<T> works:
type MyPartial<T> = {
  [K in keyof T]?: T[K];
};
```

### Custom Mapped Type — `Nullable<T>`

```ts
type Nullable<T> = {
  [K in keyof T]: T[K] | null;
};

interface User { name: string; email: string; }
type NullableUser = Nullable<User>;
// { name: string | null; email: string | null; }
```

### Key Remapping (TypeScript 4.1+)

```ts
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

type UserGetters = Getters<User>;
// { getName: () => string; getEmail: () => string; }
```

---

## Conditional Types — Type-Level If/Else

```ts
// Syntax: T extends U ? X : Y
type IsString<T> = T extends string ? true : false;

type A = IsString<"hello">;   // true
type B = IsString<42>;         // false
```

### `infer` — Extract Types Inside Conditionals

```ts
// Extract the return type of a function
type MyReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

// Extract the element type of an array
type ArrayElement<T> = T extends (infer U)[] ? U : never;
type Elem = ArrayElement<string[]>;   // string
```

### Practical Example — Unwrap Promises

```ts
type UnwrapPromise<T> = T extends Promise<infer U> ? U : T;

type A = UnwrapPromise<Promise<string>>;   // string
type B = UnwrapPromise<number>;             // number
```

> [!NOTE]
> Mapped types and conditional types are **advanced** features primarily used by library authors and framework developers. Understanding them helps you read Angular's type definitions and write more precise types.

---

## 🧪 Practice Labs

### Lab 1 — TypeScript Project with Jest Tests (40 min)

1. Create a new TypeScript project: `npm init -y`, install `jest`, `ts-jest`, `@types/jest`
2. Write a module with generic functions:
   - `identity<T>(value: T): T`
   - `firstElement<T>(arr: T[]): T | undefined`
   - `mapValues<K extends string, V, U>(obj: Record<K, V>, fn: (v: V) => U): Record<K, U>`
3. Write **unit tests** for each function (at least 3 tests per function)
4. Run `npx jest` — all tests must pass
5. Run `npx jest --coverage` — check the coverage report

### Lab 2 — ESLint with TypeScript Rules & Pre-Commit Hook (45 min)

1. Install ESLint + `@typescript-eslint/parser` + `@typescript-eslint/eslint-plugin`
2. Configure `.eslintrc.json` with:
   - `@typescript-eslint/no-explicit-any`: `"error"`
   - `@typescript-eslint/explicit-function-return-type`: `"warn"`
3. Add deliberate violations — run `npx eslint src/` — see errors — fix them
4. Install **Husky** and **lint-staged**
5. Configure pre-commit hook to run ESLint on staged `.ts` files
6. Test: stage a file with a lint error, try to commit — verify it's blocked

### Lab 3 — Discriminated Union Exercise (35 min)

1. Define a discriminated union for `Shape`:
   ```ts
   type Shape = 
     | { kind: "circle"; radius: number }
     | { kind: "rectangle"; width: number; height: number }
     | { kind: "triangle"; base: number; height: number };
   ```
2. Write `getArea(shape: Shape): number` using a `switch` on `shape.kind`
3. Write `describe(shape: Shape): string`
4. Write a type predicate `isCircle(shape: Shape): shape is { kind: "circle"; radius: number }`
5. Write Jest tests for all functions
6. **Bonus:** Add an exhaustiveness check using `never`

---

## 📝 Assignment — URL Parser Library

Build a **URL Parser Library** in TypeScript with discriminated unions and full Jest coverage:

### Discriminated Union

```ts
type ParsedURL =
  | { protocol: "http" | "https"; host: string; port?: number; path: string }
  | { protocol: "ftp"; host: string; port?: number; path: string }
  | { protocol: "mailto"; address: string; subject?: string }
  | { protocol: "unknown"; raw: string };
```

### Functions

1. `parseURL(url: string): ParsedURL` — parse the protocol and extract relevant parts
2. `isHttp(url: ParsedURL): url is { protocol: "http" | "https"; ... }` — type predicate
3. `getHost(url: ParsedURL): string` — returns host for HTTP/FTP; throws for mailto/unknown
4. `toString(url: ParsedURL): string` — reconstructs the URL string

### Testing Requirements

- **Minimum 15 test cases** covering: HTTP, HTTPS, FTP, MAILTO, edge cases, unknown protocols
- Type tests with `expect-type` to verify discriminated union narrows correctly
- Test the `isHttp` type predicate

### Project Setup

- `ts-jest` for testing, ESLint with TypeScript rules
- `tsconfig.json` with `strict: true`
- Pre-commit hook running tests and lint
- Must compile and pass all tests with zero errors

**Submission:** Project folder with `src/`, `tests/`, `tsconfig.json`, `.eslintrc.json`, `jest.config.ts`.

### Optional Bonus Assignments

1. **Query String Parser:** Extend `ParsedURL` for HTTP/HTTPS to include `queryParams: Record<string, string>`. Parse query strings like `?name=Alice&age=25` into the record.
2. **Custom Mapped Type:** Create `URLBuilder<T extends ParsedURL>` that generates setter methods for each property: `setHost(host: string)`, `setPath(path: string)`, etc.
3. **CI Integration:** Add a `package.json` script `"ci": "eslint src/ && jest --coverage"`. Write a brief guide (100 words) on how to add this to a GitHub Actions workflow.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Jest with TypeScript](https://jestjs.io/docs/getting-started#using-typescript) | Official Jest docs for TypeScript setup with `ts-jest`. |
| [@typescript-eslint](https://typescript-eslint.io/) | Official ESLint plugin for TypeScript — rules reference and configuration. |
| [Husky](https://typicode.github.io/husky/) | Git hooks made easy — setup guide and configuration. |
| [lint-staged](https://github.com/okonet/lint-staged) | Run linters only on staged files for fast pre-commit checks. |
| [TypeScript — Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) | Official guide to type narrowing patterns. |
| [TypeScript — Mapped Types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html) | How to create new types by transforming existing ones. |
| [TypeScript — Conditional Types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html) | Type-level conditionals, `infer`, and distributive types. |

---

## 📌 Key Takeaways

- Use **Vite** for web apps, **`tsc`** for libraries, **`ts-node`/`tsx`** for scripts
- Always enable **source maps** for debugging TypeScript in browsers
- **Jest + `ts-jest`** provides smooth TypeScript testing; `expect-type` tests your types at compile time
- **ESLint + `@typescript-eslint`** catches bugs and enforces style rules
- **Pre-commit hooks** (Husky + lint-staged) prevent bad code from being committed
- **Type narrowing** (`typeof`, `instanceof`, type predicates, discriminated unions) makes union types safe
- **Discriminated unions** are the most important pattern for modelling complex states
- **Mapped types** transform object shapes; **conditional types** act as type-level if/else
- 🎉 **Congratulations!** You've completed Module 4 — TypeScript. You're now ready for Angular!

---

*Next Lecture: [Lecture 23 — Angular Architecture & First Application](./23%20-%20Angular%20Architecture%20%26%20First%20Application.md) — Module 5 begins!*
