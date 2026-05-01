# Lecture 35: Collections, Generics & LINQ

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Choose the right collection: `List<T>`, `Dictionary<K,V>`, `HashSet<T>`, `Queue<T>`, `Stack<T>`
- Understand collection interfaces: `IEnumerable<T>`, `ICollection<T>`, `IList<T>`
- Write LINQ queries in both method (fluent) and query syntax
- Filter, project, sort, group, and aggregate data with LINQ operators
- Use joins (inner, left, right) and set operations
- Understand deferred execution and when to materialise with `ToList()`
- Use .NET 10's new `LeftJoin()` and `RightJoin()` operators

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Arrays and generic collections
- Collection interfaces hierarchy
- LINQ fundamentals: query vs method syntax
- Core operators: Where, Select, OrderBy, GroupBy, aggregations
- Joins, set operations, and .NET 10 LeftJoin/RightJoin
- Deferred execution, `IEnumerable<T>` vs `IQueryable<T>`

### Part 2 — Practice / Lab (90–120 min)

- Query a product list with LINQ
- Master-detail queries with Join
- Search engine with deferred execution

---

## Arrays — The Original Collection

```csharp
int[] numbers = new int[5];                      // 5 zeros
string[] names = { "Alice", "Bob", "Charlie" };
Console.WriteLine(names[^1]);                     // "Charlie" (index from end)
```

**Limitations:** Fixed size, no Add/Remove, expensive to resize.

---

## Generic Collections

### `List<T>` — Dynamic Resizable Array

```csharp
List<string> names = new() { "Alice", "Bob" };
names.Add("Charlie");
names.AddRange(new[] { "Diana", "Eve" });
names.Remove("Bob");
Console.WriteLine(names.Count);        // 4
Console.WriteLine(names.Contains("Diana")); // true
```

| Operation | Complexity |
|-----------|-----------|
| Index access | O(1) |
| Add (end) | O(1) amortised |
| Insert / Remove | O(n) |
| Search | O(n) |

> [!TIP]
> Specify initial capacity when you know the size: `new List<string>(capacity: 100)`. Avoids repeated memory allocations as the internal array doubles.

### `Dictionary<TKey, TValue>` — Key-Value Lookups

```csharp
var employees = new Dictionary<int, string>
{
    [101] = "Alice",
    [102] = "Bob",
    [103] = "Charlie"
};

// Safe lookup — avoids exception
if (employees.TryGetValue(105, out string? value))
    Console.WriteLine(value);
else
    Console.WriteLine("Not found");
```

> [!IMPORTANT]
> Use `TryGetValue` instead of `ContainsKey` + indexer — it's faster (one hash computation instead of two).

### `HashSet<T>` — Unique Elements

```csharp
var tags = new HashSet<string> { "csharp", "dotnet", "api" };
tags.Add("csharp");   // ignored — already exists
tags.IntersectWith(new[] { "api", "web" }); // { "api" }
```

### `Queue<T>` (FIFO) & `Stack<T>` (LIFO)

```csharp
var queue = new Queue<string>();
queue.Enqueue("Task1");
var next = queue.Dequeue();  // "Task1"

var stack = new Stack<int>();
stack.Push(10);
var top = stack.Pop();       // 10
```

---

## Collection Interfaces

```
IEnumerable<T>         — can enumerate (foreach)
    ↑
ICollection<T>         — add, remove, count
    ↑
IList<T>               — index access
IDictionary<K,V>       — key-value mapping
```

**Best practice:** Accept the most general interface you need. Return the most specific type.

```csharp
// ✅ Accept any enumerable
public double GetAverage(IEnumerable<int> numbers) { /* ... */ }

// ✅ Return concrete type
public List<Customer> GetActiveCustomers() { /* ... */ }
```

---

## LINQ — Language Integrated Query

LINQ integrates query capabilities directly into C# with two equivalent syntaxes.

### Method Syntax (Fluent)

```csharp
var results = products
    .Where(p => p.Price > 100)
    .OrderBy(p => p.Name)
    .Select(p => new { p.Name, p.Price });
```

### Query Syntax (SQL-like)

```csharp
var results = from p in products
              where p.Price > 100
              orderby p.Name
              select new { p.Name, p.Price };
```

Both compile to the same IL. Method syntax is more common in modern C#.

---

## Core LINQ Operators

### Filtering — `Where`

```csharp
var expensive = products.Where(p => p.Price > 100);
```

### Projection — `Select` & `SelectMany`

```csharp
var names = products.Select(p => p.Name.ToUpper());
var allOrders = customers.SelectMany(c => c.Orders); // flatten nested
```

### Sorting — `OrderBy`, `ThenBy`

```csharp
var sorted = products
    .OrderBy(p => p.Category)
    .ThenByDescending(p => p.Price)
    .ThenBy(p => p.Name);
```

### Grouping — `GroupBy`

```csharp
var byCategory = products
    .GroupBy(p => p.Category)
    .Select(g => new
    {
        Category = g.Key,
        Count = g.Count(),
        TotalValue = g.Sum(p => p.Price * p.Stock)
    });
```

### Aggregation

| Method | Purpose |
|--------|---------|
| `Count()` | Number of elements |
| `Sum()` | Sum of numeric projection |
| `Average()` | Average |
| `Min()` / `Max()` | Minimum / maximum |
| `Aggregate()` | Custom accumulation (like `reduce`) |

---

## Joins & Set Operations

### Inner Join

```csharp
var orderDetails = orders.Join(customers,
    o => o.CustomerId,
    c => c.Id,
    (o, c) => new { OrderId = o.Id, CustomerName = c.Name, Total = o.Total }
);
```

### `LeftJoin()` & `RightJoin()` — New in .NET 10

Previously, left joins required verbose `GroupJoin` + `SelectMany` workarounds. .NET 10 adds native support:

```csharp
// All customers, even those without orders
var customerOrders = customers.LeftJoin(
    orders,
    c => c.Id,
    o => o.CustomerId,
    (c, o) => new { Customer = c.Name, OrderId = o?.Id, Total = o?.Total }
);
```

### Set Operations

```csharp
var all = list1.Union(list2);         // unique from both
var common = list1.Intersect(list2);  // in both
var diff = list1.Except(list2);       // in list1 only
var unique = list1.Distinct();        // remove duplicates
```

---

## Deferred Execution

> LINQ queries are **not** executed when defined — only when **enumerated**.

```csharp
var query = products.Where(p => p.Price > 100);  // Nothing happens yet

// Execution happens here:
foreach (var p in query) { Console.WriteLine(p.Name); }
// or:
var results = query.ToList();  // Forces immediate execution
```

### Why This Matters

- ✅ Compose queries incrementally without multiple iterations
- ✅ Query sees latest data at enumeration time
- ⚠️ Multiple enumerations execute the query multiple times

> [!WARNING]
> Multiple enumerations can be expensive or produce inconsistent results. **Materialise with `ToList()`** when you need to consume results more than once.

### `IEnumerable<T>` vs `IQueryable<T>`

| Interface | Execution | Best For |
|-----------|-----------|----------|
| `IEnumerable<T>` | In-memory | Lists, arrays |
| `IQueryable<T>` | Translated to SQL | Entity Framework |

---

## 🧪 Practice Labs

### Lab 1 — Query Products with LINQ (40 min)

1. Create `Product` class with Id, Name, Price, Category, Stock
2. Seed 15–20 products across 3 categories
3. Filter: Price > 100, category "Electronics", stock < 50
4. Sort: category ascending, price descending
5. Group by category: count, total value, average price
6. **Bonus:** Use `Aggregate` to compute total inventory value

### Lab 2 — Master-Detail with Join (40 min)

1. Create Customer and Order classes (5 customers, 12 orders)
2. Inner `Join`: all orders with customer names
3. `.LeftJoin()`: all customers including those with zero orders
4. Compare with old `GroupJoin` + `SelectMany` approach
5. Aggregation per customer: total order value

### Lab 3 — Deferred Execution (40 min)

1. Define query, modify source, enumerate — observe latest data
2. Demonstrate multiple enumeration (count + foreach = 2 executions)
3. Fix with `.ToList()` materialisation
4. **Bonus:** Measure performance with `Stopwatch`

---

## 📝 Assignment — Inventory Query System

Build an **Inventory Query System** with complex LINQ queries:

### Requirements

1. **Models:** `record Product(...)` and `record Supplier(...)`
2. **Queries:** GetByPriceRange, GetByCategoryAndStock, GetSorted, GetCategorySummaries, GetSupplierSummaries, JoinProductSupplier, GetSupplierReport (LeftJoin), GetHighValueProducts (top N)
3. **Deferred Execution:** At least one method returns `IEnumerable<T>` without `ToList()`. Comment where materialisation happens
4. **Set Operations:** `GetCommonProducts` using `Intersect`
5. Use both query and method syntax (at least one of each)

### Optional Bonus Assignments

1. **`.LeftJoin()`:** Use for the supplier report showing all suppliers including those with zero products
2. **`Aggregate()`:** Custom CSV generation from product list
3. **Performance:** Benchmark materialising early vs late for large datasets

**Submission:** Project folder (excluding `bin/obj`) with README and sample query outputs.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [C# Collections](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/concepts/collections) | Collection types overview. |
| [LINQ in C#](https://learn.microsoft.com/en-us/dotnet/csharp/linq/) | Official LINQ documentation. |
| [Standard Query Operators](https://learn.microsoft.com/en-us/dotnet/csharp/linq/standard-query-operators/) | Full operator reference. |
| [Generics in .NET](https://learn.microsoft.com/en-us/dotnet/standard/generics/) | Type parameters and constraints. |
| [What's New in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/overview) | LeftJoin, RightJoin, OrderedDictionary. |
| [Deferred Execution](https://learn.microsoft.com/en-us/dotnet/standard/linq/deferred-execution-example) | Lazy evaluation explained. |

---

## 📌 Key Takeaways

- **`List<T>`** for general-purpose; **`Dictionary<K,V>`** for keyed lookups; **`HashSet<T>`** for uniqueness
- Specify **initial capacity** on collections when you know the expected size
- **LINQ** provides declarative querying: filter, project, sort, group, join — all composable
- .NET 10 adds **`LeftJoin()`** and **`RightJoin()`** — dramatically simpler outer joins
- **Deferred execution** means LINQ queries run only when enumerated. Materialise with `ToList()` when consuming multiple times
- **`IQueryable<T>`** translates to SQL (Entity Framework); **`IEnumerable<T>`** runs in memory

---

*Next Lecture: [Lecture 36 — Error Handling, File I/O & Asynchronous C#](./36%20-%20Error%20Handling,%20File%20IO%20%26%20Asynchronous%20C%23.md)*