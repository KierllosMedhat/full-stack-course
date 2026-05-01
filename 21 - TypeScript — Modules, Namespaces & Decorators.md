# Lecture 21: TypeScript — Modules, Namespaces & Decorators

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Organise code with ES modules: `import`, `export`, type-only imports, and barrel files
- Understand namespaces (legacy) and when they appear in older codebases
- Write declaration files (`.d.ts`) for untyped JavaScript libraries
- Install community type definitions from DefinitelyTyped (`@types`)
- Write and apply custom decorators: class, method, property, and parameter
- Use `reflect-metadata` for storing and reading custom metadata
- Configure `tsconfig.json` path mapping for clean imports

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- ES Modules in TypeScript: `import`/`export`, type-only imports, barrel files
- Namespaces: internal modules, legacy usage
- Declaration files (`.d.ts`) and DefinitelyTyped (`@types`)
- Decorators: class, method, property, parameter decorators
- Metadata reflection with `reflect-metadata`
- `tsconfig.json` path mapping (`paths` and `baseUrl`)

### Part 2 — Practice / Lab (90–120 min)

- Organise a project with barrel exports and path mapping
- Write declaration files for untyped JavaScript
- Create custom decorators for logging and validation

---

## ES Modules in TypeScript

TypeScript uses the standard ES module syntax you already know, plus **type-only imports** for better tree-shaking:

### Exporting

```ts
// user.ts
export interface User {
  id: number;
  name: string;
  email: string;
}

export function getUserName(user: User): string {
  return user.name;
}
```

### Importing

```ts
// Regular import — brings the value AND type
import { User, getUserName } from './user';

// Type-only import — completely removed at compile time
import type { User } from './user';
```

### Type-Only Imports & Exports

Type-only imports guarantee the import is removed from compiled JavaScript, reducing bundle size:

```ts
// Only import the type — never included in the JS output
import type { User } from './user';

// Type-only re-export
export type { User };
```

### Default Exports (Use Sparingly)

```ts
// logger.ts
export default function log(msg: string): void {
  console.log(msg);
}

// Usage
import log from './logger';
```

> [!TIP]
> Prefer **named exports** over default exports. Named exports give better autocompletion, enable easier refactoring (rename symbol across the project), and prevent naming inconsistencies.

---

## Barrel Files — Clean Import Paths

A **barrel file** is an `index.ts` that re-exports everything from a folder, creating a single clean import path:

### Folder Structure

```
models/
  user.ts
  product.ts
  order.ts
  index.ts        ← barrel file
```

### `models/index.ts` (Barrel File)

```ts
export * from './user';
export * from './product';
export * from './order';

// Or selective re-exports:
export { User, getUserName } from './user';
export type { Product } from './product';
```

### Usage — One Clean Import

```ts
// ❌ Without barrel — many import paths
import { User } from './models/user';
import { Product } from './models/product';

// ✅ With barrel — one path
import { User, Product } from './models';
```

**Benefits:** Cleaner imports, hides internal folder structure, makes refactoring easier (just update the barrel). Angular projects use barrel files extensively.

---

## Namespaces (Legacy)

Namespaces are TypeScript's **older** mechanism for organising code. They're mostly replaced by ES modules, but you'll encounter them in legacy codebases:

```ts
namespace Utils {
  export function log(msg: string): void {
    console.log(`[LOG] ${msg}`);
  }
  export const VERSION = "1.0.0";
}

// Usage
Utils.log("hello");
```

### Why They're Legacy

- ES modules provide true file-isolated scoping
- Namespaces require special concatenation or `<script>` loading in order
- No tree-shaking support

> [!NOTE]
> For all **new** projects, use ES modules. Namespaces are still useful for grouping related types within a single `.d.ts` declaration file.

---

## Declaration Files (`.d.ts`)

Declaration files provide **type information** for JavaScript code that has no TypeScript source. They describe the shape of an API without implementing it.

### Writing a Custom Declaration File

```ts
// math-lib.d.ts — describes an untyped JavaScript library
declare module 'math-lib' {
  export function add(a: number, b: number): number;
  export function subtract(a: number, b: number): number;
}
```

### Extending Global Types

```ts
// globals.d.ts — add custom properties to the Window object
interface Window {
  myCustomProp: string;
}
```

### DefinitelyTyped — Community Type Definitions

Most popular JavaScript libraries have community-maintained type definitions:

```bash
npm install --save-dev @types/lodash
```

```ts
import _ from 'lodash';   // Fully typed — autocomplete works!
```

TypeScript automatically looks in `node_modules/@types` for type definitions.

> [!TIP]
> Before writing your own `.d.ts` file, check if `@types/library-name` already exists: `npm search @types/library-name`. Most popular libraries are covered.

---

## Decorators — Introduction

**What is a decorator?** A special function that can modify or annotate classes, methods, properties, and parameters. Decorators are the magic behind Angular's `@Component`, `@Injectable`, `@Input`, and `@Output`.

### Enabling Decorators

```json
// tsconfig.json
{
  "compilerOptions": {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  }
}
```

### Syntax

```ts
@ClassDecorator
class MyClass {
  @PropertyDecorator
  name: string;

  @MethodDecorator
  greet(@ParamDecorator name: string) { /* ... */ }
}
```

> [!IMPORTANT]
> Decorators are currently an experimental TypeScript feature (TC39 Stage 3), but they are **fundamental** to Angular. Every Angular component, service, and module uses them. Understanding how they work removes the "magic" and makes Angular code transparent.

---

## Decorator Types in Detail

### Class Decorator

Receives the constructor function:

```ts
function Sealed(constructor: Function) {
  Object.seal(constructor);
  Object.seal(constructor.prototype);
}

@Sealed
class Greeter {
  constructor(public message: string) {}
}
```

### Method Decorator — The Most Common

Wraps a method to add before/after logic (logging, timing, caching):

```ts
function Log(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
  const originalMethod = descriptor.value;

  descriptor.value = function (...args: any[]) {
    console.log(`Calling ${propertyKey} with`, args);
    const result = originalMethod.apply(this, args);
    console.log(`${propertyKey} returned`, result);
    return result;
  };
}

class Calculator {
  @Log
  add(a: number, b: number): number {
    return a + b;
  }
}

const calc = new Calculator();
calc.add(2, 3);
// Console: "Calling add with [2, 3]"
// Console: "add returned 5"
```

### Property Decorator

```ts
function Required(target: any, propertyKey: string) {
  // Usually pairs with metadata to mark the property
  Reflect.defineMetadata('required', true, target, propertyKey);
}

class User {
  @Required
  name!: string;
}
```

### Decorator Factories — Decorators with Arguments

When a decorator needs parameters, create a factory function that returns the decorator:

```ts
function MinLength(length: number) {
  return function (target: any, propertyKey: string) {
    Reflect.defineMetadata('minLength', length, target, propertyKey);
  };
}

class User {
  @MinLength(3)
  username!: string;
}
```

---

## Metadata Reflection — `reflect-metadata`

Decorators alone can't store type information at runtime. The `reflect-metadata` library adds a metadata reflection API:

### Setup

```bash
npm install reflect-metadata
```

```ts
// Import once at the entry point of your app
import 'reflect-metadata';
```

### Reading Type Metadata

With `emitDecoratorMetadata: true`, TypeScript automatically emits type information:

```ts
function LogType(target: any, key: string) {
  const type = Reflect.getMetadata('design:type', target, key);
  console.log(`${key} type: ${type.name}`);
}

class Demo {
  @LogType
  name!: string;   // Logs: "name type: String"
}
```

### Custom Metadata

```ts
const FORMAT_KEY = 'format';

function Format(formatString: string) {
  return Reflect.metadata(FORMAT_KEY, formatString);
}

class User {
  @Format('Hello, %s')
  greeting!: string;
}

// Read later
const fmt = Reflect.getMetadata(FORMAT_KEY, User.prototype, 'greeting');
// "Hello, %s"
```

> [!NOTE]
> Angular's dependency injection relies on `reflect-metadata` to know which services to inject where. The `@Injectable` and `@Inject` decorators use it to track constructor parameter types. Understanding this removes the "magic" from DI.

---

## Path Mapping — Clean Imports

Replace deep relative imports (`../../../services/user.service`) with clean aliases:

### `tsconfig.json` Configuration

```json
{
  "compilerOptions": {
    "baseUrl": "./src",
    "paths": {
      "@models/*":     ["models/*"],
      "@services/*":   ["services/*"],
      "@decorators/*": ["decorators/*"]
    }
  }
}
```

### Usage

```ts
// ❌ Without path mapping
import { User } from '../../../models/user';

// ✅ With path mapping
import { User } from '@models/user';
```

> [!WARNING]
> Path mappings are a **TypeScript-only** feature — the compiled JavaScript still contains the aliases. Your **bundler** (Vite, Webpack, Angular CLI) must also know about the aliases to resolve them at runtime. Angular CLI handles this automatically.

---

## 🧪 Practice Labs

### Lab 1 — Project Organisation with Barrels & Path Mapping (35 min)

1. Create a TypeScript project with folders: `models/`, `services/`, `decorators/`
2. Add an `index.ts` barrel file to each folder
3. Configure `tsconfig.json` paths: `@models`, `@services`, `@decorators`
4. Create a `User` model and `UserService` class — import from barrels
5. Compile and verify everything works

### Lab 2 — Write Declaration Files for Untyped JavaScript (30 min)

1. Create a simple `math.js` library (no types): `add(a, b)`, `subtract(a, b)`
2. Write a `math.d.ts` declaration file with proper type signatures
3. Import in TypeScript — verify autocomplete and type checking work
4. **Bonus:** Write an ambient declaration for a global function

### Lab 3 — Custom Decorators for Logging & Validation (55 min)

1. **`@Logger`** class decorator — logs every instantiation with constructor arguments
2. **`@Timing`** method decorator — measures and logs execution time
3. **`@Required`** property decorator — stores metadata via `reflect-metadata`
4. Build a `validate(obj)` function that reads `@Required` metadata and checks properties
5. Create a `Product` class with decorated properties — test validation
6. **Bonus:** Add `@MinLength(n)` and `@Email` decorators

---

## 📝 Assignment — Validation Framework Using Decorators

Build a reusable **Validation Framework** in TypeScript:

### Decorators to Implement

- `@Required` — property must not be `null` or `undefined`
- `@MinLength(n)` — string must be at least `n` characters
- `@Email` — string must match a basic email pattern
- `@Range(min, max)` — number must be between `min` and `max`

### Validation Engine

```ts
interface ValidationResult {
  isValid: boolean;
  errors: { property: string; message: string }[];
}

function validate<T extends object>(instance: T): ValidationResult
```

### Example Usage

```ts
class User {
  @Required @Email     email!: string;
  @Required @MinLength(8) password!: string;
}

class Product {
  @Required @MinLength(3) name!: string;
  @Required @Range(0, 999999) price!: number;
}
```

### Requirements

- Use `reflect-metadata` for storing validation rules
- Organise with barrel files and path mappings
- Compile with `strict: true`, `experimentalDecorators`, `emitDecoratorMetadata`
- Include a `main.ts` demonstrating validation with valid and invalid instances

**Submission:** Project folder with `src/`, `tsconfig.json`, and README.

### Optional Bonus Assignments

1. **Custom Error Messages:** Allow decorators to accept custom messages: `@MinLength(8, "Password too short")`. Fall back to default messages when not provided.
2. **Nested Validation:** Add a `@ValidateNested()` decorator that recursively validates nested objects (e.g., `User` has an `Address` with its own validation decorators).
3. **Async Validation:** Add `@Unique` that simulates a database check (returns a `Promise`). Create a `validateAsync<T>(instance: T): Promise<ValidationResult>` function.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [TypeScript Handbook — Modules](https://www.typescriptlang.org/docs/handbook/modules.html) | Official guide to import/export, module resolution, and type-only imports. |
| [TypeScript Handbook — Decorators](https://www.typescriptlang.org/docs/handbook/decorators.html) | Comprehensive decorator guide — class, method, property, and parameter decorators. |
| [Declaration Files Guide](https://www.typescriptlang.org/docs/handbook/declaration-files/introduction.html) | How to write `.d.ts` files for untyped JavaScript. |
| [DefinitelyTyped](https://definitelytyped.org/) | Search for community `@types` packages for any library. |
| [reflect-metadata](https://github.com/rbuckton/reflect-metadata) | The metadata reflection API used by Angular's dependency injection. |
| [TypeScript Playground](https://www.typescriptlang.org/play) | Test decorators and module patterns online. |

---

## 📌 Key Takeaways

- **ES modules** + **barrel files** keep imports clean and projects organised
- Use `import type` for types that should be erased at compile time
- **Namespaces** are legacy — use ES modules for all new code
- **Declaration files** (`.d.ts`) give type safety to untyped JavaScript; `@types` packages cover most libraries
- **Decorators** are functions that modify classes, methods, and properties — they power Angular's `@Component`, `@Injectable`, etc.
- **`reflect-metadata`** stores and reads custom metadata at runtime — the backbone of Angular's DI
- **Path mapping** replaces `../../../` with clean `@folder` aliases — needs bundler configuration too
- Decorator factories (functions returning decorators) enable configurable decorators like `@MinLength(8)`

---

*Next Lecture: [Lecture 22 — TypeScript with Modern Tooling & Testing](./22%20-%20TypeScript%20with%20Modern%20Tooling%20%26%20Testing.md)*
