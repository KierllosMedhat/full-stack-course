# Lecture 36: Error Handling, File I/O & Asynchronous C#

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Handle exceptions with `try/catch/finally`, exception filters, and `throw;`
- Create custom exceptions following .NET conventions
- Read and write files with `System.IO` (File, Directory, Path, streams)
- Serialize/deserialize JSON with `System.Text.Json` and the .NET 10 `Strict` preset
- Write asynchronous code with `async/await`, `Task<T>`, and `CancellationToken`
- Stream data with `IAsyncEnumerable<T>` and built-in LINQ (.NET 10)
- Distinguish async (I/O) from parallel (CPU) programming

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Exception handling: `try/catch/finally`, hierarchy, custom exceptions
- File I/O: `File`, `Directory`, `Path`, streams, `IDisposable`, `using`
- JSON: `System.Text.Json`, `Strict` preset (.NET 10)
- Async/await: `Task`, `Task<T>`, `ConfigureAwait`, `CancellationToken`
- Async streams: `IAsyncEnumerable<T>` with built-in LINQ
- Parallel programming: `Parallel.ForEach`, PLINQ

### Part 2 — Practice / Lab (90–120 min)

- File logger with exception handling and rotation
- JSON serialization/deserialization
- Convert sync file I/O to async

---

## Exception Handling — `try/catch/finally`

```csharp
try
{
    double result = SafeDivision(98, 0);
}
catch (DivideByZeroException ex)
{
    Console.WriteLine($"Division by zero: {ex.Message}");
}
catch (Exception ex) when (ex.Message.Contains("overflow"))
{
    Console.WriteLine("Overflow condition caught");  // Exception filter
}
catch (Exception ex)
{
    Console.WriteLine($"Unexpected error: {ex.Message}");
    throw;  // Rethrow — preserves original stack trace
}
finally
{
    Console.WriteLine("Cleanup completed.");  // Always executes
}
```

### Key Rules

1. **Order** catch blocks from most derived to least derived
2. **Don't catch** unless you can handle — let exceptions bubble up
3. Use **`throw;`** not `throw ex;` — preserves the original stack trace
4. **Exception filters** (`when`) avoid unwinding if condition is false
5. **Avoid exceptions for control flow** — use `TryParse` for expected failures

### Exception Hierarchy

```
System.Exception
    ├── ArgumentException / ArgumentNullException
    ├── InvalidOperationException
    ├── IndexOutOfRangeException
    ├── IOException
    │   ├── FileNotFoundException
    │   └── DirectoryNotFoundException
    └── ...
```

---

## Custom Exceptions

```csharp
public class ConfigurationException : Exception
{
    public ConfigurationException() : base() { }
    public ConfigurationException(string message) : base(message) { }
    public ConfigurationException(string message, Exception inner) : base(message, inner) { }

    // Domain-specific properties
    public string? ConfigFilePath { get; init; }
    public string? InvalidKey { get; init; }
}
```

### Best Practices

- Always use the **"Exception" suffix**
- Implement **all three standard constructors**
- Add **domain properties** for context (e.g., `ConfigFilePath`)
- For lightweight cases, use `Exception.Data` dictionary instead of a custom type

---

## File I/O — `System.IO`

### `File` Class — Convenient One-Off Operations

```csharp
string content = File.ReadAllText("config.json");
await File.WriteAllTextAsync("output.txt", processedContent);
string[] lines = File.ReadAllLines("data.csv");

// Lazy line reading — doesn't load entire file into memory
IEnumerable<string> lines = File.ReadLines("large-file.log");

bool exists = File.Exists("config.json");
File.Copy("source.txt", "dest.txt", overwrite: true);
```

### `Path` Class — Cross-Platform Path Manipulation

```csharp
string combined = Path.Combine("folder", "subfolder", "file.txt");
string ext = Path.GetExtension("document.pdf");           // ".pdf"
string temp = Path.GetTempFileName();
```

> [!IMPORTANT]
> Always use `Path.Combine` instead of string concatenation — it handles directory separators correctly across Windows, Linux, and macOS.

---

## Streams & `IDisposable`

```csharp
// using declaration — auto-disposes at end of scope
using var writer = new StreamWriter("output.txt");
writer.WriteLine("Line 1");

using var reader = new StreamReader("data.csv");
while (!reader.EndOfStream)
{
    string? line = reader.ReadLine();
    ProcessLine(line);
}

// await using — for IAsyncDisposable resources
await using var asyncResource = new AsyncDisposableType();
```

### Implementing `IDisposable`

```csharp
public class FileLogger : IDisposable
{
    private readonly StreamWriter _writer;
    public FileLogger(string path) => _writer = new StreamWriter(path, append: true);
    public void Log(string message) => _writer.WriteLine(message);
    public void Dispose() => _writer?.Dispose();
}
```

---

## JSON — `System.Text.Json`

### Serialization & Deserialization

```csharp
using System.Text.Json;

var product = new Product { Id = 1, Name = "Laptop", Price = 1200.00m };

// Serialize
string json = JsonSerializer.Serialize(product);
string pretty = JsonSerializer.Serialize(product, new JsonSerializerOptions { WriteIndented = true });

// Deserialize
Product? p = JsonSerializer.Deserialize<Product>(json);

// Async with streams
await using var stream = File.Create("product.json");
await JsonSerializer.SerializeAsync(stream, product);
```

### Common `JsonSerializerOptions`

| Option | Purpose | Default |
|--------|---------|---------|
| `PropertyNameCaseInsensitive` | Case-insensitive matching | `true` |
| `PropertyNamingPolicy` | CamelCase output | `null` |
| `WriteIndented` | Pretty-print | `false` |
| `DefaultIgnoreCondition` | Ignore nulls | `Never` |

### `JsonSerializerOptions.Strict` — New in .NET 10

A read-only preset that enforces security best practices:

```csharp
var options = JsonSerializerOptions.Strict;

string maliciousJson = """{"name":"Alice","name":"Bob"}""";
// ❌ Throws JsonException — duplicate property "name" rejected
var user = JsonSerializer.Deserialize<User>(maliciousJson, options);
```

| Feature | Default | Web | Strict (NEW) |
|---------|---------|-----|-------------|
| Duplicate properties | Allowed | Allowed | ❌ Throws |
| Trailing commas | Allowed | Allowed | ❌ Throws |

> [!WARNING]
> For public-facing APIs, use `Strict` to reject ambiguous payloads — duplicate JSON properties can be a security vulnerability (e.g., `isAdmin: false` followed by `isAdmin: true`).

---

## Async/Await

### The Problem: Synchronous I/O Blocks Threads

```csharp
// ❌ BAD — blocks the thread
var response = client.GetStringAsync(url).Result;

// ✅ GOOD — frees the thread
var response = await client.GetStringAsync(url);
```

### Key Concepts

| Concept | Description |
|---------|-------------|
| `Task` | Async operation, no return value |
| `Task<T>` | Async operation returning `T` |
| `async` | Marks method as asynchronous |
| `await` | Suspends until task completes; thread returns to pool |
| `CancellationToken` | Cooperative cancellation |

> [!IMPORTANT]
> `async/await` does **NOT** create new threads. It frees threads while waiting for I/O. The breakfast analogy: one person starts toast, then eggs, then coffee — one thread, many tasks progressing.

### CancellationToken

```csharp
public async Task ProcessFileAsync(string path, CancellationToken ct = default)
{
    using var reader = new StreamReader(path);
    while (!reader.EndOfStream)
    {
        ct.ThrowIfCancellationRequested();
        string? line = await reader.ReadLineAsync(ct);
        // process...
    }
}
```

### Critical Rule: Async Must Be End-to-End

```csharp
// ❌ NEVER — causes deadlocks and thread starvation
var result = SomeAsyncMethod().Result;
SomeAsyncMethod().Wait();

// ✅ ALWAYS
var result = await SomeAsyncMethod();
```

---

## Async Streams — `IAsyncEnumerable<T>`

```csharp
async IAsyncEnumerable<int> GenerateAsync(int count)
{
    for (int i = 0; i < count; i++)
    {
        await Task.Delay(100);
        yield return i;
    }
}

await foreach (int n in GenerateAsync(10))
{
    Console.WriteLine($"Received: {n}");
}
```

### Built-in LINQ for Async Streams (.NET 10)

```csharp
// No external package needed — built into .NET 10
var filtered = GenerateAsync(100)
    .Where(n => n % 2 == 0)
    .Select(n => n * 10)
    .Take(5);

await foreach (var n in filtered)
    Console.WriteLine(n);  // 0, 20, 40, 60, 80
```

> [!NOTE]
> If migrating from .NET 8/9 and you have the `System.Linq.Async` NuGet package, **remove it** — the built-in `AsyncEnumerable` class will cause ambiguity errors.

---

## Parallel Programming — CPU-Bound Work

> **Async = I/O (waiting). Parallel = CPU (working).** Different problems, different tools.

### `Parallel.ForEach`

```csharp
Parallel.ForEach(numbers, n => HeavyComputation(n));
```

### PLINQ

```csharp
var results = numbers
    .AsParallel()
    .WithDegreeOfParallelism(Environment.ProcessorCount)
    .WithCancellation(cancellationToken)
    .Where(n => IsPrime(n))
    .ToList();
```

| Scenario | Best Approach |
|----------|--------------|
| Small data, fast ops | Normal LINQ |
| Large data, CPU-heavy | PLINQ / `Parallel.ForEach` |
| I/O bound | `async/await` |

---

## 🧪 Practice Labs

### Lab 1 — File Logger with Exception Handling (45 min)

1. `FileLogger` class implementing `IDisposable`
2. Auto-rotation when file exceeds max size
3. Handle `DirectoryNotFoundException` (auto-create), `IOException` (retry with backoff)
4. Custom `LoggingException` with file path

### Lab 2 — JSON Serialization (40 min)

1. Complex object graph with nested records
2. Serialize with `WriteIndented` + `CamelCase`
3. Deserialize with `Strict` preset
4. Handle `JsonException` for malformed input

### Lab 3 — Sync to Async Migration (35 min)

1. Start with synchronous CSV processor
2. Convert to `StreamReader.ReadLineAsync` + `await foreach`
3. Add `CancellationToken` support
4. Add `IProgress<T>` for progress reporting
5. **Bonus:** Use `.NET 10` built-in LINQ on `IAsyncEnumerable<string>`

---

## 📝 Assignment — Configuration Manager

Build a **Configuration Manager** that reads/writes JSON configs asynchronously:

### Requirements

1. **ConfigurationManager class:** Load/save JSON async, typed access via `GetValue<T>()` and `GetSection<T>()`
2. **Exception handling:** Custom `ConfigurationException`, handle file-not-found, `JsonException`, file locking (`IOException`)
3. **FileSystemWatcher:** Monitor config file for external changes, auto-reload with debounce (500ms)
4. **Async operations:** `LoadAsync(CancellationToken)`, `SaveAsync(CancellationToken)` — no `.Result` or `.Wait()`
5. Use `System.Text.Json` with `Strict` preset

### Optional Bonus Assignments

1. **Auto-Save:** Timer-based save every 5 minutes with `PeriodicTimer`
2. **Async LINQ:** Stream large config transformation with `IAsyncEnumerable<T>` LINQ
3. **Concurrency:** Handle simultaneous read/write with `SemaphoreSlim`

**Submission:** Project folder (excluding `bin/obj`) with README describing architecture and error handling strategy.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Exception Handling](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/exceptions/) | try/catch/finally guide. |
| [Best Practices for Exceptions](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions) | Official exception patterns. |
| [Async Programming](https://learn.microsoft.com/en-us/dotnet/csharp/asynchronous-programming/) | async/await guide. |
| [System.Text.Json](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview) | JSON serialization overview. |
| [File and Stream I/O](https://learn.microsoft.com/en-us/dotnet/standard/io/) | System.IO reference. |
| [FileSystemWatcher](https://learn.microsoft.com/en-us/dotnet/api/system.io.filesystemwatcher) | File change monitoring. |
| [What's New in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/overview) | Strict preset, async LINQ. |

---

## 📌 Key Takeaways

- **`try/catch/finally`** — catch most-derived first, use `throw;` to preserve stack traces
- **Custom exceptions** follow .NET conventions: three constructors + domain properties
- **`System.Text.Json`** is built-in and high-performance. `.NET 10 Strict` rejects ambiguous payloads
- **`async/await`** frees threads during I/O — does NOT create new threads
- **Never mix `.Result`/`.Wait()`** with async — causes deadlocks. Async must be end-to-end
- **`IAsyncEnumerable<T>`** with built-in LINQ (.NET 10) enables streaming data pipelines
- **Parallel** (`PLINQ`, `Parallel.ForEach`) is for CPU-bound work; **async** is for I/O-bound work
- Always use **`using`** for `IDisposable` resources — ensures cleanup even on exceptions

---

*Next Lecture: [Lecture 37 — Entity Framework Core — Database Access](./37%20-%20Entity%20Framework%20Core%20%E2%80%94%20Database%20Access.md)*