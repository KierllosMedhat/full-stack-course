# Lecture 41: Entity Framework Core with Web API

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Integrate EF Core 10 with ASP.NET Core via `AddDbContext` and DI
- Implement the Repository pattern for testability and query encapsulation
- Coordinate multi-table operations with the Unit of Work pattern
- Design DTOs to avoid circular references and over-posting vulnerabilities
- Map entities to DTOs with AutoMapper and optimise with `ProjectTo<>`
- Implement offset-based pagination with `PagedResponse<T>` and `X-Pagination` headers
- Seed databases with `HasData` (migrations) and `UseSeeding` (EF Core 9+)

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- `AddDbContext` registration, connection strings, `EnableRetryOnFailure`
- Repository Pattern: `IRepository<T>` and `EfCoreRepository<T>`
- Unit of Work: shared DbContext, atomic `CompleteAsync()`
- DTOs: preventing circular references, over-posting, API contract stability
- AutoMapper: profiles, `IMapper`, `ProjectTo<>` for database-side projections
- Pagination: Skip/Take, `PagedResponse<T>`, `X-Pagination` headers
- Seeding: `HasData` vs `UseSeeding`/`UseAsyncSeeding`

### Part 2 — Practice / Lab (90–120 min)

- Refactor Product API to Repository + UoW
- AutoMapper with DTOs and ProjectTo
- Paginated list endpoint

---

## Integrating EF Core with ASP.NET Core

```csharp
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection"),
        sql => sql.EnableRetryOnFailure(3)));
```

- **Scoped lifetime** (default) — one instance per HTTP request
- **`EnableRetryOnFailure`** — automatic retry for transient SQL errors
- **Never** hardcode connection strings — use `appsettings.json` + User Secrets

> [!WARNING]
> `DbContext` is **NOT thread-safe**. Never register as Singleton. Scoped is the correct lifetime.

---

## Repository Pattern

```csharp
public interface IRepository<T> where T : class
{
    Task<T?> GetByIdAsync(int id, CancellationToken ct = default);
    Task<IReadOnlyList<T>> GetAllAsync(CancellationToken ct = default);
    Task<T> AddAsync(T entity, CancellationToken ct = default);
    Task UpdateAsync(T entity, CancellationToken ct = default);
    Task DeleteAsync(T entity, CancellationToken ct = default);
}

public class EfCoreRepository<T> : IRepository<T> where T : class
{
    protected readonly AppDbContext _context;
    protected readonly DbSet<T> _dbSet;

    public EfCoreRepository(AppDbContext context)
    {
        _context = context;
        _dbSet = context.Set<T>();
    }

    public async Task<T?> GetByIdAsync(int id, CancellationToken ct = default)
        => await _dbSet.FindAsync(id, ct);

    public async Task<IReadOnlyList<T>> GetAllAsync(CancellationToken ct = default)
        => await _dbSet.AsNoTracking().ToListAsync(ct);

    public async Task<T> AddAsync(T entity, CancellationToken ct = default)
    {
        await _dbSet.AddAsync(entity, ct);
        return entity;
    }

    public Task UpdateAsync(T entity, CancellationToken ct = default)
    {
        _dbSet.Update(entity);
        return Task.CompletedTask;
    }

    public Task DeleteAsync(T entity, CancellationToken ct = default)
    {
        _dbSet.Remove(entity);
        return Task.CompletedTask;
    }
}
```

> [!TIP]
> Use `AsNoTracking()` for all read-only queries — it skips change tracking snapshots, reducing memory and CPU usage significantly for list endpoints.

---

## Unit of Work Pattern

```csharp
public interface IUnitOfWork : IDisposable
{
    IRepository<Product> Products { get; }
    IRepository<Order> Orders { get; }
    IRepository<OrderItem> OrderItems { get; }
    Task<int> CompleteAsync(CancellationToken ct = default);
}

public class UnitOfWork : IUnitOfWork
{
    private readonly AppDbContext _context;
    public UnitOfWork(AppDbContext context) => _context = context;

    public IRepository<Product> Products => _products ??= new EfCoreRepository<Product>(_context);
    public IRepository<Order> Orders => _orders ??= new EfCoreRepository<Order>(_context);
    public IRepository<OrderItem> OrderItems => _orderItems ??= new EfCoreRepository<OrderItem>(_context);

    public async Task<int> CompleteAsync(CancellationToken ct = default)
        => await _context.SaveChangesAsync(ct);

    public void Dispose() => _context.Dispose();

    private IRepository<Product>? _products;
    private IRepository<Order>? _orders;
    private IRepository<OrderItem>? _orderItems;
}

// Registration
builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();
```

> [!IMPORTANT]
> **Never** call `SaveChanges` inside repository methods. Only the Unit of Work calls `SaveChanges` — ensuring all changes commit as a single atomic transaction.

---

## DTOs — Data Transfer Objects

```csharp
// ❌ DON'T expose entities directly (circular references, over-posting)
// ✅ DO use dedicated DTOs

public record OrderDto(
    int Id,
    string CustomerName,    // Flattened from Customer.Name
    DateTime OrderDate,
    decimal Total,
    List<OrderItemDto> Items
);

public record CreateOrderRequest(
    [Required] int CustomerId,
    [Required, MinLength(1)] List<CreateOrderItemRequest> Items
);
```

**Benefits:** No circular references, prevents over-posting attacks, API stability, clean flattening.

---

## AutoMapper — Eliminating Mapping Boilerplate

```csharp
public class OrderMappingProfile : Profile
{
    public OrderMappingProfile()
    {
        CreateMap<Order, OrderDto>()
            .ForMember(d => d.CustomerName, o => o.MapFrom(s => s.Customer.Name))
            .ForMember(d => d.Total, o => o.MapFrom(s => s.Items.Sum(i => i.Quantity * i.UnitPrice)));

        CreateMap<CreateOrderRequest, Order>();
    }
}

// Registration
builder.Services.AddAutoMapper(typeof(OrderMappingProfile).Assembly);
```

### `ProjectTo<>` — Database-Side Projection

```csharp
// ✅ Only selects DTO columns in SQL
var orders = await _context.Orders
    .ProjectTo<OrderDto>(_mapper.ConfigurationProvider)
    .ToListAsync();

// ❌ Map() loads entire entity graph, then maps in memory
var orders = _mapper.Map<List<OrderDto>>(await _context.Orders.Include(o => o.Customer).ToListAsync());
```

---

## Pagination — `PagedResponse<T>`

```csharp
public class PagedResponse<T>
{
    public List<T> Items { get; }
    public int Page { get; }
    public int PageSize { get; }
    public int TotalCount { get; }
    public int TotalPages => (int)Math.Ceiling(TotalCount / (double)PageSize);
    public bool HasNextPage => Page < TotalPages;
    public bool HasPreviousPage => Page > 1;

    public PagedResponse(List<T> items, int page, int pageSize, int totalCount)
    { Items = items; Page = page; PageSize = pageSize; TotalCount = totalCount; }
}
```

### Controller with X-Pagination Header

```csharp
[HttpGet]
public async Task<ActionResult<PagedResponse<ProductDto>>> GetProducts(
    [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
{
    var result = await _service.GetPagedAsync(page, pageSize);
    Response.Headers["X-Pagination"] = JsonSerializer.Serialize(new
    {
        result.TotalCount, result.PageSize, result.Page,
        result.TotalPages, result.HasNextPage, result.HasPreviousPage
    });
    return Ok(result);
}
```

---

## Database Seeding

### `HasData` — Migration-Based (reference data)

```csharp
modelBuilder.Entity<Category>().HasData(
    new Category { Id = 1, Name = "Electronics" },
    new Category { Id = 2, Name = "Clothing" }
);
```

### `UseSeeding` — Startup-Based (EF Core 9+)

```csharp
options.UseSeeding((context, _) =>
{
    if (!context.Set<Blog>().Any())
    {
        context.Set<Blog>().Add(new Blog { Url = "http://sample.com" });
        context.SaveChanges();
    }
});
```

---

## 🧪 Practice Labs

### Lab 1 — Repository + Unit of Work (50 min)

1. Install EF Core, create `AppDbContext`
2. Implement `IRepository<T>` and `EfCoreRepository<T>`
3. Create `IUnitOfWork` with `CompleteAsync()`
4. Refactor controller from in-memory to EF Core
5. Run migrations and test persistence

### Lab 2 — AutoMapper with DTOs (40 min)

1. Install AutoMapper, create mapping profiles
2. Return DTOs instead of entities
3. Use `ProjectTo<>` for list queries — verify SQL in logs

### Lab 3 — Pagination (30 min)

1. Create `PagedResponse<T>` wrapper
2. Add `page` and `pageSize` query parameters
3. Return `X-Pagination` header
4. Test edge cases: page 999, pageSize 0

---

## 📝 Assignment — Order Management API

Build an **Order Management API** with EF Core 10:

### Requirements

1. **Entities:** Customer, Product, Order, OrderItem (with relationships)
2. **DTOs:** OrderDto, OrderItemDto, CreateOrderRequest
3. **Repository + UoW:** Generic `IRepository<T>`, `IUnitOfWork` with `CompleteAsync()`
4. **AutoMapper:** Profiles for all mappings, `ProjectTo<>` for lists
5. **Pagination:** `PagedResponse<T>` with `X-Pagination` headers
6. **Seeding:** Categories with `HasData`, sample data with `UseSeeding`
7. **Health Check:** `AddDbContextCheck` on `/health/ready`

### Optional Bonus Assignments

1. **Keyset Pagination:** Cursor-based alternative for large datasets
2. **Specification Pattern:** Encapsulate query criteria in specification objects
3. **Audit Trail:** Override `SaveChangesAsync` to log entity changes

**Submission:** Project folder with README and architecture diagram.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [EF Core with ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/data/ef-mvc/intro) | Integration tutorial. |
| [EF Core Documentation](https://learn.microsoft.com/en-us/ef/core/) | Full EF Core reference. |
| [AutoMapper Docs](https://docs.automapper.org/) | Configuration and profiles. |
| [Health Checks](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/health-checks?view=aspnetcore-10.0) | Health check endpoints. |

---

## 📌 Key Takeaways

- **`AddDbContext`** registers EF Core with Scoped lifetime (one per request)
- **Repository pattern** abstracts data access for testability and query encapsulation
- **Unit of Work** coordinates multiple repos — only UoW calls `SaveChanges`
- **DTOs** prevent circular references, over-posting, and decouple API contracts from entities
- **`ProjectTo<>`** translates mappings to SQL — only selects DTO columns
- **`PagedResponse<T>`** with `X-Pagination` headers is the standard pagination pattern
- **`HasData`** for reference data in migrations; **`UseSeeding`** for flexible startup data

---

*Next Lecture: [Lecture 42 — Authentication & Authorization in ASP.NET Core](./42%20-%20Authentication%20%26%20Authorization%20in%20ASP.NET%20Core%2010.md)*