# Lecture 34: Object-Oriented Programming in C#

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Define classes with fields, properties (auto, init, `field` keyword), and methods
- Overload methods with optional/named parameters and `params`
- Construct objects with default, parameterised, chained, and static constructors
- Apply encapsulation with six access modifiers (`public` through `private`)
- Build inheritance hierarchies with `virtual`, `override`, `abstract`, and `sealed`
- Implement interfaces with implicit/explicit implementation and default methods
- Use C# 14 extension members to add properties and operators to existing types

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Classes & objects: fields, properties, expression-bodied members
- Methods: overloading, optional parameters, named arguments, `params`
- Constructors: default, parameterised, chaining (`this`), static, private
- Encapsulation: six access modifiers
- Inheritance: base/derived classes, `sealed`, `new` vs `override`
- Polymorphism: `virtual`, `override`, `abstract`
- Abstract classes vs interfaces
- C# 14: extension members and the `field` keyword

### Part 2 — Practice / Lab (90–120 min)

- Class hierarchy: Person → Student → GraduateStudent
- Interface-based repository pattern
- Polymorphic shape drawing system

---

## Classes & Objects

A **class** is a blueprint; an **object** is an instance of that blueprint.

```csharp
public class Person
{
    // Fields (private data)
    private string _name;
    private int _age;

    // Property with validation
    public string Name
    {
        get => _name;
        set => _name = value;
    }
    public int Age
    {
        get => _age;
        set
        {
            if (value < 0) throw new ArgumentException("Age cannot be negative");
            _age = value;
        }
    }

    // Auto-implemented property
    public string Email { get; set; }

    // Expression-bodied method
    public string GetGreeting() => $"Hi, I'm {_name}";
}
```

---

## Properties — Modern Patterns

### Auto-Implemented

```csharp
public string Name { get; set; }
```

### Read-Only (set only in constructor)

```csharp
public DateTime CreatedAt { get; }
```

### Init-Only (C# 9+) — immutable after construction

```csharp
public string Name { get; init; }
// Usage: new Person { Name = "Alice" };  // cannot change afterward
```

### Expression-Bodied / Computed

```csharp
public string FullName => $"{FirstName} {LastName}";
public bool IsAdult => Age >= 18;
```

### `field` Keyword (C# 14)

Access the compiler-generated backing field without declaring it explicitly:

```csharp
// Before C# 14
private string _status;
public string Status
{
    get => _status;
    set => _status = value?.Trim() ?? string.Empty;
}

// C# 14 — no explicit backing field needed
public string Status
{
    get => field;
    set => field = value?.Trim() ?? string.Empty;
}
```

---

## Methods — Overloading, Optional & Named Parameters

### Overloading

```csharp
public class Calculator
{
    public int Add(int a, int b) => a + b;
    public double Add(double a, double b) => a + b;
    public int Add(int a, int b, int c) => a + b + c;
}
```

### Optional Parameters & Named Arguments

```csharp
public void PrintOrder(string product, int quantity = 1, string? coupon = null)
{
    Console.WriteLine($"{quantity} x {product}" + (coupon is not null ? $" (coupon: {coupon})" : ""));
}

PrintOrder("Book", coupon: "SAVE10");       // quantity defaults to 1
PrintOrder(quantity: 5, product: "Pen");     // reorder with names
```

### `params` — Variable Arguments

```csharp
public double Average(params int[] values)
    => values.Sum() / (double)values.Length;

Console.WriteLine(Average(1, 2, 3, 4, 5));  // 3
```

---

## Constructors

```csharp
public class Person
{
    public string Name { get; }
    public int Age { get; }

    // Primary constructor
    public Person(string name, int age)
    {
        Name = name;
        Age = age;
    }

    // Chained constructor — delegates to primary
    public Person(string name) : this(name, 0) { }
}
```

### Static Constructor — runs once per class

```csharp
public class Database
{
    public static string ConnectionString { get; }
    static Database() { ConnectionString = LoadConnectionString(); }
}
```

### Private Constructor — Singleton pattern

```csharp
public class Singleton
{
    private static Singleton? _instance;
    private Singleton() { }
    public static Singleton Instance => _instance ??= new Singleton();
}
```

---

## Encapsulation — Access Modifiers

| Modifier | Same Class | Derived | Same Assembly | Anywhere |
|----------|-----------|---------|--------------|----------|
| `public` | ✅ | ✅ | ✅ | ✅ |
| `protected internal` | ✅ | ✅ | ✅ | ❌ |
| `internal` | ✅ | ❌ | ✅ | ❌ |
| `protected` | ✅ | ✅ | ❌ | ❌ |
| `private protected` | ✅ | ✅ (same assembly) | ❌ | ❌ |
| `private` (default) | ✅ | ❌ | ❌ | ❌ |

> [!TIP]
> Default for members is `private`. Default for top-level types is `internal`. Start with the most restrictive access and widen only as needed.

---

## Inheritance

```csharp
public class Animal
{
    public string Name { get; init; }
    public Animal(string name) => Name = name;
    public virtual string MakeSound() => "Some generic sound";
}

public class Dog : Animal
{
    public string Breed { get; }
    public Dog(string name, string breed) : base(name) => Breed = breed;
    public override string MakeSound() => "Woof!";
}

public sealed class Chihuahua : Dog
{
    public Chihuahua(string name) : base(name, "Chihuahua") { }
}
// Cannot inherit from Chihuahua — it's sealed
```

### Rules

- Single inheritance only (one base class)
- Derived classes call `base(...)` to initialise the base constructor
- `sealed` prevents further inheritance
- Structs cannot inherit (but can implement interfaces)

---

## Polymorphism — `virtual`, `override`, `abstract`

```csharp
public abstract class Shape
{
    public string Color { get; set; }
    public abstract double GetArea();       // MUST be overridden
    public abstract double GetPerimeter();  // MUST be overridden
    public string Describe() => $"I am a {Color} shape with area {GetArea():F2}.";
}

public class Circle : Shape
{
    public double Radius { get; set; }
    public override double GetArea() => Math.PI * Radius * Radius;
    public override double GetPerimeter() => 2 * Math.PI * Radius;
}

// Shape s = new Shape();  // ❌ Cannot instantiate abstract class
Shape s = new Circle { Color = "Red", Radius = 5 };
Console.WriteLine(s.Describe());  // Polymorphic call to Circle.GetArea()
```

| Keyword | Purpose |
|---------|---------|
| `virtual` | Base method **can** be overridden |
| `override` | Replaces base implementation (polymorphic) |
| `abstract` | No implementation — **must** be overridden |
| `sealed override` | Override that **cannot** be overridden further |
| `new` | Hides base member (**breaks** polymorphism) |

> [!WARNING]
> Avoid `new` (method hiding) unless you specifically can't modify the base class. Use `override` for proper polymorphic behaviour.

---

## Interfaces

```csharp
public interface ITransaction
{
    decimal Amount { get; }
    DateTime Date { get; }
    void Execute();
    string GetDescription();
}

public class Withdrawal : ITransaction
{
    public decimal Amount { get; }
    public DateTime Date { get; }
    public Withdrawal(decimal amount) { Amount = amount; Date = DateTime.Now; }
    public void Execute() => Console.WriteLine($"Withdrew {Amount:C}");
    public string GetDescription() => $"Withdrawal of {Amount:C} on {Date:d}";
}
```

### Implicit vs Explicit Implementation

```csharp
// Implicit — accessible via class or interface reference
public class Logger : ILogger
{
    public void Log(string msg) => Console.WriteLine(msg);
}

// Explicit — accessible only via interface reference
public class Logger : ILogger
{
    void ILogger.Log(string msg) => Console.WriteLine(msg);
}
```

### Default Interface Methods (C# 8+)

```csharp
public interface ILogger
{
    void Log(string message);                                // Must implement
    void LogWarning(string message) => Log($"⚠️ {message}");  // Default
    void LogError(string message) => Log($"❌ {message}");    // Default
}
```

---

## Abstract Class vs Interface

| Feature | Abstract Class | Interface |
|---------|---------------|-----------|
| Purpose | "Is a" with shared state | "Can do" contract |
| Inheritance | Single | Multiple |
| Fields | ✅ | ❌ |
| Constructors | ✅ | ❌ |
| Default methods | ✅ | ✅ (C# 8+) |
| Static abstract | ✅ | ✅ (C# 11+) |

**Decision:** Use abstract class for shared state; use interface for contracts. Combine both: interface for the contract, abstract class for shared implementation.

---

## C# 14 — Extension Members

Extend existing types with properties, static methods, and operators:

```csharp
public static class EnumerableExtensions
{
    extension(IEnumerable<int> source)
    {
        public bool IsEmpty => !source.Any();     // Extension property
        public int CustomSum() => source.Sum();   // Extension method
    }

    extension(IEnumerable<int>)
    {
        public static IEnumerable<int> operator +(
            IEnumerable<int> left, IEnumerable<int> right) => left.Concat(right);
    }
}

var numbers = Enumerable.Range(1, 10);
Console.WriteLine(numbers.IsEmpty);   // false — property call
var combined = numbers + numbers;     // operator call
```

---

## 🧪 Practice Labs

### Lab 1 — Class Hierarchy: Person → Student → GraduateStudent (40 min)

1. `Person` abstract base: Name (init), Age, `abstract GetDescription()`, `virtual GetGreeting()`
2. `Student`: StudentId, Major, GPA. Override both methods
3. `GraduateStudent`: ThesisTitle, Advisor. Override as needed
4. Polymorphic collection: `List<Person>` — call `GetDescription()` on each
5. **Bonus:** Use C# 14 `field` keyword in a property with validation

### Lab 2 — Interface-Based Repository Pattern (40 min)

1. `IRepository<T>`: Add, GetById, GetAll, Update, Delete
2. `InMemoryRepository<T>` implementation using `List<T>`
3. `IEntity` with `int Id { get; }`
4. Default interface method: `bool Exists(int id)` using `GetById`

### Lab 3 — Polymorphic Shape System (40 min)

1. Abstract `Shape`: Name, Color, `abstract GetArea()`, `abstract GetPerimeter()`
2. Circle, Rectangle, Triangle implementations
3. `IScalable` interface: `void Scale(double factor)`
4. `List<Shape>` with polymorphic dispatch
5. **Bonus:** C# 14 extension property `Diameter` on `Circle`

---

## 📝 Assignment — Banking System

Build a **Banking System** with full OOP:

### Requirements

1. `ITransaction` interface: TransactionId, Amount, Date, GetSummary()
2. `Account` abstract class: AccountNumber, Owner, Balance (protected), Deposit, `abstract CalculateInterest()`
3. **SavingsAccount** — interest = balance × rate
4. **CheckingAccount** — overdraft limit, override Withdraw
5. **InvestmentAccount** — early withdrawal fee
6. Polymorphic `List<Account>` calling `CalculateInterest()` and `Withdraw()`
7. Transaction history: `IEnumerable<ITransaction>`

### Optional Bonus Assignments

1. **`field` keyword:** Use in at least one property with validation
2. **Default interface method:** `bool IsLargeTransaction()` on `ITransaction`
3. **Class Diagram:** Include ASCII art or image showing the hierarchy

**Submission:** Project folder (excluding `bin/obj`) with README and class diagram.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [C# OOP Tutorial](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/tutorials/oop/) | Official OOP walkthrough. |
| [Object-Oriented Overview](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/) | Encapsulation, inheritance, polymorphism. |
| [Abstract Keyword](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/abstract) | Abstract classes and methods. |
| [Interface Keyword](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/interface) | Interface declaration and implementation. |
| [What's New in C# 14](https://learn.microsoft.com/en-us/dotnet/csharp/whats-new/csharp-14) | Extension members, `field` keyword. |
| [Access Modifiers](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/access-modifiers) | All six modifier levels. |
| [Records](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/record) | Value semantics and immutability. |

---

## 📌 Key Takeaways

- **Classes** are blueprints; **objects** are instances. Everything belongs to a class in C#
- **Properties** (not fields) are the idiomatic way to expose data — use `get/set/init`
- C# 14's **`field` keyword** eliminates explicit backing fields for validated properties
- **Single inheritance** only — use interfaces for multiple contracts
- **`virtual/override`** enables polymorphic dispatch; **`abstract`** forces implementation
- **Abstract classes** share state; **interfaces** define contracts. Combine both for maximum flexibility
- C# 14 **extension members** add properties and operators to types you don't own

---

*Next Lecture: [Lecture 35 — Collections, Generics & LINQ](./35%20-%20Collections,%20Generics%20%26%20LINQ.md)*