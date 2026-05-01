# Lecture 48: Capstone Project, DevOps & Career Preparation

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Architect a full-stack capstone project with clear separation of concerns
- Design a normalised database schema with EF Core migrations and strategic indexing
- Optimise Angular v21 bundle size with lazy loading, `@defer`, and esbuild
- Optimise ASP.NET Core 10 with `MapStaticAssets`, `HybridCache`, and rate limiting
- Set up production monitoring with health checks and Application Insights
- Apply Git branching strategies and code review processes
- Build a professional GitHub portfolio with pinned projects and live demos
- Prepare for full-stack technical interviews: framework questions and system design

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Capstone architecture: client layer → API gateway → application → persistence
- Database design: normalisation (3NF), indexing, migration strategy
- Angular v21 performance: lazy loading, `@defer`, zoneless, esbuild
- ASP.NET Core 10 performance: `MapStaticAssets`, `HybridCache`, compression
- Monitoring: health checks, Application Insights, three pillars of observability
- DevOps: Git branching (GitHub Flow, GitFlow, Trunk-Based), code review
- Portfolio: GitHub profile, project READMEs, live demos
- Interview preparation: framework questions and system design basics

### Part 2 — Practice / Lab (90–120 min)

- Scaffold the capstone project (solution + Angular)
- Configure production database and deployment
- Set up CI/CD with GitHub Actions

---

## Capstone Architecture

The capstone integrates every technology from the course into a single, deployable system:

```
┌─────────────────────────────────────────────────────┐
│                   Client Layer                       │
│  Angular v21 SPA (Standalone, Signals, Zoneless)    │
│  Auth Interceptor → Bearer Token → HTTP Calls       │
└────────────────────────┬────────────────────────────┘
                         │ HTTPS
┌────────────────────────▼────────────────────────────┐
│                 API Gateway Layer                    │
│  Kestrel → Middleware Pipeline                      │
│  ExceptionHandler → CORS → Auth → RateLimiter       │
│  Health Checks (/health/live, /health/ready)        │
└────────────────────────┬────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────┐
│               Application Layer                      │
│  Controllers → MediatR (CQRS) → Handlers            │
│  FluentValidation → Pipeline Behaviours              │
│  SignalR Hubs → Real‑Time Notifications             │
└────────────────────────┬────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────┐
│                 Persistence Layer                    │
│  EF Core 10 → Repository → Unit of Work             │
│  SQL Server (or PostgreSQL)                         │
│  HybridCache (L1 Memory + L2 Redis)                 │
└─────────────────────────────────────────────────────┘
```

### Core Feature Modules

| Module | Features | Technologies |
|--------|----------|-------------|
| **Authentication** | Login, Register, JWT + Refresh, Roles | ASP.NET Core Identity, JWT Bearer |
| **Dashboard** | Summary cards, charts, real-time updates | Angular + SignalR + Chart.js |
| **CRUD Operations** | Products, Orders, Customers, Employees | EF Core 10, Repository + UoW |
| **Reporting** | Paginated, filterable, exportable reports | MediatR CQRS, AutoMapper |
| **Real-Time** | Live notifications, order status updates | SignalR Hub + Angular client |
| **Background Jobs** | Email digests, report generation | Hangfire / BackgroundService |

> [!TIP]
> When an interviewer asks "describe a complex system you built," walk through this architecture: the Angular component dispatches a command via MediatR → pipeline validates → handler persists with EF Core → cache invalidated → SignalR notification fires → Hangfire queues an email. This depth separates professionals from hobbyists.

---

## Database Design — Normalisation & Indexing

### Third Normal Form (3NF)

| Normal Form | Rule | Example |
|-------------|------|---------|
| **1NF** | Atomic values — no repeating groups | One category per product (not comma-separated) |
| **2NF** | No partial dependencies | Order date depends on the whole order, not part of key |
| **3NF** | No transitive dependencies | Customer country depends on Customer, not Order |

### Capstone Schema

```
Customers   (Id, Name, Email, Phone, Address)
Products    (Id, Name, Description, Price, StockQuantity, CategoryId)
Categories  (Id, Name)
Orders      (Id, CustomerId, OrderDate, Status, Total)
OrderItems  (Id, OrderId, ProductId, Quantity, UnitPrice)
RefreshTokens (Id, UserId, Token, ExpiresAt, IsRevoked, ReplacedByToken)
```

### Strategic Indexing

| Index Type | When to Use | Example |
|-----------|-------------|---------|
| **Clustered (PK)** | Primary key lookups | `WHERE Id = @id` |
| **Non-clustered** | Frequent filter/sort columns | `CREATE INDEX IX_Orders_CustomerId ON Orders(CustomerId)` |
| **Composite** | Multi-column queries | `ON OrderItems(OrderId, ProductId)` |
| **Unique** | Enforce uniqueness + fast lookup | `CREATE UNIQUE INDEX IX_Products_SKU ON Products(SKU)` |

> [!IMPORTANT]
> Every foreign key should have an index. Each index adds overhead to INSERT/UPDATE — index based on query patterns, not guesswork.

### Migration Strategy

1. **Development:** `dotnet ef migrations add` for each change → `dotnet ef database update`
2. **Testing:** Run migrations against test DB in CI → verify no data loss
3. **Staging:** Apply migrations first → run integration tests
4. **Production:** Generate idempotent SQL scripts → DBA review → apply

> [!CAUTION]
> Never edit an applied migration. The `__EFMigrationsHistory` table tracks what's been applied — tampering causes an unrecoverable state. Always create a new migration.

---

## Angular v21 Performance Optimisation

| Strategy | How It Works | Impact |
|----------|-------------|--------|
| **Lazy Loading** (`loadComponent`) | Feature code downloaded only when route is activated | Reduces initial bundle 30–70% |
| **`@defer` Blocks** | Template-level lazy loading for non-critical UI | Improves LCP & FCP metrics |
| **Tree-Shaking** | Unused code removed via ES module static analysis | Automatic — no configuration |
| **Standalone Components** | No NgModule overhead; imports scoped per component | Eliminates shared module bloat |
| **Zoneless** | Removes `zone.js` (~16 KB); signals drive reactivity | Smaller runtime, faster updates |
| **esbuild** | Extremely fast compilation, aggressive minification | Better tree-shaking than Webpack |

```bash
# Production build with full optimisations
ng build --configuration production

# Analyse bundle size
ng build --stats-json
```

---

## ASP.NET Core 10 Performance Optimisation

| Optimisation | What It Does | Impact |
|-------------|-------------|--------|
| **`MapStaticAssets`** | Build-time compression (gzip + Brotli), SHA-256 ETags | Asset size reduced up to 92% |
| **HybridCache** | L1 memory + L2 Redis with stampede protection | Eliminates duplicate DB queries |
| **Rate Limiting** | Fixed/Sliding/Token Bucket per client or tenant | Prevents resource exhaustion |
| **Response Compression** | Brotli + gzip for API responses | Reduces payloads 60–80% |
| **`AsNoTracking()`** | Disables EF Core change tracking for reads | 30–50% faster read queries |

```csharp
// Replace app.UseStaticFiles() with:
app.MapStaticAssets();  // .NET 10 — build-time compression + fingerprinting
```

---

## Monitoring & Observability

### Health Checks

```csharp
builder.Services.AddHealthChecks()
    .AddDbContextCheck<AppDbContext>("Database", tags: ["ready"])
    .AddRedis("Redis", tags: ["ready"]);

app.MapHealthChecks("/health/live", new HealthCheckOptions
{
    Predicate = _ => false       // Liveness: is the process alive?
});

app.MapHealthChecks("/health/ready", new HealthCheckOptions
{
    Predicate = check => check.Tags.Contains("ready")  // Readiness: can serve traffic?
});
```

| Check | Question | On Failure |
|-------|----------|------------|
| **Liveness** | Is the process alive? | Container orchestrator restarts the pod |
| **Readiness** | Can it serve traffic? | Load balancer stops routing to this instance |

### Three Pillars of Observability

| Pillar | What It Tells You | .NET 10 Tool |
|--------|-------------------|-------------|
| **Logging** | What happened? Event-by-event record | Serilog → Seq/Elasticsearch |
| **Metrics** | How is the system performing? Aggregates | System.Diagnostics.Metrics → Prometheus |
| **Tracing** | How did a request flow? End-to-end path | OpenTelemetry → Jaeger/Zipkin |

```csharp
// Application Insights — one-line integration
builder.Services.AddApplicationInsightsTelemetry();
```

---

## DevOps — Git Branching Strategies

| Strategy | How It Works | Best For |
|----------|-------------|----------|
| **GitHub Flow** | Single `main` branch; feature branches via PR | SaaS products, continuous delivery |
| **GitFlow** | Long-lived `develop` + `main`; feature/release/hotfix branches | Versioned software, enterprise |
| **Trunk-Based** | Merge to `main` daily; short-lived branches | High-performing DevOps teams |

### Code Review Best Practices

- ✅ PRs under 400 lines — easier to review, faster to merge
- ✅ PR templates with checklists: "Tested? Docs updated? Tests passing?"
- ✅ At least one approving review before merge
- ✅ Link PRs to issues/work items for traceability
- ✅ Squash and Merge for clean commit history on `main`

---

## Portfolio Development

### GitHub Profile Checklist

| Component | Purpose |
|-----------|---------|
| **Profile README** | First impression — skills, projects, contact info |
| **Pinned Repositories** | Showcase your 6 best projects |
| **Project READMEs** | Architecture, setup, screenshots, live demo links |
| **Consistent Commits** | Regular activity demonstrates commitment |
| **Live Demos** | Deployed URLs that actually work |

### README Template

```markdown
# Project Name

Brief description (1-2 sentences).

## Screenshots
![Dashboard](docs/dashboard.png)

## Architecture
[Architecture diagram: Angular ↔ API ↔ Database]

## Tech Stack
- Front-end: Angular 21, Angular Material, SignalR
- Back-end: ASP.NET Core 10, EF Core 10, MediatR
- Database: SQL Server
- Deployment: Docker, Railway

## Setup
1. Clone the repository
2. Run `docker-compose up`
3. Navigate to `http://localhost:8080`

## API Documentation
Swagger UI at `/swagger`

## Testing
dotnet test          # Back-end
ng test              # Front-end
```

---

## Interview Preparation

### Common Full-Stack Questions

**C# & .NET:**
- `IEnumerable<T>` vs. `IQueryable<T>` — when would you use each?
- Explain the ASP.NET Core middleware pipeline order
- `Singleton` vs. `Scoped` vs. `Transient` in DI — explain with examples
- `async`/`await` vs. `Task.Run` — when is each appropriate?
- How does EF Core change tracking work? What is `AsNoTracking()`?

**Angular & TypeScript:**
- `ngOnInit` vs. constructor — when should initialisation logic go in each?
- Signals vs. RxJS observables — when would you choose one?
- How does `OnPush` change detection work? What is zoneless?
- Walk through the JWT + interceptor authentication pattern
- What are standalone components and how do they differ from NgModule-based?

**System Design — 10 Building Blocks:**

| Block | Purpose | Technologies |
|-------|---------|-------------|
| **DNS** | Domain name resolution | Azure DNS, Route 53 |
| **Load Balancer** | Distribute traffic | Nginx, Azure LB |
| **Web/App Server** | Handle requests + logic | Kestrel, ASP.NET Core |
| **SQL Database** | Relational data, ACID | SQL Server, PostgreSQL |
| **NoSQL Database** | Document/key-value | Redis, MongoDB |
| **Cache** | Reduce DB load | HybridCache, Redis |
| **Message Queue** | Async communication | RabbitMQ, Azure Service Bus |
| **CDN** | Static assets near users | Cloudflare, Azure CDN |
| **Object Storage** | Files, images, backups | Azure Blob, AWS S3 |
| **Monitoring** | Observability | App Insights, Prometheus |

> [!TIP]
> For interview answers, use the **STAR method**: **S**ituation → **T**ask → **A**ction → **R**esult. For system design, always start by clarifying requirements (functional + non-functional), then draw the architecture, discuss data models, and address trade-offs.

---

## The Complete Developer Toolkit

```
┌─────────────────────────────────────────────────────────────┐
│                    Full‑Stack Developer                      │
├─────────────────────────────────────────────────────────────┤
│ Front‑End (Angular v21)               Back‑End (.NET 10)    │
│ ├─ Standalone Components              ├─ ASP.NET Core Web API│
│ ├─ Signals + Zoneless                 ├─ Minimal + Controller│
│ ├─ Control Flow (@if, @for)           ├─ MediatR CQRS        │
│ ├─ Reactive Forms + Signal Forms      ├─ FluentValidation    │
│ ├─ HttpClient + Interceptors          ├─ EF Core 10 + LINQ   │
│ ├─ Angular Material                   ├─ JWT Auth + Identity │
│ ├─ RxJS + Async Pipe                  ├─ SignalR Real‑Time   │
│ ├─ Lazy Loading + @defer              ├─ HybridCache + Redis │
│ └─ Testing (Vitest)                   └─ Testing (xUnit)     │
├─────────────────────────────────────────────────────────────┤
│ DevOps & Infrastructure                                     │
│ ├─ Docker Multi‑Stage Builds                                │
│ ├─ GitHub Actions CI/CD                                     │
│ ├─ Railway / Azure / AWS Deployment                         │
│ ├─ Health Checks + Application Insights                     │
│ └─ Git Branching + Code Review                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 🧪 Practice Labs

### Lab 1 — Scaffold the Capstone Project (45 min)

1. Create the .NET solution structure:
   ```bash
   dotnet new sln -n BusinessManagement
   dotnet new webapi -n Bms.Api -o src/Bms.Api --use-controllers
   dotnet new classlib -n Bms.Core -o src/Bms.Core
   dotnet sln add src/Bms.Api src/Bms.Core
   ```
2. Create the Angular project:
   ```bash
   ng new bms-client --routing --style=css --ssr=false
   ```
3. Design the database schema: identify entities, relationships, and key columns
4. Scaffold EF Core entities and DbContext; run the initial migration
5. Create `README.md` with architecture diagram, tech stack, and setup instructions
6. Configure `docker-compose.yml` with API + SQL Server services

### Lab 2 — Production Database & Configuration (35 min)

1. Configure production connection strings with environment variables / User Secrets
2. Set `ASPNETCORE_ENVIRONMENT=Production` and verify configuration reads correctly
3. Run migrations against the production database
4. Seed initial data: admin user, categories, sample products
5. Deploy database schema to cloud (Azure SQL, Railway PostgreSQL, or AWS RDS)
6. Verify database connectivity from the API

### Lab 3 — CI/CD & Deployment (40 min)

1. Set up GitHub Actions (`.github/workflows/ci-cd.yml`):
   ```yaml
   on: push: branches: [main]
   steps: checkout → setup .NET 10 → restore → build → test → publish → Docker → deploy
   ```
2. Build Docker image: `docker build -t bms-api .`
3. Deploy to Railway, Azure, or AWS
4. Verify live URL: health endpoint, API calls, and Angular front-end
5. Add CI/CD status badge to README

---

## 📝 Assignment — CAPSTONE: Complete Business Management System

Build and deploy a **Complete Business Management System** integrating everything from the course.

### Back-End Requirements (ASP.NET Core 10)

1. JWT Authentication with Identity (roles: Admin, Manager, User)
2. Refresh token rotation with theft detection
3. Full CRUD for Products, Orders, Customers, Employees
4. CQRS with MediatR + FluentValidation pipeline
5. EF Core 10 with SQL Server (Code-First migrations, seeding)
6. HybridCache with Redis (or L1-only)
7. Rate limiting (fixed window per client, token bucket for create endpoints)
8. Global exception handling: `IExceptionHandler` + ProblemDetails
9. Serilog structured logging to Console + File
10. Health checks (`/health/live`, `/health/ready`)
11. SignalR Hub for real-time notifications
12. Hangfire background job for daily reporting

### Front-End Requirements (Angular v21)

1. Standalone components throughout (no NgModules)
2. Signals for all reactive state — no manual subscriptions in components
3. Lazy-loaded admin module (`loadComponent`)
4. Login, register, JWT interceptor, automatic refresh
5. Dashboard with cards, charts (Chart.js), real-time SignalR updates
6. CRUD interfaces with pagination, sorting, and filtering
7. Responsive design (Angular Material)
8. Loading, error, and empty states on every async component
9. Route guards (`CanActivateFn`) on admin and authenticated routes
10. Zoneless change detection enabled

### DevOps Requirements

1. Multi-stage Dockerfile (SDK build → runtime)
2. `docker-compose.yml` with API + database services
3. GitHub Actions CI/CD pipeline (build → test → containerise → deploy)
4. Deployed with publicly accessible URL
5. Environment-specific configuration (Development vs. Production)

### Documentation Requirements (README.md)

1. Architecture diagram (ASCII or image)
2. Tech stack with versions
3. Setup instructions (local + Docker)
4. API docs link (Swagger UI at `/swagger`)
5. Screenshots of the running application
6. CI/CD status badge
7. Live deployment URL

### Technical Constraints

- .NET 10 SDK, Angular CLI v21+
- No secrets in source code — User Secrets, env vars, or platform secrets only
- All database operations async
- CI/CD pipeline must pass (green build)

### Optional Bonus Assignments

1. **File Upload:** Product images with Azure Blob Storage
2. **Multi-Tenant:** Tenant-specific data isolation
3. **OpenTelemetry Tracing:** End-to-end request tracing
4. **Dark Mode:** Toggle persisting user preference
5. **Admin User Management:** Role assignment page

**Submission:** GitHub repository with README, Dockerfile, docker-compose.yml, and CI/CD workflow.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [ASP.NET Core 10 Docs](https://learn.microsoft.com/en-us/aspnet/core/?view=aspnetcore-10.0) | Complete framework reference. |
| [Angular v21 Docs](https://angular.dev/overview) | Official Angular documentation. |
| [Health Checks](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/health-checks?view=aspnetcore-10.0) | Health check endpoints. |
| [Angular Deployment](https://angular.dev/guide/deployment) | Build optimisation and deployment. |
| [GitHub Actions for .NET](https://learn.microsoft.com/en-us/dotnet/devops/github-actions-overview) | CI/CD setup. |
| [System Design Primer](https://github.com/donnemartin/system-design-primer) | System design fundamentals. |
| [GitFlow](https://nvie.com/posts/a-successful-git-branching-model/) | Original branching model. |
| [Download .NET 10 SDK](https://dotnet.microsoft.com/en-us/download/dotnet/10.0) | Runtime and SDK downloads. |

---

## 📌 Key Takeaways

- **The Capstone** is your proof of competence — architect, deploy, and document it
- **Database design:** normalise to 3NF, index foreign keys and filter/sort columns, migrate safely
- **Angular v21:** lazy loading + `@defer` + standalone + zoneless = minimal bundle, maximum speed
- **ASP.NET Core 10:** `MapStaticAssets` + `HybridCache` + rate limiting = production-grade performance
- **Monitoring:** `/health/live` (is it running?) + `/health/ready` (can it serve traffic?)
- **DevOps:** choose a branching strategy, enforce code review, automate CI/CD
- **Portfolio:** GitHub profile, detailed READMEs, live demos, CI/CD badges
- **Interviews:** know framework internals, practise system design, use the STAR method

---

## 🎉 Congratulations!

**You have completed the Full-Stack Web Development Master Course.**

> 48 Lectures · 144 Hours · Theory + Practice + Projects

You haven't just attended lectures — you've **built**: Recipe Book, Task Manager, Shopping Cart, Secure Task API, Live Notification System, E-Commerce SPA, and now a Complete Business Management System. Walk into your next interview with the confidence of a builder. You are a full-stack developer.

*Now go build something extraordinary.*