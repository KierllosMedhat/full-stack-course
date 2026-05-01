# Lecture 33: C# Basics — Syntax, Types & Control Structures

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Explain the .NET platform: CLR, BCL, SDK, and the `dotnet` CLI
- Create and run console applications with `dotnet new console` / `dotnet run`
- Distinguish value types from reference types
- Declare variables with explicit types, `var`, `const`, and `readonly`
- Use nullable value types and null-coalescing operators (`??`, `??=`, `?.`)
- Write control flow: `if/else`, `switch` expressions with pattern matching, loops
- Manipulate strings with interpolation, verbatim/raw literals, and `StringBuilder`

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- What is .NET? CLR, BCL, runtime, SDK, `dotnet` CLI
- Project types: Console, Class Library, Web; solution structure
- Value types vs reference types
- Variables, constants, nullable types & operators
- Control flow: `if/else`, `switch` with pattern matching, loops
- String manipulation: interpolation, verbatim, raw literals, `StringBuilder`

### Part 2 — Practice / Lab (90–120 min)

- Console calculator with switch expressions
- Number analysis program (prime, factorial, Fibonacci)
- Text formatter with `StringBuilder` performance comparison

---

## What is .NET?

.NET is a free, cross-platform, open-source developer platform for building many kinds of applications.

| Component | Description |
|-----------|-------------|
| **CLR** (Common Language Runtime) | Executes code, manages memory (garbage collection), handles exceptions |
| **BCL** (Base Class Library) | Thousands of pre-built classes for I/O, collections, networking, etc. |
| **Runtime** | The execution environment — CoreCLR for .NET 10 |
| **SDK** | Software Development Kit — `dotnet` CLI, compilers, MSBuild, NuGet |

### .NET Versions

- **.NET 10 (LTS)** — current stable release (Nov 2025, supported until Nov 2028)
- **.NET Framework 4.8** — Windows-only, legacy
- **.NET 11** — next release, currently in Preview (Nov 2026 GA)

---

## C# — The Language of .NET

C# is the primary language of .NET — strongly typed, object-oriented, and continuously evolving. **C# 14** ships with .NET 10.

### Compilation Process

```
C# Source Code (.cs) → Roslyn Compiler → IL (Intermediate Language) → JIT Compiler → Native Machine Code
```

> [!NOTE]
> If you've been writing TypeScript, C# will feel familiar — both are curly-brace languages with C-style syntax. The key difference: C# types exist at runtime (enforced by the CLR), while TypeScript types are erased at compile time.

---

## The `dotnet` CLI

| Command | Purpose |
|---------|---------|
| `dotnet new console -n MyApp` | Create a console application |
| `dotnet new classlib` | Create a class library |
| `dotnet new webapi` | Create a Web API project |
| `dotnet build` | Build the project |
| `dotnet run` | Build and run |
| `dotnet test` | Run unit tests |
| `dotnet publish` | Create deployment-ready output |
| `dotnet watch` | Auto-restart on file changes |

### Solution Structure

```
MySolution/
├── MySolution.sln           # Solution file (groups projects)
├── src/
│   ├── MyApp/
│   │   ├── Program.cs
│   │   └── MyApp.csproj
│   └── MyLibrary/
│       ├── Class1.cs
│       └── MyLibrary.csproj
```

---

## Value Types vs Reference Types

### Value Types — stored on the stack, copied by value

| Type | Example | Notes |
|------|---------|-------|
| `int` | `42` | -2.1B to 2.1B |
| `long` | `42L` | ±9.2 × 10¹⁸ |
| `double` | `3.14` | 64-bit floating point |
| `float` | `3.14f` | 32-bit floating point |
| `decimal` | `3.14m` | 128-bit, use for money |
| `bool` | `true` / `false` | Boolean |
| `char` | `'A'` | Single Unicode character |

### Reference Types — stored on the heap, copied by reference

| Type | Example | Notes |
|------|---------|-------|
| `string` | `"Hello"` | Immutable |
| `object` | — | Base type of everything |
| `class` | `new Person()` | User-defined |
| `array` | `int[]` | Reference type |

### The Critical Difference

```csharp
// Value types — copy by value
int a = 10;
int b = a;   // b is a COPY of a
b = 20;      // a is still 10

// Reference types — copy by reference
int[] arr1 = { 1, 2, 3 };
int[] arr2 = arr1;  // arr2 points to the SAME array
arr2[0] = 99;       // arr1[0] is now also 99
```

---

## Variables, Constants & Nullable Types

### Variable Declaration

```csharp
int count = 42;               // explicit type
string name = "Alice";        // explicit
var age = 25;                 // implicit: compiler infers 'int'
var message = "Welcome";      // implicit: compiler infers 'string'
```

> [!IMPORTANT]
> `var` in C# is **not** like JavaScript's `var`. It's still strongly typed at compile time — the compiler infers the type from the right-hand side. You cannot reassign to a different type.

### Best Practice for `var`

- ✅ Use when type is obvious: `var person = new Person()`
- ✅ Use for complex generics: `var dict = new Dictionary<string, List<int>>()`
- ❌ Avoid when type isn't clear: `var result = GetSomething()`

### Constants

```csharp
const double Pi = 3.14159;                 // compile-time constant
readonly DateTime AppStart = DateTime.Now; // runtime constant (set in constructor)
```

| Feature | `const` | `readonly` |
|---------|---------|------------|
| Value set at | Compile time | Runtime (constructor) |
| Allowed types | Primitive, string, enum | Any type |
| Implicitly static | Yes | No |

### Nullable Value Types

```csharp
int? optionalAge = null;     // Nullable<int>
bool? isActive = null;       // three possible values: true, false, null

// Null-coalescing operators
int definiteAge = optionalAge ?? 0;       // if null, use 0
optionalAge ??= 18;                       // assign 18 only if null
string safe = person?.Name ?? "No name";  // null-conditional + null-coalescing
```

---

## Operators

### Arithmetic

```csharp
int sum = a + b;
int quotient = a / b;   // integer division truncates
int remainder = a % b;  // modulus
```

### Comparison & Logical

```csharp
bool eq = a == b;                         // equality
bool gt = a > b;                          // greater than
bool both = condition1 && condition2;     // AND (short-circuit)
bool either = condition1 || condition2;   // OR (short-circuit)
bool negated = !condition;               // NOT
```

### Null-Coalescing

```csharp
string result = input ?? "default";       // returns "default" if input is null
name ??= "Unknown";                       // assigns "Unknown" only if name is null
string safe = person?.Name ?? "No name";  // null-conditional + null-coalescing
```

---

## Control Flow — `if/else` & `switch`

### if / else if / else

```csharp
if (score >= 90)
    grade = 'A';
else if (score >= 80)
    grade = 'B';
else if (score >= 70)
    grade = 'C';
else
    grade = 'F';
```

### Switch Expression (C# 8+)

Switch **expressions** are concise and produce a value:

```csharp
string message = grade switch
{
    'A' => "Excellent",
    'B' => "Good",
    'C' => "Average",
    'F' => "Failing",
    _   => "Invalid grade"   // _ is the discard (default)
};
```

### Relational & Logical Patterns

```csharp
string letterGrade = score switch
{
    >= 90 => "A",
    >= 80 => "B",
    >= 70 => "C",
    >= 60 => "D",
    _     => "F"
};
```

### Available Patterns

| Pattern | Syntax Example |
|---------|---------------|
| Constant | `42` or `'A'` |
| Type | `int` or `string s` |
| Relational | `> 90` or `< 60` |
| Logical | `>= 0 and <= 100` |
| Property | `{ Name: "Alice" }` |
| Discard | `_` |

---

## Loops — for, foreach, while, do-while

### `for` — when you know the count

```csharp
for (int i = 0; i < 10; i++)
{
    Console.WriteLine($"Iteration {i}");
}
```

### `foreach` — iterate any collection (preferred)

```csharp
string[] fruits = { "apple", "banana", "cherry" };
foreach (string fruit in fruits)
{
    Console.WriteLine(fruit);
}
```

### `while` — condition-based

```csharp
int count = 0;
while (count < 5)
{
    Console.WriteLine(count);
    count++;
}
```

### `do-while` — always runs at least once

```csharp
int number;
do
{
    Console.Write("Enter a positive number: ");
    number = int.Parse(Console.ReadLine() ?? "0");
} while (number <= 0);
```

### Loop Control

- `break` — immediately exits the loop
- `continue` — skips to the next iteration

---

## String Manipulation

### String Interpolation (`$`) — the modern standard

```csharp
string name = "Alice";
int age = 25;
string message = $"Hello, {name}. You are {age} years old.";
Console.WriteLine($"Pi to 2 decimal places: {Math.PI:F2}");
```

### Verbatim Strings (`@`) — file paths, multi-line

```csharp
string path = @"C:\Users\Alice\Documents";
string multiline = @"This is a
multi-line
string literal.";
```

### Raw String Literals (`"""`) — C# 11+

```csharp
string json = """{ "name": "Alice", "age": 25 }""";
```

Perfect for embedding JSON, XML, SQL, or HTML without escaping.

### `StringBuilder` — efficient repeated concatenation

```csharp
using System.Text;

var sb = new StringBuilder();
for (int i = 0; i < 1000; i++)
{
    sb.Append($"Line {i}: ");
    sb.AppendLine("Some text");
}
string result = sb.ToString();
```

> [!TIP]
> Strings are **immutable** in .NET — every `+` or `+=` creates a new string object. `StringBuilder` maintains a mutable buffer and only allocates the final string on `ToString()`. For loops with many concatenations, it's 10–100× faster.

---

## Putting It Together — A Complete Program

```csharp
var scores = new Dictionary<string, (double Score, double Weight)>
{
    ["Alice"] = (85, 0.2),
    ["Bob"] = (92, 0.3),
    ["Charlie"] = (78, 0.5)
};

foreach (var (name, (score, weight)) in scores)
{
    double weightedScore = score * weight;
    string grade = score switch
    {
        >= 90 => "A",
        >= 80 => "B",
        >= 70 => "C",
        >= 60 => "D",
        _ => "F"
    };

    Console.WriteLine($"{name}: {score} × {weight} = {weightedScore:F1} → {grade}");
}
```

**Key features demonstrated:** top-level statements, tuples, dictionary, `foreach` destructuring, switch expression, string interpolation with format specifiers.

---

## 🧪 Practice Labs

### Lab 1 — Console Calculator with Switch Expressions (45 min)

1. `dotnet new console -n Calculator`
2. Read two numbers and an operator from the user
3. Use a switch expression to compute the result
4. Handle division by zero
5. Loop with `while` until user types "exit"

### Lab 2 — Number Analysis Program (35 min)

1. Read integers from the user
2. **Prime check:** `for` loop checking divisibility up to √n
3. **Factorial:** `for` loop computing n! (use `long` for n ≤ 20)
4. **Fibonacci:** `while` loop generating first N numbers
5. Validate input: reject non-positive integers gracefully

### Lab 3 — Text Formatter with StringBuilder (40 min)

1. Build comma-separated list, HTML `<ul>`, and CSV from a `List<string>`
2. Performance test: concatenate 10,000 strings with `+` vs `StringBuilder` using `Stopwatch`
3. **Bonus:** Use raw string literals (`"""`) to embed a JSON template

---

## 📝 Assignment — Student Grade Analyser

Build a **Student Grade Analyser** console application:

### Requirements

1. **Input:** Enter students with names and weighted scores until user types "done"
2. **Calculation:** Weighted average = Σ(score × weight) / Σ(weight). Validate weights sum to 1.0
3. **Letter Grades:** Switch expression with relational patterns (≥90→A, ≥80→B, etc.)
4. **Report:** `StringBuilder`-formatted table with aligned columns:
   ```
   ============ GRADE REPORT ============
   Student  | Weighted Avg | Grade
   --------------------------------------
   Alice    |        91.50 |    A
   Bob      |        85.20 |    B
   ======================================
   Class Average: 88.35
   ```
5. Use `var` where type is inferable, `const` for grade boundaries
6. Handle invalid input gracefully (non-numeric, negative scores)

### Optional Bonus Assignments

1. **File Export:** Save report to a text file with `File.WriteAllText()`
2. **Statistics:** Show highest/lowest scoring students
3. **Nullable Scores:** Use `Nullable<double>` for incomplete assignments

**Submission:** Project folder (excluding `bin/obj`) with README and output screenshot.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [C# Documentation](https://learn.microsoft.com/en-us/dotnet/csharp/) | Official language guide. |
| [C# Language Reference](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/) | Keywords, operators, types. |
| [.NET CLI Overview](https://learn.microsoft.com/en-us/dotnet/core/tools/) | All `dotnet` commands. |
| [What's New in C# 14](https://learn.microsoft.com/en-us/dotnet/csharp/whats-new/csharp-14) | Latest language features. |
| [Pattern Matching](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/patterns) | `is` and `switch` patterns. |
| [StringBuilder](https://learn.microsoft.com/en-us/dotnet/standard/base-types/stringbuilder) | Efficient string building. |
| [Download .NET 10 SDK](https://dotnet.microsoft.com/en-us/download/dotnet/10.0) | SDK installer. |

---

## 📌 Key Takeaways

- **.NET 10 (LTS)** is the current platform; **C# 14** is the language version
- **Value types** copy by value (stack); **reference types** copy by reference (heap)
- `var` is strongly typed at compile time — not like JavaScript's `var`
- **Switch expressions** with pattern matching are more concise than `if/else` chains
- **String interpolation** (`$"..."`) is the modern standard for formatting
- **`StringBuilder`** is essential for efficient string building in loops
- The `dotnet` CLI is your primary tool: `new`, `build`, `run`, `test`, `publish`

---

*Next Lecture: [Lecture 34 — Object-Oriented Programming in C#](./34%20-%20Object%20Oriented%20Programming%20in%20C%23.md)*