# Lecture 37: Entity Framework Core — Database Access

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Explain ORM concepts and when to use EF Core vs Dapper vs raw ADO.NET
- Set up EF Core 10: `DbContext`, `DbSet<T>`, connection strings, providers
- Use Code-First migrations to create and evolve database schemas
- Configure models with data annotations and Fluent API
- Perform full CRUD with `Add`, `Find`, `Update`, `Remove`, `SaveChangesAsync`
- Query related data: eager loading (`Include`), explicit loading, lazy loading
- Use `AsNoTracking()` for read-only performance
- Understand EF Core 10 features: vector search and JSON type support

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- ORM concepts: EF Core vs Dapper vs ADO.NET
- DbContext, DbSet, connection strings, providers
- Code-First migrations workflow
- Data annotations vs Fluent API
- CRUD operations and change tracking
- Querying related data: eager, explicit, lazy loading
- EF Core 10: vector search, JSON type, LeftJoin/RightJoin

### Part 2 — Practice / Lab (90–120 min)

- Set up Code-First with SQL Server/SQLite
- Create migrations for a blog domain model
- Generic repository pattern over EF Core

---

## What is an ORM?

An **Object-Relational Mapper** bridges object-oriented code and relational databases — you manipulate C# objects, and the ORM generates SQL.

```csharp
var products = await context.Products
    .Where(p => p.Price > 100)
    .OrderBy(p => p.Name)
    .ToListAsync();
// EF Core translates this LINQ to SQL automatically
```

| Feature | EF Core | Dapper | Raw ADO.NET |
|---------|---------|--------|------------|
| Type | Full ORM | Micro-ORM | Low-level API |
| SQL knowledge | Minimal | Moderate | Expert |
| Change tracking | Automatic | Manual | Manual |
| Migrations | Built-in | None | None |
| LINQ support | Full | None | None |
| Performance | Good | Excellent | Best |
| Best for | Most apps | Perf-critical reads | Extreme perf |

> [!TIP]
> Use **EF Core** for 90% of applications — productivity, migrations, change tracking, LINQ. Use **Dapper** for high-performance read-only queries where you want full SQL control.

---

## EF Core Setup — DbContext & DbSet

### Step 1: Define Entity Classes

```csharp
public class Blog
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Url { get; set; }
    public DateTime CreatedTimestamp { get; set; }
    public List<Post> Posts { get; set; } = new();  // Navigation property
}

public class Post
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public int BlogId { get; set; }        // Foreign key
    public Blog Blog { get; set; } = null!;
}
```

### Step 2: Create the DbContext

```csharp
public class BloggingContext : DbContext
{
    public DbSet<Blog> Blogs { get; set; }
    public DbSet<Post> Posts { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        optionsBuilder.UseSqlServer(
            @"Server=(localdb)\mssqllocaldb;Database=Blogging;Trusted_Connection=True;");
    }
}
```

### Step 3: Register with DI (ASP.NET Core)

```csharp
builder.Services.AddDbContext<BloggingContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("BloggingDatabase")));
```

---

## Code-First Migrations

### Installation

```bash
dotnet tool install --global dotnet-ef
dotnet add package Microsoft.EntityFrameworkCore.Design
```

### Workflow

```bash
# 1. Create migration
dotnet ef migrations add InitialCreate

# 2. Apply to database
dotnet ef database update

# 3. Evolve the model (add a property, then...)
dotnet ef migrations add AddBlogCreatedTimestamp
dotnet ef database update
```

### Key Commands

| Command | Purpose |
|---------|---------|
| `dotnet ef migrations add <Name>` | Scaffold a new migration |
| `dotnet ef database update` | Apply all pending migrations |
| `dotnet ef database update <Name>` | Roll forward/back to specific migration |
| `dotnet ef migrations remove` | Remove last unapplied migration |
| `dotnet ef database update 0` | Roll ALL migrations back ⚠️ |

> [!WARNING]
> `dotnet ef database update 0` reverts **all** migrations — use with extreme caution, especially on production databases.

---

## Data Annotations

```csharp
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

public class Blog
{
    [Key]                               // Primary key
    public int BlogId { get; set; }

    [Required]                          // NOT NULL
    [MaxLength(200)]                    // nvarchar(200)
    public string Name { get; set; } = string.Empty;

    [Column("blog_url")]                // Custom column name
    [StringLength(500)]
    public string? Url { get; set; }

    [NotMapped]                         // Excluded from database
    public string? DisplayName { get; set; }
}
```

| Attribute | Purpose |
|-----------|---------|
| `[Key]` | Primary key |
| `[Required]` | NOT NULL (+ API validation) |
| `[MaxLength(n)]` | Max string/binary length |
| `[Column("name")]` | Custom column name |
| `[ForeignKey("prop")]` | Foreign key relationship |
| `[NotMapped]` | Exclude from DB |
| `[Precision(18, 2)]` | Decimal precision/scale |

---

## Fluent API — `OnModelCreating`

The most powerful configuration mechanism — overrides annotations and conventions:

```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder)
{
    // Composite key
    modelBuilder.Entity<OrderDetail>()
        .HasKey(od => new { od.OrderId, od.ProductId });

    // Property configuration
    modelBuilder.Entity<Product>()
        .Property(p => p.Price)
        .HasPrecision(18, 2);

    // One-to-many relationship
    modelBuilder.Entity<Post>()
        .HasOne(p => p.Blog)
        .WithMany(b => b.Posts)
        .HasForeignKey(p => p.BlogId)
        .OnDelete(DeleteBehavior.Cascade);

    // Many-to-many with join entity
    modelBuilder.Entity<Student>()
        .HasMany(s => s.Courses)
        .WithMany(c => c.Students)
        .UsingEntity(j => j.ToTable("StudentCourses"));

    // Unique index
    modelBuilder.Entity<Blog>()
        .HasIndex(b => b.Url)
        .IsUnique();

    // Seed data
    modelBuilder.Entity<Blog>().HasData(
        new Blog { Id = 1, Name = "Tech Blog", Url = "https://tech.example.com" }
    );
}
```

### Organising Configuration

```csharp
public class BlogConfiguration : IEntityTypeConfiguration<Blog>
{
    public void Configure(EntityTypeBuilder<Blog> builder)
    {
        builder.Property(b => b.Name).IsRequired().HasMaxLength(200);
        builder.HasIndex(b => b.Url).IsUnique();
    }
}

// In OnModelCreating:
modelBuilder.ApplyConfigurationsFromAssembly(typeof(BloggingContext).Assembly);
```

---

## EF Core 10 — Vector Search & JSON Type

### Vector Search (AI Workloads)

```csharp
public class Blog
{
    public int Id { get; set; }
    public string Name { get; set; }

    [Column(TypeName = "vector(1536)")]
    public SqlVector<float> Embedding { get; set; }  // AI embeddings
}

// Semantic similarity search
var similar = await context.Blogs
    .OrderBy(b => EF.Functions.VectorDistance("cosine", b.Embedding, searchVector))
    .Take(3)
    .ToListAsync();
```

Requires Azure SQL Database or SQL Server 2025. Critical for RAG and semantic search.

### Native JSON Type

SQL Server 2025 introduces a native `json` data type. EF Core 10 fully supports mapping entities to JSON columns for document-oriented data within relational databases.

---

## Full CRUD Operations

```csharp
using var context = new BloggingContext();

// CREATE
var blog = new Blog { Name = "New Blog" };
context.Blogs.Add(blog);
await context.SaveChangesAsync();  // blog.Id now populated

// READ — by primary key
var found = await context.Blogs.FindAsync(1);

// READ — LINQ query
var blogs = await context.Blogs
    .Where(b => b.Name.Contains("Tech"))
    .OrderByDescending(b => b.CreatedTimestamp)
    .ToListAsync();

// UPDATE — tracked entity (automatic change detection)
blog.Name = "Updated Blog";
await context.SaveChangesAsync();  // Only changed fields updated

// DELETE
context.Blogs.Remove(blog);
await context.SaveChangesAsync();
```

> [!IMPORTANT]
> `SaveChanges()` is when SQL actually executes — all changes in one call are wrapped in a single transaction. `Find` checks the context first (faster if already tracked); `FirstOrDefault` always queries the database.

---

## Querying Related Data

### Eager Loading — `Include` / `ThenInclude`

```csharp
var blogs = await context.Blogs
    .Include(b => b.Posts)
        .ThenInclude(p => p.Author)
    .ToListAsync();

// Filter included data
var blogs = await context.Blogs
    .Include(b => b.Posts.Where(p => p.Title.Contains("EF")))
    .ToListAsync();
```

### Explicit Loading

```csharp
await context.Entry(blog)
    .Collection(b => b.Posts)
    .LoadAsync();
```

### Lazy Loading

```csharp
// Requires: virtual navigation properties + UseLazyLoadingProxies()
public virtual List<Post> Posts { get; set; } = new();
```

> [!WARNING]
> Lazy loading triggers a **separate query per access** — the N+1 problem. A loop over 100 blogs accessing `blog.Posts` generates 101 queries.

### No-Tracking — Read-Only Performance

```csharp
var blogs = await context.Blogs
    .AsNoTracking()
    .Include(b => b.Posts)
    .ToListAsync();
// Faster reads, no change tracking overhead
```

---

## 🧪 Practice Labs

### Lab 1 — Code-First Setup (40 min)

1. `dotnet new console -n EfCoreDemo`
2. Install EF Core packages (SqlServer or Sqlite)
3. Define Blog/Post entities, create DbContext
4. Add annotations: `[Required]`, `[MaxLength]`
5. Fluent API: relationship + unique index
6. Create and apply migration

### Lab 2 — Migrations Workflow (40 min)

1. Add Author entity with relationship to Post
2. Generate migration, inspect `Up()`/`Down()`
3. Seed data with `HasData()`
4. Practice rollback and re-apply

### Lab 3 — Generic Repository (40 min)

1. `IRepository<T>`: GetByIdAsync, GetAllAsync, AddAsync, UpdateAsync, DeleteAsync
2. `EfCoreRepository<T>` implementation
3. CRUD demo in console app with `Include`
4. Discuss: repository layer vs using DbContext directly

---

## 📝 Assignment — Library Database

Build a **Library Database** with EF Core 10:

### Requirements

1. **Entities:** Book, Author, Genre, Borrower, BookBorrower (many-to-many with payload)
2. **Configuration:** Mix of annotations and Fluent API. Composite key on BookBorrower, unique index on ISBN, `DeleteBehavior.Restrict` on Author
3. **CRUD:** AddBook, GetAllBooks (with Include), SearchBooks (title/author/ISBN), BorrowBook, ReturnBook
4. **Querying:** Eager loading with `Include/ThenInclude`, at least one `AsNoTracking` query, demonstrate N+1 problem
5. **Data Seeding:** 3+ Authors, 3+ Genres, 5+ Books via `HasData()`
6. All operations async, connection string in config (not hardcoded)

### Optional Bonus Assignments

1. **UnitOfWork:** Wrap multiple repository saves in one `SaveChangesAsync`
2. **IEntityTypeConfiguration:** Split configuration into separate files
3. **AsSplitQuery:** Compare single vs split queries for cartesian explosion scenarios

**Submission:** Project folder (excluding `bin/obj`) with README and entity relationship diagram.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [EF Core Documentation](https://learn.microsoft.com/en-us/ef/core/) | Official EF Core hub. |
| [What's New in EF Core 10](https://learn.microsoft.com/en-us/ef/core/what-is-new/ef-core-10.0/whatsnew) | Vector search, JSON, LeftJoin. |
| [Migrations Overview](https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/) | Code-First migration workflow. |
| [Creating and Configuring Models](https://learn.microsoft.com/en-us/ef/core/modeling/) | Annotations and Fluent API. |
| [Loading Related Data](https://learn.microsoft.com/en-us/ef/core/querying/related-data) | Eager, explicit, lazy loading. |
| [EF Core CLI Tools](https://learn.microsoft.com/en-us/ef/core/cli/dotnet) | All `dotnet ef` commands. |

---

## 📌 Key Takeaways

- **EF Core 10 (LTS)** is the standard ORM for .NET 10 — supported until November 2028
- **DbContext** manages connections, tracks changes, and executes SQL
- **Code-First Migrations** evolve the schema from C# code: `migrations add` → `database update`
- **Data Annotations** are simple; **Fluent API** is comprehensive — Fluent overrides everything
- **Eager loading** (`Include`) pre-loads related data; **`AsNoTracking`** optimises reads
- `SaveChanges()` wraps all changes in a **single transaction**
- **Vector search** (`SqlVector<float>`) enables AI-powered similarity queries in EF Core 10
- Always use **async** operations (`SaveChangesAsync`, `ToListAsync`) in web applications

---

*Next Lecture: [Lecture 38 — Advanced C# — Delegates, Events, Reflection & Patterns](./38%20-%20Advanced%20C%23%20%E2%80%94%20Delegates,%20Events,%20Reflection%20%26%20Patterns.md)*