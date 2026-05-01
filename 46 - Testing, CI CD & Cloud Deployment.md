# Lecture 46: Testing, CI/CD & Cloud Deployment

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Write unit tests with xUnit and mock dependencies with Moq
- Create integration tests with `WebApplicationFactory<T>` and in-memory databases
- Test controller action results, model validation, and authenticated requests
- Build CI/CD pipelines with GitHub Actions for .NET 10
- Containerise APIs with Docker multi-stage builds
- Deploy to Azure App Service, Railway, and other cloud platforms
- Manage secrets, environments, and feature flags in production

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Unit testing: xUnit v3, Moq, Arrange-Act-Assert
- Integration testing: `WebApplicationFactory<T>`, `AssemblyFixture`, in-memory DB
- Testing controllers: action results, ModelState, ClaimsPrincipal
- CI/CD: GitHub Actions workflows for .NET 10
- Docker: multi-stage builds, image optimisation, Compose
- Cloud: Azure App Service, Railway, Render
- Environment management: User Secrets, Key Vault, feature flags

### Part 2 — Practice / Lab (90–120 min)

- xUnit tests with Moq for controllers
- Integration tests with `WebApplicationFactory`
- Docker containerisation and cloud deployment

---

## Unit Testing with xUnit & Moq

```bash
dotnet new xunit -n MyApi.Tests
dotnet add package Moq
dotnet add reference ../MyApi/MyApi.csproj
```

### Arrange-Act-Assert Pattern

```csharp
public class ProductsControllerTests
{
    [Fact]
    public async Task GetById_ReturnsOk_WhenProductExists()
    {
        // Arrange
        var mockService = new Mock<IProductService>();
        mockService.Setup(s => s.GetByIdAsync(1))
                   .ReturnsAsync(new ProductDto(1, "Laptop", 1200m));
        var controller = new ProductsController(mockService.Object);

        // Act
        var result = await controller.GetById(1);

        // Assert
        var okResult = Assert.IsType<OkObjectResult>(result.Result);
        var product = Assert.IsType<ProductDto>(okResult.Value);
        Assert.Equal("Laptop", product.Name);
    }

    [Fact]
    public async Task GetById_ReturnsNotFound_WhenProductMissing()
    {
        var mockService = new Mock<IProductService>();
        mockService.Setup(s => s.GetByIdAsync(99)).ReturnsAsync((ProductDto?)null);
        var controller = new ProductsController(mockService.Object);

        var result = await controller.GetById(99);

        Assert.IsType<NotFoundResult>(result.Result);
    }
}
```

### Moq Essentials

| Method | Purpose |
|--------|---------|
| `Setup(x => x.Method(...))` | Define behaviour for a method |
| `.ReturnsAsync(value)` | Return a value from async methods |
| `.ThrowsAsync(exception)` | Throw from async methods |
| `It.IsAny<T>()` | Match any argument value |
| `It.Is<T>(predicate)` | Match arguments satisfying a condition |
| `Verify(x => x.Method(...), Times.Once)` | Assert a method was called exactly once |

---

## Integration Testing with `WebApplicationFactory<T>`

```bash
dotnet add package Microsoft.AspNetCore.Mvc.Testing
```

### Custom Factory

```csharp
public class CustomWebApplicationFactory<TProgram>
    : WebApplicationFactory<TProgram> where TProgram : class
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureServices(services =>
        {
            // Replace SQL Server with in-memory database
            var dbDescriptor = services.SingleOrDefault(
                d => d.ServiceType == typeof(DbContextOptions<AppDbContext>));
            if (dbDescriptor is not null) services.Remove(dbDescriptor);

            services.AddDbContext<AppDbContext>(options =>
                options.UseInMemoryDatabase("TestDb_" + Guid.NewGuid()));

            // Seed test data
            var sp = services.BuildServiceProvider();
            using var scope = sp.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            db.Database.EnsureCreated();
            db.Products.AddRange(
                new Product { Id = 1, Name = "Test Product", Price = 10m },
                new Product { Id = 2, Name = "Another Product", Price = 20m }
            );
            db.SaveChanges();
        });
    }
}
```

### Integration Tests

```csharp
public class ProductsIntegrationTests
{
    private readonly HttpClient _client;

    public ProductsIntegrationTests(CustomWebApplicationFactory<Program> factory)
        => _client = factory.CreateClient();

    [Fact]
    public async Task GetProducts_ReturnsSuccess()
    {
        var response = await _client.GetAsync("/api/products");

        response.EnsureSuccessStatusCode();
        var products = await response.Content.ReadFromJsonAsync<List<ProductDto>>();
        Assert.NotNull(products);
        Assert.NotEmpty(products);
    }

    [Fact]
    public async Task CreateProduct_Returns201()
    {
        var product = new { Name = "New Product", Price = 15m, Category = "Electronics" };

        var response = await _client.PostAsJsonAsync("/api/products", product);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }
}
```

> [!TIP]
> Use `Guid.NewGuid()` for database names to ensure complete test isolation when tests run in parallel.

---

## CI/CD with GitHub Actions

```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup .NET 10
        uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '10.0.x'

      - name: Cache NuGet
        uses: actions/cache@v4
        with:
          path: ~/.nuget/packages
          key: ${{ runner.os }}-nuget-${{ hashFiles('**/*.csproj') }}

      - name: Restore
        run: dotnet restore

      - name: Build
        run: dotnet build --no-restore -c Release

      - name: Test
        run: dotnet test --no-build -c Release --collect:"XPlat Code Coverage"

      - name: Publish
        run: dotnet publish -c Release -o ./publish

      - name: Upload artifact
        uses: actions/upload-artifact@v4
        with:
          name: web-api
          path: ./publish
```

---

## Docker Multi-Stage Builds

```dockerfile
# Stage 1: Build
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY ["MyApi/MyApi.csproj", "MyApi/"]
RUN dotnet restore "MyApi/MyApi.csproj"
COPY . .
RUN dotnet publish "MyApi/MyApi.csproj" -c Release -o /app/publish --no-restore

# Stage 2: Runtime (~100 MB vs ~800 MB SDK)
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
COPY --from=build /app/publish .
USER app
ENTRYPOINT ["dotnet", "MyApi.dll"]
```

### Docker Compose

```yaml
services:
  api:
    build: .
    ports:
      - "8080:8080"
    environment:
      - ConnectionStrings__DefaultConnection=Server=db;Database=MyDb;User=sa;Password=${SA_PASSWORD}
    depends_on:
      - db

  db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      ACCEPT_EULA: "Y"
      MSSQL_SA_PASSWORD: ${SA_PASSWORD}
```

---

## Cloud Deployment

| Platform | .NET 10 Support | Best For |
|----------|----------------|----------|
| **Azure App Service** | ✅ Native | Enterprise .NET apps |
| **Azure Container Apps** | ✅ Via Docker | Microservices, serverless |
| **AWS Elastic Beanstalk** | ✅ Via Docker | AWS ecosystem |
| **Railway** | ✅ Via Dockerfile | Startups, side projects |
| **Render** | ✅ Via Dockerfile | Simple PaaS, student projects |

### Railway Deployment

Railway assigns a dynamic `PORT` — your app must read it:

```csharp
var port = Environment.GetEnvironmentVariable("PORT") ?? "8080";
app.Urls.Add($"http://0.0.0.0:{port}");
```

---

## Feature Flags

```bash
dotnet add package Microsoft.FeatureManagement.AspNetCore
```

```csharp
builder.Services.AddFeatureManagement();

[HttpGet("beta-feature")]
[FeatureGate("BetaFeature")]      // Returns 404 if flag is disabled
public ActionResult GetBetaFeature() => Ok(new { message = "Welcome to beta!" });
```

```json
{
  "FeatureManagement": {
    "BetaFeature": false
  }
}
```

---

## 🧪 Practice Labs

### Lab 1 — xUnit Tests with Moq (45 min)

1. Create xUnit test project with Moq
2. Test `GetById` (success and not-found cases)
3. Test `Create` (returns `CreatedAtAction`)
4. Test validation failure (ModelState error)
5. `dotnet test --verbosity normal`

### Lab 2 — Integration Tests with `WebApplicationFactory` (45 min)

1. `CustomWebApplicationFactory` replacing DB with in-memory
2. Seed test data (3–5 products)
3. GET `/api/products` → 200 with data
4. POST with valid data → 201; invalid data → 400
5. GET `/api/products/999` → 404

### Lab 3 — Docker & Deployment (30 min)

1. Multi-stage Dockerfile
2. `docker build -t myapi .` → `docker run -d -p 8080:8080 myapi`
3. Test: `curl http://localhost:8080/api/products`
4. Push to GitHub → deploy to Railway or Azure

---

## 📝 Assignment — Complete SaaS API

Build a **Complete SaaS API** with testing, CI/CD, and cloud deployment:

### Requirements

1. **Unit Tests:** ≥80% code coverage, all controllers and handlers tested with Moq
2. **Integration Tests:** ≥5 tests with `WebApplicationFactory`, in-memory DB, auth bypass
3. **Docker:** Multi-stage Dockerfile, `docker-compose.yml` with API + SQL Server
4. **CI/CD:** GitHub Actions pipeline: restore → build → test → publish → Docker → deploy
5. **Deployment:** Live URL on Railway, Azure, or Render with health check endpoint
6. **Feature Flags:** At least one feature gated by `[FeatureGate]`

### Optional Bonus Assignments

1. **Code Coverage Gate:** Fail CI if coverage drops below 80%
2. **Staging Environment:** Separate deployment for `appsettings.Staging.json`
3. **Load Testing:** Use `k6` or `dotnet-counters` to baseline API performance

**Submission:** GitHub repository with CI/CD badge, live deployment URL, and README.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Testing ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/test/?view=aspnetcore-10.0) | Testing overview. |
| [Integration Tests](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests?view=aspnetcore-10.0) | WebApplicationFactory guide. |
| [GitHub Actions for .NET](https://learn.microsoft.com/en-us/dotnet/devops/github-actions-overview) | CI/CD setup. |
| [Docker for .NET](https://learn.microsoft.com/en-us/dotnet/core/docker/introduction) | Containerisation guide. |
| [Feature Management](https://learn.microsoft.com/en-us/azure/azure-app-configuration/use-feature-flags-dotnet-core) | Feature flags. |
| [Azure App Service Deploy](https://learn.microsoft.com/en-us/azure/app-service/quickstart-dotnetcore) | Azure deployment. |

---

## 📌 Key Takeaways

- **Unit tests** with Moq isolate dependencies — test controller logic without a database
- **Integration tests** with `WebApplicationFactory` run the full pipeline in-memory
- **CI/CD** automates build → test → deploy on every push — never deploy untested code
- **Docker multi-stage builds** produce lean runtime images (~100 MB vs ~800 MB SDK)
- **Feature flags** separate code deployment from feature release
- **Health checks** provide liveness/readiness probes for container orchestrators

---

*Next Lecture: [Lecture 47 — Full-Stack Integration — Angular + ASP.NET Web API](./47%20-%20Full-Stack%20Integration%20%E2%80%94%20Angular%20+%20ASP.NET%20Web%20API.md)*