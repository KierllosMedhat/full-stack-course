# Lecture 43: Global Error Handling, Logging & API Versioning

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Implement global exception handling with `IExceptionHandler` and ProblemDetails (RFC 9457)
- Use `ILogger<T>` with structured logging and understand log levels
- Configure Serilog with multiple sinks: Console, File, Seq
- Set up API versioning with Asp.Versioning (URL path, query string, header)
- Generate versioned Swagger/OpenAPI documentation with Swashbuckle v10
- Create health check endpoints for liveness and readiness probes

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Global exception handling evolution: try/catch → middleware → `IExceptionHandler`
- ProblemDetails: RFC 9457 standardised error responses
- Logging: `ILogger<T>`, log levels, structured logging philosophy
- Serilog: setup, sinks, enrichers, `UseSerilogRequestLogging`
- API versioning: URL path, query string, header strategies
- Asp.Versioning v10: `[ApiVersion]`, `UrlSegmentApiVersionReader`
- Swagger/OpenAPI: Swashbuckle v10, versioned documents
- Health checks: liveness, readiness, custom checks

### Part 2 — Practice / Lab (90–120 min)

- Global error handling with `IExceptionHandler` and ProblemDetails
- Serilog with Console and File sinks
- API versioning with Swagger documentation

---

## Global Exception Handling — `IExceptionHandler`

### The Evolution

| Level | Approach | Problem |
|-------|----------|---------|
| 1 | try/catch in every action | Repetitive, inconsistent |
| 2 | `UseExceptionHandler("/error")` | Centralised but limited |
| 3 | Custom middleware | Full control but monolithic |
| **4** | **`IExceptionHandler` (.NET 8+)** | **Composable, testable, modern** |

### Custom Exception Types

```csharp
public class NotFoundException : Exception
{
    public string ResourceName { get; }
    public NotFoundException(string resource, object key)
        : base($"{resource} with key '{key}' was not found.")
        => ResourceName = resource;
}

public class BusinessRuleException : Exception
{
    public BusinessRuleException(string message) : base(message) { }
}
```

### Global Exception Handler

```csharp
public class GlobalExceptionHandler : IExceptionHandler
{
    private readonly ILogger<GlobalExceptionHandler> _logger;
    private readonly IWebHostEnvironment _env;

    public GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger, IWebHostEnvironment env)
    {
        _logger = logger;
        _env = env;
    }

    public async ValueTask<bool> TryHandleAsync(
        HttpContext context, Exception exception, CancellationToken ct)
    {
        var traceId = context.TraceIdentifier;

        var (statusCode, title, detail) = exception switch
        {
            NotFoundException ex     => (404, "Resource Not Found", ex.Message),
            BusinessRuleException ex => (400, "Business Rule Violation", ex.Message),
            UnauthorizedAccessException => (403, "Access Denied", "Insufficient permissions."),
            _                        => (500, "Internal Server Error", "An unexpected error occurred.")
        };

        if (statusCode >= 500)
            _logger.LogError(exception, "Unhandled exception. TraceId: {TraceId}", traceId);
        else
            _logger.LogWarning("{ExceptionType}: {Message}. TraceId: {TraceId}",
                exception.GetType().Name, exception.Message, traceId);

        var problem = new ProblemDetails
        {
            Type = $"https://httpstatuses.com/{statusCode}",
            Title = title,
            Status = statusCode,
            Detail = _env.IsDevelopment() ? exception.ToString() : detail,
            Instance = context.Request.Path
        };
        problem.Extensions["traceId"] = traceId;

        context.Response.StatusCode = statusCode;
        context.Response.ContentType = "application/problem+json";
        await context.Response.WriteAsJsonAsync(problem, ct);

        return true;
    }
}

// Registration
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();
app.UseExceptionHandler();
```

> [!IMPORTANT]
> Log at **Error** level for 500s (requires investigation), **Warning** for 400s (client issues). Include `traceId` for correlation across distributed systems.

---

## Logging — `ILogger<T>` & Structured Logging

```csharp
public class ProductsController : ControllerBase
{
    private readonly ILogger<ProductsController> _logger;

    public ProductsController(ILogger<ProductsController> logger) => _logger = logger;

    [HttpGet("{id}")]
    public ActionResult<Product> GetById(int id)
    {
        _logger.LogInformation("Fetching product {ProductId}", id);
        // ...
    }
}
```

### Log Levels (increasing severity)

| Level | When to Use |
|-------|-------------|
| **Trace** | Very detailed debugging — dev only |
| **Debug** | Useful during development |
| **Information** | Normal application flow |
| **Warning** | Unexpected events that don't stop the app |
| **Error** | Errors preventing an operation |
| **Critical** | Catastrophic failures requiring immediate action |

### Structured vs. Unstructured

```csharp
// ❌ Unstructured — hard to query
_logger.LogInformation($"User {user.Email} logged in at {DateTime.UtcNow}");

// ✅ Structured — properties captured as key-value pairs
_logger.LogInformation("User {Email} logged in at {LoginTime}", user.Email, DateTime.UtcNow);
```

---

## Serilog — Structured Logging for Production

```bash
dotnet add package Serilog.AspNetCore
dotnet add package Serilog.Sinks.Console
dotnet add package Serilog.Sinks.File
dotnet add package Serilog.Enrichers.Environment
```

```csharp
using Serilog;

Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Debug()
    .MinimumLevel.Override("Microsoft.AspNetCore", Serilog.Events.LogEventLevel.Warning)
    .Enrich.FromLogContext()
    .Enrich.WithMachineName()
    .Enrich.WithThreadId()
    .WriteTo.Console(outputTemplate:
        "[{Timestamp:HH:mm:ss} {Level:u3}] {Message:lj} {Properties:j}{NewLine}{Exception}")
    .WriteTo.File("logs/api-.log",
        rollingInterval: RollingInterval.Day,
        retainedFileCountLimit: 30)
    .CreateLogger();

try
{
    Log.Information("Starting web application");
    var builder = WebApplication.CreateBuilder(args);
    builder.Services.AddSerilog();
    // ... rest of configuration
}
catch (Exception ex) { Log.Fatal(ex, "Application terminated unexpectedly"); }
finally { Log.CloseAndFlush(); }
```

| Concept | Purpose |
|---------|---------|
| **Sink** | Destination for log events (Console, File, Seq, Elasticsearch) |
| **Enricher** | Adds properties to every log event (machine name, thread ID) |
| **Filter** | Controls which events reach which sinks |

---

## API Versioning with Asp.Versioning

```bash
dotnet add package Asp.Versioning.Mvc
dotnet add package Asp.Versioning.Mvc.ApiExplorer
```

```csharp
// Program.cs
builder.Services.AddApiVersioning(options =>
{
    options.DefaultApiVersion = new ApiVersion(1, 0);
    options.AssumeDefaultVersionWhenUnspecified = true;
    options.ReportApiVersions = true;
    options.ApiVersionReader = new UrlSegmentApiVersionReader();
}).AddMvc();
```

### Versioned Controllers

```csharp
[ApiController]
[Route("api/v{version:apiVersion}/users")]
[ApiVersion("1.0")]
public class UsersV1Controller : ControllerBase
{
    [HttpGet]
    public ActionResult<UserV1[]> Get() => Ok(new[] { new UserV1(1, "John Doe") });
}

[ApiController]
[Route("api/v{version:apiVersion}/users")]
[ApiVersion("2.0")]
public class UsersV2Controller : ControllerBase
{
    [HttpGet]
    public ActionResult<UserV2[]> Get() => Ok(new[] { new UserV2(1, "John Doe", new DateOnly(1990, 1, 1)) });
}

public record UserV1(int Id, string Name);
public record UserV2(int Id, string Name, DateOnly BirthDate);
```

### Deprecation

```csharp
[ApiVersion("1.0", Deprecated = true)]  // Adds api-deprecated-versions header
```

### What to Version

- ✅ Breaking changes (removing fields, changing types)
- ✅ Behavioural changes (different validation rules)
- ❌ Additive changes (new endpoints, new optional fields) — backward compatible
- ❌ Bug fixes — apply to all versions

---

## Swagger with Versioned Docs

```csharp
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo { Title = "My API V1", Version = "v1" });
    options.SwaggerDoc("v2", new OpenApiInfo { Title = "My API V2", Version = "v2" });

    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme.",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer"
    });
});

app.UseSwagger();
app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint("/swagger/v1/swagger.json", "API V1");
    options.SwaggerEndpoint("/swagger/v2/swagger.json", "API V2");
});
```

---

## Health Checks

```csharp
builder.Services.AddHealthChecks()
    .AddSqlServer(
        connectionString: builder.Configuration.GetConnectionString("DefaultConnection")!,
        name: "SQL Server",
        tags: ["database", "ready"]);

app.MapHealthChecks("/health/live", new HealthCheckOptions
{
    Predicate = _ => false   // Liveness: just check the process
});

app.MapHealthChecks("/health/ready", new HealthCheckOptions
{
    Predicate = _ => true,   // Readiness: check all registered checks
    ResponseWriter = async (context, report) =>
    {
        context.Response.ContentType = "application/json";
        await context.Response.WriteAsJsonAsync(new
        {
            Status = report.Status.ToString(),
            Checks = report.Entries.Select(e => new
            {
                Name = e.Key,
                Status = e.Value.Status.ToString(),
                Duration = e.Value.Duration.ToString()
            })
        });
    }
});
```

---

## 🧪 Practice Labs

### Lab 1 — Global Error Handling with ProblemDetails (40 min)

1. Custom exceptions: `NotFoundException`, `BusinessRuleException`, `ValidationException`
2. `GlobalExceptionHandler : IExceptionHandler` with pattern matching
3. Register: `AddExceptionHandler<T>()` and `app.UseExceptionHandler()`
4. Test endpoints throwing each exception — verify ProblemDetails JSON

### Lab 2 — Configure Serilog (50 min)

1. Install Serilog packages, configure at top of `Program.cs`
2. Console + File sinks with daily rolling
3. `builder.Services.AddSerilog()` + `app.UseSerilogRequestLogging()`
4. Inject `ILogger<T>` into controllers, log at different levels
5. Verify structured log output in console and file

### Lab 3 — API Versioning with Swagger (30 min)

1. Install Asp.Versioning packages
2. V1 controller returns `{ id, name }`, V2 returns `{ id, name, price, category }`
3. Swagger with versioned documents and dropdown
4. **Bonus:** Mark V1 as deprecated

---

## 📝 Assignment — Production-Ready API Template

Build a **Production-Ready API Template** combining all three patterns:

### Requirements

1. **Global Error Handling:** `IExceptionHandler` with 3+ custom exception types, ProblemDetails, traceId
2. **Serilog:** Console + File sinks, daily rolling, structured logging, `UseSerilogRequestLogging`
3. **API Versioning:** V1 and V2 endpoints with `UrlSegmentApiVersionReader`, versioned Swagger docs
4. **Health Checks:** `/health/live`, `/health/ready` with SQL Server check
5. **Integration:** Exception handler logs errors via Serilog; versioned endpoints return ProblemDetails on errors

### Optional Bonus Assignments

1. **Seq Integration:** Add Serilog Seq sink and query logs in the Seq dashboard
2. **Custom Health Check:** `ExternalApiHealthCheck` calling a third-party API
3. **Request Logging Enrichment:** Add user ID and correlation ID to all Serilog log entries

**Submission:** Project folder with README documenting middleware pipeline order and configuration.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Error Handling](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/error-handling?view=aspnetcore-10.0) | Exception handling middleware. |
| [IExceptionHandler](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/error-handling?view=aspnetcore-10.0#iexceptionhandler) | Modern exception handler. |
| [Logging](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/logging/?view=aspnetcore-10.0) | ILogger and providers. |
| [Serilog.AspNetCore](https://github.com/serilog/serilog-aspnetcore) | Serilog integration. |
| [Asp.Versioning](https://github.com/dotnet/aspnet-api-versioning) | API versioning library. |
| [Health Checks](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/health-checks?view=aspnetcore-10.0) | Health check endpoints. |

---

## 📌 Key Takeaways

- **`IExceptionHandler`** is the modern, composable way to handle exceptions globally
- **ProblemDetails** (RFC 9457) standardises error responses — include `traceId` for correlation
- **Structured logging** with `{Placeholder}` syntax captures properties as queryable data
- **Serilog** replaces built-in logging with multi-sink, enricher-based architecture
- **API versioning** with URL path segments is the most visible and testable strategy
- **Health checks** provide `/health/live` (process running) and `/health/ready` (dependencies available)

---

*Next Lecture: [Lecture 44 — Real-Time Communication & Background Jobs](./44%20-%20Real-Time%20Communication%20%26%20Background%20Jobs.md)*