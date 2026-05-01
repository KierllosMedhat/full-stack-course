# Lecture 39: ASP.NET Core Fundamentals & Middleware

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Describe the ASP.NET Core architecture: Kestrel, middleware pipeline, host
- Create Web API projects with `dotnet new webapi` and understand the project structure
- Read and write `Program.cs` using the minimal hosting model
- Build custom middleware with `Use`, `Run`, `Map`, and convention-based classes
- Identify and order built-in middleware (exception handling, CORS, routing, auth)
- Register services with dependency injection: Transient, Scoped, Singleton
- Configure apps with `appsettings.json`, environment overrides, and User Secrets

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- ASP.NET Core architecture: Kestrel, middleware pipeline, request delegation
- Project structure & the minimal hosting model (no `Startup.cs`)
- Middleware: `Use`, `Run`, `Map`; custom middleware classes
- Built-in middleware: exception handling, HTTPS, static files, routing, auth, CORS
- Dependency injection: three lifetimes + framework-provided services
- Configuration: layered sources, Options Pattern, User Secrets

### Part 2 — Practice / Lab (90–120 min)

- Create a Web API and trace the pipeline
- Build custom `RequestTimingMiddleware`
- Configure environments (Development, Staging, Production)

---

## ASP.NET Core Architecture

```
Incoming HTTP Request
    ↓
Kestrel (cross-platform HTTP server)
    ↓
Middleware 1 (exception handling)
    ↓
Middleware 2 (authentication)
    ↓
Middleware 3 (routing → controller)
    ↓
HTTP Response (flows back UP through the pipeline)
```

| Component | Role |
|-----------|------|
| **Kestrel** | High-performance HTTP server |
| **Middleware Pipeline** | Chain of components processing each request |
| **Host** | Configures DI, configuration, logging, and starts the server |

Each middleware can do work **before** calling the next AND **after** it returns — enabling patterns like timing, logging, and exception wrapping.

---

## Project Structure & `Program.cs`

```bash
dotnet new webapi -n MyWebApi
```

```
MyWebApi/
├── Program.cs                    # Entry point
├── appsettings.json              # Configuration
├── appsettings.Development.json  # Dev overrides
├── Properties/
│   └── launchSettings.json       # Debug profiles
└── Controllers/
```

### Minimal Hosting Model

```csharp
var builder = WebApplication.CreateBuilder(args);

// Register services
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Configure middleware pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}
app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();
```

---

## Middleware — `Use`, `Run`, `Map`

### `Use` — passes to next middleware

```csharp
app.Use(async (context, next) =>
{
    Console.WriteLine("Before downstream");
    await next(context);
    Console.WriteLine("After downstream");
});
```

### `Run` — terminal (does NOT call next)

```csharp
app.Run(async context =>
{
    await context.Response.WriteAsync("Hello World!");
});
```

### `Map` — branches by path

```csharp
app.Map("/api", apiPipeline =>
{
    apiPipeline.Use(async (context, next) => { /* API-specific */ await next(context); });
});
```

### Correct Pipeline Order

```csharp
app.UseExceptionHandler("/Error");   // 1. Catch everything
app.UseHttpsRedirection();           // 2. HTTPS redirect
app.UseStaticFiles();                // 3. Serve files
app.UseRouting();                    // 4. Match endpoints
app.UseAuthentication();             // 5. Who are you?
app.UseAuthorization();              // 6. Are you allowed?
app.MapControllers();                // 7. Execute action
```

> [!WARNING]
> Pipeline order matters! Exception handling must be **first** to catch errors from all downstream middleware. Authentication must come **before** authorization.

---

## Custom Middleware Class

```csharp
public class RequestTimingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<RequestTimingMiddleware> _logger;

    public RequestTimingMiddleware(RequestDelegate next, ILogger<RequestTimingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var sw = Stopwatch.StartNew();
        try { await _next(context); }
        finally
        {
            sw.Stop();
            _logger.LogInformation("{Method} {Path} → {Status} in {Elapsed}ms",
                context.Request.Method, context.Request.Path,
                context.Response.StatusCode, sw.ElapsedMilliseconds);
        }
    }
}

// Extension for clean registration
public static class MiddlewareExtensions
{
    public static IApplicationBuilder UseRequestTiming(this IApplicationBuilder builder)
        => builder.UseMiddleware<RequestTimingMiddleware>();
}

// In Program.cs:
app.UseRequestTiming();
```

---

## Dependency Injection

| Lifetime | Created | Use Case |
|----------|---------|----------|
| **Transient** | Every injection | Lightweight, stateless services |
| **Scoped** | Once per HTTP request | DbContext, per-request state |
| **Singleton** | Once for app lifetime | Cache, configuration, thread-safe loggers |

```csharp
builder.Services.AddTransient<IEmailService, EmailService>();
builder.Services.AddScoped<AppDbContext>();
builder.Services.AddSingleton<ICacheService, RedisCacheService>();
```

> [!IMPORTANT]
> Never inject a Scoped service into a Singleton — this creates a "captive dependency" where the scoped service lives forever instead of per-request.

---

## Configuration

### Source Priority (lowest → highest)

1. `appsettings.json`
2. `appsettings.{Environment}.json`
3. User Secrets (dev only)
4. Environment variables
5. Command-line arguments

### Options Pattern (recommended)

```csharp
public class AppSettings
{
    public string ApiUrl { get; set; } = string.Empty;
    public int Timeout { get; set; }
}
builder.Services.Configure<AppSettings>(builder.Configuration.GetSection("AppSettings"));
```

### User Secrets (never committed)

```bash
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:Default" "Server=prod;..."
```

---

## 🧪 Practice Labs

### Lab 1 — Trace the Middleware Pipeline (40 min)

1. `dotnet new webapi -n PipelineLab`
2. Add logging middleware at start and end of pipeline
3. Create a controller with 3 endpoints, test with browser/curl
4. Add custom `X-Lab-Name` response header

### Lab 2 — Custom Request Timing Middleware (50 min)

1. Convention-based `RequestTimingMiddleware` with `ILogger<T>`
2. Extension method `UseRequestTiming()`
3. **Bonus:** Add `X-Correlation-Id` header with `Guid`

### Lab 3 — Environment Configuration (30 min)

1. Create `appsettings.Staging.json` with different settings
2. Endpoint returning `IWebHostEnvironment.EnvironmentName`
3. Run under Development, Staging, and Production

---

## 📝 Assignment — Request Pipeline Inspector API

Build a **Request Pipeline Inspector** with custom middleware:

### Requirements

1. **Three custom middleware:** RequestTimingMiddleware, CorrelationIdMiddleware, EnvironmentCheckMiddleware
2. **Endpoints:** `GET /api/status`, `GET /api/echo?message=hello`, `GET /api/error`
3. **Correct pipeline order** with exception handling first
4. **Environment-specific config:** appsettings.json, Development, Production overrides
5. **DI:** `IRequestLogger` service injected into middleware

### Optional Bonus Assignments

1. **Request Log Query:** `POST /api/log/query` returning last N logged requests
2. **Options Pattern:** Strongly-typed `RequestPipelineOptions` with `Enabled` and `MaxLogLength`

**Submission:** Project folder with README including pipeline diagram and sample curl output.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [ASP.NET Core Fundamentals](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/?view=aspnetcore-10.0) | Architecture overview. |
| [Middleware](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/middleware/?view=aspnetcore-10.0) | Pipeline concepts. |
| [Custom Middleware](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/middleware/write?view=aspnetcore-10.0) | Writing middleware classes. |
| [Dependency Injection](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/dependency-injection?view=aspnetcore-10.0) | DI lifetimes and registration. |
| [Configuration](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/?view=aspnetcore-10.0) | Layered configuration sources. |
| [Environments](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/environments?view=aspnetcore-10.0) | Dev/Staging/Prod setup. |

---

## 📌 Key Takeaways

- ASP.NET Core is built on **Kestrel** + a composable **middleware pipeline**
- **Pipeline order** determines behaviour — exception handling first, auth before authorization
- Custom middleware uses `InvokeAsync(HttpContext)` with DI via constructor injection
- **Three DI lifetimes:** Transient (per injection), Scoped (per request), Singleton (per app)
- Configuration comes from layered sources — User Secrets and env vars override `appsettings.json`
- `HttpContext` is the central per-request object available to all middleware

---

*Next Lecture: [Lecture 40 — Controllers, Routing & Model Binding](./40%20-%20Controllers,%20Routing%20%26%20Model%20Binding.md)*