# Lecture 45: Advanced API Patterns — CQRS, MediatR & Caching

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Apply the CQRS pattern to separate read and write models
- Use MediatR to decouple controllers from handlers via the mediator pattern
- Build cross-cutting pipeline behaviours: validation, logging, transactions
- Integrate FluentValidation with MediatR for centralised request validation
- Implement `HybridCache` with L1 (memory) + L2 (Redis), stampede protection, and tag-based invalidation
- Configure rate limiting with fixed window, token bucket, and multi-tenant partitioning

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- CQRS: separating commands (writes) from queries (reads)
- MediatR: `IRequest<T>`, `IRequestHandler`, `IPipelineBehavior`
- Pipeline behaviours: validation, logging, transactions
- FluentValidation: `AbstractValidator<T>`, `ValidationBehavior`
- Caching: `IMemoryCache` → `IDistributedCache` → `HybridCache` (modern)
- Rate limiting: fixed window, sliding window, token bucket, concurrency

### Part 2 — Practice / Lab (90–120 min)

- Refactor API to CQRS with MediatR
- Add FluentValidation pipeline
- Implement HybridCache for reads

---

## CQRS — Command Query Responsibility Segregation

```
Traditional CRUD:
Controller → Service → Repository → Database
(One model for reads AND writes)

CQRS:
Command → Command Handler → Domain Logic → Write DB
Query   → Query Handler   → Read Model   → Read DB / Cache
```

| Concept | Purpose | Returns |
|---------|---------|---------|
| **Command** | Intent to change state (Create, Update, Delete) | `Unit` (void) or created ID |
| **Query** | Request for data (Get, Search, List) | The requested data |

### Why CQRS?

- Reads happen **100:1 or 1000:1** compared to writes
- Reads need **performance** (denormalised, cached) — queries use `AsNoTracking()`
- Writes need **validation and business rules** — commands enforce invariants
- Each handler does **exactly one thing** — simpler, testable, composable

> [!TIP]
> You don't need separate databases to start. CQRS is a **code-level** pattern. Use the same database but separate handlers for reads and writes.

---

## MediatR — The Mediator Pattern

```bash
dotnet add package MediatR
```

### Commands and Queries

```csharp
// Command — returns the ID of the created resource
public record CreateProductCommand(string Name, decimal Price, string Category) : IRequest<int>;

// Query — returns the requested data
public record GetProductsQuery(string? Category, int Page = 1, int PageSize = 10)
    : IRequest<PagedResponse<ProductDto>>;
```

### Handlers

```csharp
public class CreateProductCommandHandler : IRequestHandler<CreateProductCommand, int>
{
    private readonly AppDbContext _db;
    public CreateProductCommandHandler(AppDbContext db) => _db = db;

    public async Task<int> Handle(CreateProductCommand request, CancellationToken ct)
    {
        var product = new Product
        {
            Name = request.Name, Price = request.Price, Category = request.Category
        };
        _db.Products.Add(product);
        await _db.SaveChangesAsync(ct);
        return product.Id;
    }
}

public class GetProductsQueryHandler : IRequestHandler<GetProductsQuery, PagedResponse<ProductDto>>
{
    private readonly AppDbContext _db;
    private readonly IMapper _mapper;

    public GetProductsQueryHandler(AppDbContext db, IMapper mapper) { _db = db; _mapper = mapper; }

    public async Task<PagedResponse<ProductDto>> Handle(GetProductsQuery request, CancellationToken ct)
    {
        var query = _db.Products.AsNoTracking();
        if (request.Category is not null)
            query = query.Where(p => p.Category == request.Category);
        var total = await query.CountAsync(ct);
        var items = await query
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ProjectTo<ProductDto>(_mapper.ConfigurationProvider)
            .ToListAsync(ct);
        return new PagedResponse<ProductDto>(items, request.Page, request.PageSize, total);
    }
}
```

### Razor-Thin Controller

```csharp
[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly IMediator _mediator;
    public ProductsController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    public async Task<ActionResult<PagedResponse<ProductDto>>> GetProducts(
        [FromQuery] GetProductsQuery query)
        => Ok(await _mediator.Send(query));

    [HttpPost]
    public async Task<ActionResult<int>> Create([FromBody] CreateProductCommand command)
    {
        var id = await _mediator.Send(command);
        return CreatedAtAction(nameof(GetProducts), new { id }, id);
    }
}
```

```csharp
// Registration
builder.Services.AddMediatR(cfg =>
    cfg.RegisterServicesFromAssembly(typeof(Program).Assembly));
```

---

## Pipeline Behaviours — Cross-Cutting Concerns

```csharp
public class LoggingBehavior<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
    where TRequest : notnull
{
    private readonly ILogger<LoggingBehavior<TRequest, TResponse>> _logger;

    public LoggingBehavior(ILogger<LoggingBehavior<TRequest, TResponse>> logger) => _logger = logger;

    public async Task<TResponse> Handle(TRequest request,
        RequestHandlerDelegate<TResponse> next, CancellationToken ct)
    {
        var requestName = typeof(TRequest).Name;
        _logger.LogInformation("Handling {RequestName}: {@Request}", requestName, request);

        var sw = Stopwatch.StartNew();
        var response = await next();
        sw.Stop();

        _logger.LogInformation("Handled {RequestName} in {ElapsedMs}ms",
            requestName, sw.ElapsedMilliseconds);
        return response;
    }
}
```

### Registration Order (first = outermost wrapper)

```csharp
builder.Services.AddMediatR(cfg =>
{
    cfg.RegisterServicesFromAssembly(typeof(Program).Assembly);
    cfg.AddOpenBehavior(typeof(ValidationBehavior<,>));   // 1st: Validate
    cfg.AddOpenBehavior(typeof(LoggingBehavior<,>));       // 2nd: Log
    cfg.AddOpenBehavior(typeof(TransactionBehavior<,>));   // 3rd: Transaction
});
```

---

## FluentValidation with MediatR

```bash
dotnet add package FluentValidation
dotnet add package FluentValidation.DependencyInjectionExtensions
```

### Validator

```csharp
public class CreateProductCommandValidator : AbstractValidator<CreateProductCommand>
{
    public CreateProductCommandValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Product name is required")
            .MaximumLength(200);

        RuleFor(x => x.Price)
            .GreaterThan(0).WithMessage("Price must be greater than zero")
            .LessThan(1_000_000);

        RuleFor(x => x.Category)
            .NotEmpty()
            .Must(c => new[] { "Electronics", "Clothing", "Books", "Food" }.Contains(c))
            .WithMessage("Category must be one of: Electronics, Clothing, Books, Food");
    }
}
```

### Validation Pipeline Behaviour

```csharp
public class ValidationBehavior<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
    where TRequest : notnull
{
    private readonly IEnumerable<IValidator<TRequest>> _validators;

    public ValidationBehavior(IEnumerable<IValidator<TRequest>> validators) => _validators = validators;

    public async Task<TResponse> Handle(TRequest request,
        RequestHandlerDelegate<TResponse> next, CancellationToken ct)
    {
        if (!_validators.Any()) return await next();

        var context = new ValidationContext<TRequest>(request);
        var failures = (await Task.WhenAll(
                _validators.Select(v => v.ValidateAsync(context, ct))))
            .SelectMany(r => r.Errors)
            .Where(f => f is not null)
            .ToList();

        if (failures.Count != 0)
            throw new ValidationException(failures);

        return await next();
    }
}

// Registration
builder.Services.AddValidatorsFromAssembly(typeof(Program).Assembly);
```

---

## HybridCache — Modern Caching (.NET 10)

```bash
dotnet add package Microsoft.Extensions.Caching.Hybrid
```

```csharp
// Registration
builder.Services.AddStackExchangeRedisCache(options =>
    options.Configuration = builder.Configuration.GetConnectionString("Redis"));
builder.Services.AddHybridCache(); // Picks up Redis as L2 automatically
```

### `GetOrCreateAsync` — The Workhorse API

```csharp
public class ProductService
{
    private readonly HybridCache _cache;
    private readonly AppDbContext _db;

    public ProductService(HybridCache cache, AppDbContext db) { _cache = cache; _db = db; }

    public async Task<ProductDto?> GetProductAsync(int id, CancellationToken ct = default)
    {
        return await _cache.GetOrCreateAsync(
            $"product:{id}",
            async token =>
            {
                var product = await _db.Products.AsNoTracking()
                    .FirstOrDefaultAsync(p => p.Id == id, token);
                return product is null ? null : new ProductDto(product.Id, product.Name, product.Price);
            },
            new HybridCacheEntryOptions
            {
                Expiration = TimeSpan.FromMinutes(5),
                LocalCacheExpiration = TimeSpan.FromMinutes(2)
            },
            tags: ["products"],
            cancellationToken: ct
        );
    }

    public async Task InvalidateProductCacheAsync()
    {
        await _cache.RemoveByTagAsync("products");   // Invalidate all product entries
    }
}
```

### HybridCache vs. Manual Caching

| Feature | Manual (`IDistributedCache`) | HybridCache |
|---------|------------------------------|-------------|
| Serialization | Manual | Automatic |
| L1 + L2 sync | Manual | Automatic |
| Stampede protection | Must implement locking | Built-in (only 1 caller hits DB) |
| Tag-based invalidation | Not available | `RemoveByTagAsync("products")` |

---

## Rate Limiting

```csharp
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

    options.AddFixedWindowLimiter("Fixed", opt =>
    {
        opt.PermitLimit = 100;
        opt.Window = TimeSpan.FromMinutes(1);
        opt.QueueLimit = 0;
    });
});

app.UseRateLimiter();
```

### Multi-Tenant Partitioning

```csharp
options.AddPolicy("TenantBasedLimiter", httpContext =>
{
    var tenantId = httpContext.Request.Headers["X-Tenant-ID"].ToString();
    if (string.IsNullOrEmpty(tenantId)) tenantId = "anonymous";

    return RateLimitPartition.GetFixedWindowLimiter(
        partitionKey: tenantId,
        factory: _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = 100,
            Window = TimeSpan.FromMinutes(1),
            QueueLimit = 0
        });
});
```

### Applying to Endpoints

```csharp
[EnableRateLimiting("Fixed")]
[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase { ... }

[DisableRateLimiting]   // Override for specific actions
[HttpGet("public")]
public ActionResult GetPublic() { ... }
```

---

## 🧪 Practice Labs

### Lab 1 — Refactor to CQRS with MediatR (45 min)

1. Install MediatR, create command/query records
2. Create handler classes for each operation
3. Refactor controller to inject `IMediator` and call `Send()`
4. Register MediatR in `Program.cs`
5. Verify all endpoints work — controller should have zero business logic

### Lab 2 — FluentValidation Pipeline (40 min)

1. Install FluentValidation, create validators for commands
2. Implement `ValidationBehavior<TRequest, TResponse>`
3. Implement `LoggingBehavior<TRequest, TResponse>`
4. Register behaviours in correct order (validation first)
5. Test: invalid request → 400 (handler never called); valid → success

### Lab 3 — HybridCache (35 min)

1. Install `Microsoft.Extensions.Caching.Hybrid`
2. Add `builder.Services.AddHybridCache()`
3. Refactor query handlers to use `GetOrCreateAsync` with tags
4. Invalidate cache in create/update/delete handlers with `RemoveByTagAsync`
5. **Bonus:** Add rate limiting (20 requests/minute) — test 429 response

---

## 📝 Assignment — High-Performance Product API

Build a **High-Performance Product API** with CQRS, caching, and rate limiting:

### Requirements

1. **CQRS with MediatR:** All operations as commands/queries, razor-thin controllers
2. **FluentValidation:** `ValidationBehavior` first, `LoggingBehavior` second
3. **HybridCache:** All GET endpoints cached with tags, invalidated on mutations, stampede protection
4. **Rate Limiting:** Global 100 req/min per client, token bucket for POST endpoints
5. **Pipeline:** Validation → Logging → Handler → Cache/DB

### Optional Bonus Assignments

1. **`CachingBehavior`:** Auto-cache queries implementing `ICacheableQuery` interface
2. **Cache Warming:** `BackgroundService` pre-populating cache on startup
3. **Redis Health Check:** `/health/ready` includes Redis connectivity check

**Submission:** Project folder with README including architecture diagram and request flow.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [MediatR GitHub](https://github.com/jbogard/MediatR) | Library documentation. |
| [FluentValidation Docs](https://docs.fluentvalidation.net/) | Validation rules reference. |
| [HybridCache](https://learn.microsoft.com/en-us/aspnet/core/performance/caching/hybrid?view=aspnetcore-10.0) | Modern caching API. |
| [Rate Limiting](https://learn.microsoft.com/en-us/aspnet/core/performance/rate-limit?view=aspnetcore-10.0) | Built-in rate limiting. |
| [Caching Overview](https://learn.microsoft.com/en-us/aspnet/core/performance/caching/overview?view=aspnetcore-10.0) | Caching strategies. |

---

## 📌 Key Takeaways

- **CQRS** separates reads (optimised for speed) from writes (optimised for correctness)
- **MediatR** decouples controllers from handlers — controllers only call `_mediator.Send()`
- **Pipeline behaviours** add validation, logging, and caching without modifying handlers
- **FluentValidation** provides testable, composable, declarative validation rules
- **HybridCache** replaces manual caching with stampede protection and tag-based invalidation
- **Rate limiting** protects APIs from abuse — partition by tenant for fair resource allocation

---

*Next Lecture: [Lecture 46 — Testing, CI/CD & Cloud Deployment](./46%20-%20Testing,%20CI%20CD%20%26%20Cloud%20Deployment.md)*