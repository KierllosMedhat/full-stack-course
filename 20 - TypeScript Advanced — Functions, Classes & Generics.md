# Lecture 20: TypeScript Advanced — Functions, Classes & Generics

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Write functions with precise type signatures, optional/default/rest parameters, and overloads
- Use TypeScript classes with access modifiers (`public`, `private`, `protected`, `readonly`)
- Create abstract classes and implement interfaces
- Write generic functions, interfaces, and classes with type constraints
- Use built-in utility types: `Partial`, `Required`, `Readonly`, `Pick`, `Omit`, `Record`, `ReturnType`

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Function types: parameter annotations, return types, optional/default/rest parameters
- Function overloads
- Classes: constructors, methods, access modifiers, parameter properties
- Abstract classes & interface implementation
- Generics: functions, interfaces, constraints
- Utility types: `Partial`, `Required`, `Readonly`, `Pick`, `Omit`, `Record`, `Exclude`, `Extract`, `ReturnType`

### Part 2 — Practice / Lab (90–120 min)

- Build a generic data repository class
- Create typed API service wrappers with generics
- Refactor code using utility types

---

## Function Types

### Parameter & Return Type Annotations

```ts
function add(a: number, b: number): number {
  return a + b;
}

// Arrow function with type annotation
const subtract: (a: number, b: number) => number = (a, b) => a - b;
```

### Optional Parameters (`?`)

Optional parameters must come **after** required ones:

```ts
function greet(name: string, greeting?: string): string {
  return `${greeting ?? "Hello"}, ${name}`;
}

greet("Alice");           // "Hello, Alice"
greet("Alice", "Hi");     // "Hi, Alice"
```

### Default Parameters

Automatically optional — no `?` needed:

```ts
function greet(name: string, greeting: string = "Hello"): string {
  return `${greeting}, ${name}`;
}
```

### Rest Parameters

Typed as an array:

```ts
function sum(...numbers: number[]): number {
  return numbers.reduce((total, n) => total + n, 0);
}

sum(1, 2, 3, 4);   // 10
```

> [!TIP]
> Always annotate return types on functions — it prevents accidental wrong returns and produces better error messages when the implementation changes.

---

## Function Overloads

Overloads define **multiple call signatures** for a single function — useful when the return type depends on the input type:

```ts
// Overload signatures (declare how the function can be called)
function format(value: string): string;
function format(value: number): string;
function format(value: Date): string;

// Implementation (must handle all overloaded cases)
function format(value: string | number | Date): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return value.toFixed(2);
  return value.toISOString();
}

// TypeScript picks the correct return type based on the argument
format("  hello  ");     // string
format(3.14159);          // string
format(new Date());       // string
```

**When to use overloads:**
- When the return type changes based on the input type
- When a function accepts genuinely different parameter combinations

**When NOT to use overloads:**
- If a simple union type (`string | number`) works — prefer unions for simplicity

---

## Classes — Properties, Methods & Access Modifiers

TypeScript enhances JavaScript classes with type annotations and access control:

```ts
class BankAccount {
  readonly accountNumber: string;     // Can't be changed after construction
  private balance: number;            // Only accessible inside this class
  protected owner: string;            // Accessible in this class and subclasses

  constructor(accountNumber: string, owner: string, initialBalance: number = 0) {
    this.accountNumber = accountNumber;
    this.owner = owner;
    this.balance = initialBalance;
  }

  deposit(amount: number): void {
    if (amount <= 0) throw new Error("Amount must be positive");
    this.balance += amount;
  }

  getBalance(): number {
    return this.balance;   // Controlled read access
  }
}

const account = new BankAccount("12345", "Alice", 100);
account.deposit(50);
console.log(account.getBalance());   // 150
// account.balance = 500;            // ❌ Error: 'balance' is private
// account.accountNumber = "99999";  // ❌ Error: 'accountNumber' is readonly
```

### Access Modifiers Summary

| Modifier | Accessible From |
|----------|----------------|
| `public` (default) | Anywhere |
| `private` | Only inside the class |
| `protected` | Inside the class + subclasses |
| `readonly` | Anywhere to read, but can only be set in the constructor |

### Parameter Properties (Shorthand)

```ts
class Person {
  constructor(
    public name: string,
    private age: number,
    readonly id: number
  ) {}
  // Properties are declared AND assigned automatically — no this.x = x needed
}
```

> [!NOTE]
> TypeScript's `private` is a **compile-time** check. At runtime in JavaScript, the property is still accessible. For true runtime privacy, use JavaScript's native `#privateField` syntax. In most cases, TypeScript's `private` is sufficient.

---

## Abstract Classes & Interface Implementation

### Abstract Classes — Base Classes That Can't Be Instantiated

```ts
abstract class Shape {
  abstract getArea(): number;        // Subclasses MUST implement this

  describe(): string {               // Shared implementation
    return `This shape has area ${this.getArea().toFixed(2)}`;
  }
}

class Circle extends Shape {
  constructor(private radius: number) { super(); }

  getArea(): number {
    return Math.PI * this.radius ** 2;
  }
}

class Rectangle extends Shape {
  constructor(private width: number, private height: number) { super(); }

  getArea(): number {
    return this.width * this.height;
  }
}

// const shape = new Shape();  // ❌ Error: Cannot create an instance of an abstract class
const circle = new Circle(5);
console.log(circle.describe());  // "This shape has area 78.54"
```

### Implementing Interfaces

```ts
interface Printable {
  print(): void;
}

interface Serializable {
  toJSON(): string;
}

class Report implements Printable, Serializable {
  constructor(private title: string, private content: string) {}

  print(): void {
    console.log(`${this.title}: ${this.content}`);
  }

  toJSON(): string {
    return JSON.stringify({ title: this.title, content: this.content });
  }
}
```

### Abstract Class vs Interface

| Feature | Abstract Class | Interface |
|---------|---------------|-----------|
| Implemented methods | ✅ Can have shared logic | ❌ Signatures only |
| Constructor | ✅ Yes | ❌ No |
| Inheritance | Single (one parent class) | Multiple (many interfaces) |
| Best for | "is-a" relationships | "can-do" capabilities |

---

## Generics — Reusable, Type-Safe Code

**What are generics?** They let you write code that works with **any type** while keeping full type safety.

**In plain English:** A generic is like a variable for a type. Instead of writing separate functions for `User[]`, `Product[]`, `Order[]`, you write one function that works with any `T[]`.

### Generic Functions

```ts
function identity<T>(value: T): T {
  return value;
}

const str = identity<string>("hello");   // Returns string
const num = identity(42);                // Returns number (type inferred)
```

### Generic Interfaces

```ts
interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
}

// Reusable for any data type
const userResponse: ApiResponse<User> = { data: { id: 1, name: "Alice" }, status: 200, message: "OK" };
const postResponse: ApiResponse<Post> = { data: { id: 1, title: "Hello" }, status: 200, message: "OK" };
```

### Generic Constraints — Limiting What `T` Can Be

```ts
interface HasId {
  id: number;
}

function findById<T extends HasId>(items: T[], id: number): T | undefined {
  return items.find(item => item.id === id);
}

// ✅ Works — User has an id property
findById(users, 1);

// ❌ Error — string[] doesn't have id
findById(["a", "b"], 1);
```

### Multiple Generic Parameters

```ts
function merge<T extends object, U extends object>(obj1: T, obj2: U): T & U {
  return { ...obj1, ...obj2 };
}

const result = merge({ name: "Alice" }, { age: 25 });
// Type: { name: string } & { age: number }
```

> [!IMPORTANT]
> Generics are the foundation of Angular's type system. Angular's `HttpClient.get<T>()` returns `Observable<T>` — understanding generics now will make Angular development much smoother.

---

## Utility Types — Part 1: Transformations

TypeScript provides built-in types that transform existing types:

### `Partial<T>` — All Properties Optional

```ts
interface User { id: number; name: string; email: string; }

type UpdateUser = Partial<User>;
// { id?: number; name?: string; email?: string; }

function updateUser(id: number, changes: Partial<User>): void {
  // Only the fields being updated need to be provided
}
updateUser(1, { name: "New Name" });   // ✅ Only name
```

### `Required<T>` — All Properties Required

```ts
interface Config { host?: string; port?: number; debug?: boolean; }
type StrictConfig = Required<Config>;
// { host: string; port: number; debug: boolean; }
```

### `Readonly<T>` — All Properties Immutable

```ts
type FrozenUser = Readonly<User>;
const user: FrozenUser = { id: 1, name: "Alice", email: "a@b.com" };
// user.name = "Bob";  // ❌ Error: Cannot assign to 'name' (readonly)
```

### `Pick<T, K>` — Select Specific Keys

```ts
type UserPreview = Pick<User, "id" | "name">;
// { id: number; name: string; }
```

### `Omit<T, K>` — Exclude Specific Keys

```ts
type UserWithoutEmail = Omit<User, "email">;
// { id: number; name: string; }
```

---

## Utility Types — Part 2: Sets & Extraction

### `Record<K, V>` — Create a Mapped Object Type

```ts
type Page = "home" | "about" | "contact";
type PageInfo = Record<Page, { title: string; url: string }>;
// { home: { title: string; url: string }; about: ...; contact: ... }

type StatusMessages = Record<number, string>;
// { [key: number]: string }
```

### `Exclude<T, U>` — Remove Types from a Union

```ts
type Status = "active" | "inactive" | "pending" | "deleted";
type ActiveStatus = Exclude<Status, "deleted">;
// "active" | "inactive" | "pending"
```

### `Extract<T, U>` — Keep Only Matching Types

```ts
type AllEvents = "click" | "scroll" | "mousemove" | "keydown";
type MouseEvents = Extract<AllEvents, "click" | "mousemove">;
// "click" | "mousemove"
```

### `ReturnType<T>` — Extract a Function's Return Type

```ts
function getUser() {
  return { id: 1, name: "Alice", email: "a@b.com" };
}

type User = ReturnType<typeof getUser>;
// { id: number; name: string; email: string; }
```

### `NonNullable<T>` — Remove `null` and `undefined`

```ts
type MaybeString = string | null | undefined;
type DefiniteString = NonNullable<MaybeString>;   // string
```

> [!TIP]
> `Partial<T>` is perfect for PATCH/update requests. `Pick<T>` is ideal for API previews (list views that show fewer fields). `Record<K, V>` is great for lookup maps and dictionaries.

---

## Real-World Example — Generic Repository

Combining generics, constraints, and utility types:

```ts
interface Entity {
  id: number;
}

class Repository<T extends Entity> {
  private items: T[] = [];

  add(item: T): void {
    this.items.push(item);
  }

  findById(id: number): T | undefined {
    return this.items.find(i => i.id === id);
  }

  update(id: number, updates: Partial<T>): T | undefined {
    const item = this.findById(id);
    if (item) Object.assign(item, updates);
    return item;
  }

  delete(id: number): boolean {
    const index = this.items.findIndex(i => i.id === id);
    if (index !== -1) { this.items.splice(index, 1); return true; }
    return false;
  }

  getAll(): readonly T[] {
    return [...this.items];
  }
}

// Usage
interface User extends Entity { name: string; email: string; }
const userRepo = new Repository<User>();
userRepo.add({ id: 1, name: "Alice", email: "a@b.com" });
userRepo.update(1, { name: "Alice Updated" });  // Partial<User>
```

---

## 🧪 Practice Labs

### Lab 1 — Generic Data Repository (45 min)

1. Define an `Entity` interface with `id: number`
2. Implement `Repository<T extends Entity>` with `add`, `findById`, `update`, `delete`, `getAll`
3. Create `User extends Entity` and `Product extends Entity` interfaces
4. Instantiate `Repository<User>` and `Repository<Product>` — demonstrate full CRUD
5. Verify that updating with non-existent properties causes a compile error

### Lab 2 — Typed API Service with Generics (35 min)

1. Create a generic `ApiService` class wrapping `fetch`:
   - `get<T>(url: string): Promise<T>`
   - `post<T>(url: string, body: unknown): Promise<T>`
2. Define `ApiResponse<T>` interface
3. Fetch `User[]` from [JSONPlaceholder](https://jsonplaceholder.typicode.com/users) — type the response
4. Show that autocomplete works for `.name`, `.email`, etc.

### Lab 3 — Refactor with Utility Types (40 min)

1. Define a large `AppConfig` interface (8+ properties, some optional)
2. Create derived types:
   - `Partial<AppConfig>` for override objects
   - `Required<AppConfig>` for validated config
   - `Readonly<AppConfig>` for runtime config
   - `Pick<AppConfig, "host" | "port">` for public config
3. Write `mergeConfig(defaults: AppConfig, overrides: Partial<AppConfig>): AppConfig`
4. **Bonus:** Use `Record` for a status-code-to-message lookup map

---

## 📝 Assignment — Generic Cache System

Build a **Generic Cache System** with TTL (Time-To-Live) support:

### Interfaces

```ts
interface CacheEntry<T> { value: T; timestamp: number; }
interface User { id: number; name: string; email: string; role: "admin" | "user"; }
interface Product { id: number; title: string; price: number; category: string; }
```

### `Cache<T>` Class

- `constructor(defaultTTLMs: number)` — default time-to-live in milliseconds
- `set(key: string, value: T, ttlMs?: number): void`
- `get(key: string): T | null` — returns value if exists and not expired
- `has(key: string): boolean` — checks existence and expiry
- `delete(key: string): boolean`
- `clear(): void`
- `size(): number` — count of non-expired entries

### `PersistentCache<T>` (extends `Cache<T>`)

- `save(key: string): void` — saves to `localStorage`
- `load(key: string): T | null` — loads from `localStorage`

### Requirements

- Use generics with constraints where appropriate
- Use utility types: `Partial` for updates, `Readonly` for returned values
- Compile with `strict: true`, no `any`

**Submission:** `src/` with separate files, `tsconfig.json`, compiled JS in `dist/`.

### Optional Bonus Assignments

1. **Cache Statistics:** Add `getStats(): { hits: number; misses: number; hitRate: number }` that tracks cache hit/miss ratios across all `get()` calls.
2. **Eviction Policy:** Implement a maximum size for the cache. When full, evict the least-recently-used (LRU) entry. Use a `Map` for ordered insertion tracking.
3. **Type Guard:** Write a custom type guard `isCacheEntry<T>(value: unknown): value is CacheEntry<T>` for safe `localStorage` parsing.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [TypeScript Handbook — Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html) | Official guide to function types, overloads, and signatures. |
| [TypeScript Handbook — Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html) | Access modifiers, abstract classes, and inheritance patterns. |
| [TypeScript Handbook — Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html) | Comprehensive guide to generic functions, interfaces, and constraints. |
| [TypeScript Handbook — Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html) | Complete reference for all built-in utility types. |
| [TypeScript Playground](https://www.typescriptlang.org/play) | Online editor — perfect for experimenting with generics and utility types. |
| [Total TypeScript](https://www.totaltypescript.com/) | Advanced TypeScript patterns and exercises by Matt Pocock. |

---

## 📌 Key Takeaways

- Always annotate **function parameters and return types** — inference handles the rest
- **Function overloads** define multiple call signatures when return types depend on inputs
- **Access modifiers** (`private`, `protected`, `readonly`) enforce encapsulation at compile time
- **Abstract classes** provide shared logic; **interfaces** define contracts
- **Generics** (`<T>`) make code reusable while keeping full type safety
- **Constrain generics** with `extends` to ensure `T` has required properties
- **Utility types** transform existing types: `Partial` for updates, `Pick` for previews, `Record` for maps
- This pattern (`Repository<T extends Entity>`) is how real Angular services work

---

*Next Lecture: [Lecture 21 — TypeScript: Modules, Namespaces & Decorators](./21%20-%20TypeScript%20—%20Modules,%20Namespaces%20%26%20Decorators.md)*