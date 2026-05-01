# Lecture 38: Advanced C# — Delegates, Events, Reflection & Patterns

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Use delegates (`Func<T>`, `Action<T>`, `Predicate<T>`) and lambda expressions
- Implement the publisher-subscriber pattern with events and `EventHandler<T>`
- Add functionality to existing types with extension methods and C# 14 extension members
- Inspect types, methods, and properties at runtime with reflection
- Apply common design patterns: Singleton, Factory, Repository, Strategy
- Use records for immutable data with value semantics and `with` expressions

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Delegates: `Func<T>`, `Action<T>`, lambdas, multicast
- Events: `event` keyword, `EventHandler<T>`, publisher-subscriber
- Extension methods and C# 14 extension members
- Reflection: `typeof`, `GetType`, inspecting assemblies at runtime
- Design patterns: Singleton, Factory, Repository, Unit of Work, Strategy
- Records: value semantics, immutability, `with` expressions, `record struct`

### Part 2 — Practice / Lab (90–120 min)

- Event-driven notification system
- Extension methods for string and collection utilities
- Plugin architecture with reflection

---

## Delegates — Type-Safe Method References

A **delegate** is a type that represents references to methods with a specific signature.

```csharp
// Built-in generic delegates (use these 99% of the time)
Func<int, int, int> add = (a, b) => a + b;        // returns a value
Action<string> log = Console.WriteLine;             // no return value
Predicate<int> isPositive = n => n > 0;            // returns bool
```

### Instantiation Styles

```csharp
Func<int, int> square1 = Square;                   // method group
Func<int, int> square2 = delegate(int x) { return x * x; };  // anonymous
Func<int, int> square3 = x => x * x;              // lambda (preferred)
```

### Multicast Delegates

```csharp
Action<string> logger = Console.WriteLine;
logger += msg => File.AppendAllText("log.txt", msg + "\n");
logger("Both methods execute!");  // console + file
```

---

## Lambda Expressions

```csharp
// Expression lambda — single expression, implicit return
Func<int, int, int> add = (a, b) => a + b;

// Statement lambda — multiple statements
Func<int, int> factorial = n =>
{
    int result = 1;
    for (int i = 2; i <= n; i++) result *= i;
    return result;
};
```

### Covariance & Contravariance

```csharp
// Covariance: method returns more derived type than delegate expects
Func<object> getString = () => "Hello";  // string → object ✅

// Contravariance: method accepts less derived type than delegate expects
Action<string> print = (object obj) => Console.WriteLine(obj);  // object ← string ✅
```

---

## Events — Publisher-Subscriber Pattern

Events encapsulate delegates — external code can only **subscribe** (`+=`) and **unsubscribe** (`-=`), never assign or invoke.

```csharp
// Custom EventArgs
public class OrderEventArgs : EventArgs
{
    public string OrderId { get; init; }
    public decimal Total { get; init; }
}

// Publisher
public class OrderProcessor
{
    public event EventHandler<OrderEventArgs>? OrderProcessed;

    protected virtual void OnOrderProcessed(OrderEventArgs e)
        => OrderProcessed?.Invoke(this, e);

    public void Process(string orderId, decimal total)
    {
        // ... business logic ...
        OnOrderProcessed(new OrderEventArgs { OrderId = orderId, Total = total });
    }
}

// Subscriber
public class EmailService
{
    public void Subscribe(OrderProcessor processor)
        => processor.OrderProcessed += OnOrderProcessed;

    private void OnOrderProcessed(object? sender, OrderEventArgs e)
        => Console.WriteLine($"Email sent for order {e.OrderId}: {e.Total:C}");
}
```

### Events vs Delegates

```csharp
processor.OrderProcessed += handler;        // ✅ Subscribe
processor.OrderProcessed = handler;         // ❌ Cannot assign externally
processor.OrderProcessed?.Invoke(...);      // ❌ Cannot invoke externally
```

> [!TIP]
> Always use `?.Invoke()` when raising events — it's null-safe when no subscribers exist.

---

## Extension Methods

Add methods to existing types without modifying their source:

```csharp
public static class StringExtensions
{
    public static string Truncate(this string value, int maxLength, string ellipsis = "...")
    {
        if (string.IsNullOrEmpty(value) || value.Length <= maxLength)
            return value;
        return value[..maxLength] + ellipsis;
    }

    public static bool IsValidEmail(this string value)
        => !string.IsNullOrEmpty(value) && value.Contains('@');
}

// Usage — called like instance methods
"Very Long Title".Truncate(5);        // "Very ..."
"test@example.com".IsValidEmail();    // true
```

### C# 14 Extension Members — Properties & Operators

```csharp
public static class EnumerableExtensions
{
    extension(IEnumerable<int> source)
    {
        public bool IsEmpty => !source.Any();        // Extension property
    }

    extension(IEnumerable<int>)
    {
        public static IEnumerable<int> operator +(
            IEnumerable<int> left, IEnumerable<int> right) => left.Concat(right);
    }
}

var numbers = Enumerable.Range(1, 10);
Console.WriteLine(numbers.IsEmpty);    // false
var combined = numbers + numbers;      // operator
```

---

## Reflection — Inspecting Code at Runtime

```csharp
using System.Reflection;

Type type = typeof(string);
MethodInfo[] methods = type.GetMethods();

foreach (var method in methods)
    Console.WriteLine($"{method.ReturnType} {method.Name}(...)");

// Dynamically create and invoke
Type listType = typeof(List<int>);
object? instance = Activator.CreateInstance(listType);
MethodInfo? addMethod = listType.GetMethod("Add");
addMethod?.Invoke(instance, new object[] { 42 });
```

> [!WARNING]
> Reflection is powerful but **slower** than direct code, breaks compile-time safety, and may be incompatible with Native AOT/trimming. Use source generators for performance-sensitive scenarios.

---

## Design Patterns

### Singleton — One Instance, Global Access

```csharp
public sealed class ConfigManager
{
    private static readonly Lazy<ConfigManager> _instance = new(() => new ConfigManager());
    public static ConfigManager Instance => _instance.Value;
    private ConfigManager() { }
}
```

### Factory — Deferred Object Creation

```csharp
public static class LoggerFactory
{
    public static ILogger CreateLogger(string env) => env switch
    {
        "Production" => new FileLogger("app.log"),
        _ => new ConsoleLogger()
    };
}
```

### Strategy — Interchangeable Algorithms

```csharp
public interface IPaymentStrategy
{
    Task<bool> ProcessPaymentAsync(decimal amount);
}

public class CheckoutService
{
    public async Task CheckoutAsync(Cart cart, IPaymentStrategy payment)
        => await payment.ProcessPaymentAsync(cart.Total);
}
```

### Repository & Unit of Work

```csharp
public interface IRepository<T> where T : class
{
    Task<T?> GetByIdAsync(int id);
    Task<IEnumerable<T>> GetAllAsync();
    Task<T> AddAsync(T entity);
    Task UpdateAsync(T entity);
    Task DeleteAsync(T entity);
}

public interface IUnitOfWork : IDisposable
{
    IRepository<Order> Orders { get; }
    IRepository<Product> Products { get; }
    Task<int> CompleteAsync();
}
```

---

## Records — Value Semantics & Immutability

```csharp
// Positional record
public record Person(string FirstName, string LastName, int Age);

var alice1 = new Person("Alice", "Smith", 25);
var alice2 = new Person("Alice", "Smith", 25);
Console.WriteLine(alice1 == alice2);  // True! (value-based equality)

// Nondestructive mutation
var olderAlice = alice1 with { Age = 26 };  // alice1 unchanged

// Deconstruction
var (first, last, age) = alice1;
```

### `record struct` (C# 10+)

```csharp
public readonly record struct Point(int X, int Y);
// Stack-allocated, value type, immutable, value equality
```

| Feature | `record` (class) | `record struct` |
|---------|-----------------|----------------|
| Allocation | Heap | Stack |
| Inheritance | ✅ | ❌ |
| `with` expression | ✅ | ✅ |
| Best for | DTOs, API models | Coordinates, small data |

---

## 🧪 Practice Labs

### Lab 1 — Event-Driven Notification System (40 min)

1. `NotificationEventArgs` record with Message, Severity, Timestamp
2. `NotificationService` with `EventHandler<NotificationEventArgs>`
3. Three subscribers: ConsoleNotifier (coloured), FileNotifier, AlertNotifier (Error only)
4. Demonstrate subscribe/unsubscribe

### Lab 2 — Extension Methods (40 min)

1. `StringExtensions`: Truncate, Reverse, WordCount, ToTitleCase
2. `CollectionExtensions`: Median, Mode, ForEach
3. **Bonus:** C# 14 extension property `IsEmpty`

### Lab 3 — Plugin Architecture with Reflection (40 min)

1. `IReportPlugin` interface with `GenerateAsync(ReportConfig)`
2. PdfReportPlugin, CsvReportPlugin implementations
3. `PluginLoader`: scan directory, `Assembly.LoadFrom()`, `Activator.CreateInstance()`
4. **Bonus:** Custom `[PluginAuthor]` attribute read via reflection

---

## 📝 Assignment — Plugin-Based Report Generator

Build a **Plugin-Based Report Generator** combining all advanced concepts:

### Requirements

1. `ReportConfig` record (immutable): Title, Sections, Parameters
2. `IReportPlugin` interface: Name, Format, `GenerateAsync()`
3. `ReportEngine`: discovers plugins via reflection, raises `ProgressChanged` event
4. Extension methods: `ToMarkdownSummary()`, `Validate()` on `ReportConfig`
5. Two subscribers: ConsoleProgressDisplay, ProgressLogFile
6. Custom `[ReportPlugin]` attribute with metadata read via reflection

### Optional Bonus Assignments

1. **Hot-Reload:** `FileSystemWatcher` detects new plugin assemblies at runtime
2. **Singleton PluginManager:** Manages plugin lifecycle
3. **Source Generator:** Replace reflection with compile-time code generation for one plugin

**Submission:** Project folder (excluding `bin/obj`) with README and architecture diagram.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Delegates](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/delegates/) | Delegate types and usage. |
| [Events](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/events/) | Event handling patterns. |
| [Extension Methods](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/extension-methods) | Adding methods to types. |
| [Reflection](https://learn.microsoft.com/en-us/dotnet/fundamentals/reflection/overview) | Runtime type inspection. |
| [Records](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/record) | Value semantics and immutability. |
| [What's New in C# 14](https://learn.microsoft.com/en-us/dotnet/csharp/whats-new/csharp-14) | Extension members, partial events. |
| [Covariance & Contravariance](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/concepts/covariance-contravariance/) | Delegate and generic variance. |

---

## 📌 Key Takeaways

- **Delegates** (`Func<T>`, `Action<T>`) are type-safe method references — foundation of LINQ and events
- **Events** encapsulate delegates: external code can only subscribe/unsubscribe, not invoke
- **Extension methods** add functionality without inheritance; C# 14 extends to properties and operators
- **Reflection** inspects types at runtime — use for plugins, serialization, testing. Consider source generators for performance
- **Design patterns** are a shared vocabulary: Singleton, Factory, Repository, Strategy
- **Records** provide value-based equality, immutability, and `with` expressions — ideal for DTOs

🎉 **Congratulations!** You've completed **Module 6: C# & .NET Fundamentals.**

---

*Next Module: [Module 7 — ASP.NET Core Web API](./39%20-%20ASP.NET%20Core%20Fundamentals%20%26%20Middleware.md)*