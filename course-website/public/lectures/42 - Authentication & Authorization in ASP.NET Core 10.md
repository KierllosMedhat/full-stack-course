# Lecture 42: Authentication & Authorization in ASP.NET Core 10

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Distinguish authentication ("who are you?") from authorization ("what can you do?")
- Explain the JWT structure: header, payload, and signature
- Configure JWT Bearer authentication with `AddJwtBearer` and `TokenValidationParameters`
- Use ASP.NET Core Identity for user registration, login, and role management
- Protect endpoints with `[Authorize]`, roles, and policy-based authorization
- Implement secure refresh token rotation with theft detection
- Apply production security practices: password hashing, ClockSkew, User Secrets

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Authentication vs. authorization: claims-based identity, middleware order
- JWT (JSON Web Tokens): three-part structure, generation & validation
- ASP.NET Core Identity: `UserManager`, `SignInManager`, `RoleManager`
- JWT setup: `AddAuthentication`, `AddJwtBearer`, `TokenValidationParameters`
- Authorization: `[Authorize]`, `[AllowAnonymous]`, role-based, policy-based
- Refresh tokens: access + refresh architecture, rotation, theft detection
- Password hashing: PBKDF2 with HMAC-SHA512, custom validators

### Part 2 — Practice / Lab (90–120 min)

- Implement JWT generation and validation
- Protect endpoints with roles and policies
- Build a refresh token system with token revocation

---

## Authentication vs. Authorization

| Concept | Question | Middleware | HTTP Error |
|---------|----------|------------|------------|
| **Authentication** | Who are you? | `UseAuthentication()` | 401 Unauthorized |
| **Authorization** | What can you do? | `UseAuthorization()` | 403 Forbidden |

```
HTTP Request
  ↓
app.UseAuthentication()  ← Reads JWT, sets HttpContext.User (ClaimsPrincipal)
  ↓
app.UseAuthorization()   ← Checks [Authorize] attributes against HttpContext.User
  ↓
Controller Action        ← Only reached if authorization succeeds
```

> [!WARNING]
> `UseAuthentication` must **always** come before `UseAuthorization`. Swapping them means authorization runs before the user identity is established — all requests will be denied.

The `ClaimsPrincipal` is the central object. It contains claims like `sub` (user ID), `role`, `email` — authorization decisions are made by evaluating these claims.

---

## JWT (JSON Web Tokens) — Structure

A JWT is an open standard (RFC 7519) for securely representing claims between two parties.

```
eyJhbGciOi...    ← Header (algorithm + token type)
.eyJzdWIiOi...   ← Payload (claims: sub, name, role, exp)
.5m9KjHxR2v...   ← Signature (HMAC-SHA256 of header + payload)
```

| Part | Purpose |
|------|---------|
| **Header** | Token type (JWT) and signing algorithm (HS256 or RS256) |
| **Payload** | Claims — key-value pairs: `sub`, `email`, `role`, `exp` |
| **Signature** | Digital signature verifying the token hasn't been tampered with |

### Authentication Flow

1. Client sends credentials (`POST /api/auth/login`)
2. Server validates → generates JWT with claims and short expiration (15 min)
3. Client stores JWT, sends it: `Authorization: Bearer <token>`
4. Server middleware validates signature, expiration, issuer, audience → sets `HttpContext.User`

> [!IMPORTANT]
> JWTs are **not encrypted** by default — the payload is merely base64-encoded. Never put passwords or sensitive data in a JWT. Security comes from the **signature**, not hiding content.

---

## JWT Bearer Authentication Setup

```bash
dotnet add package Microsoft.AspNetCore.Authentication.JwtBearer
```

```csharp
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!)),
            ClockSkew = TimeSpan.Zero  // Remove 5-min default tolerance
        };
    });

builder.Services.AddAuthorization();

var app = builder.Build();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();
```

### JWT Settings in `appsettings.json`

```json
{
  "Jwt": {
    "Issuer": "https://api.taskmanager.com",
    "Audience": "https://api.taskmanager.com",
    "Key": "THIS-MUST-BE-A-LONG-SECRET-KEY-AT-LEAST-256-BITS",
    "AccessTokenExpirationMinutes": 15,
    "RefreshTokenExpirationDays": 7
  }
}
```

> [!CAUTION]
> Never commit the signing key to source control. Use `dotnet user-secrets` in development and Azure Key Vault / environment variables in production.

---

## Token Generation — Login Endpoint

```csharp
public record LoginRequest(string Email, string Password);
public record TokenResponse(string AccessToken, string RefreshToken, DateTime ExpiresAt);

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IConfiguration _config;
    private readonly UserManager<IdentityUser> _userManager;

    public AuthController(IConfiguration config, UserManager<IdentityUser> userManager)
    {
        _config = config;
        _userManager = userManager;
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<ActionResult<TokenResponse>> Login([FromBody] LoginRequest request)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);
        if (user is null || !await _userManager.CheckPasswordAsync(user, request.Password))
            return Unauthorized(new { message = "Invalid email or password" });

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id),
            new(ClaimTypes.Email, user.Email!),
            new(ClaimTypes.Name, user.Email!)
        };

        var roles = await _userManager.GetRolesAsync(user);
        claims.AddRange(roles.Select(role => new Claim(ClaimTypes.Role, role)));

        var accessToken = GenerateAccessToken(claims);
        var refreshToken = GenerateRefreshToken();

        return Ok(new TokenResponse(accessToken, refreshToken, DateTime.UtcNow.AddMinutes(15)));
    }

    private string GenerateAccessToken(IEnumerable<Claim> claims)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(15),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
```

---

## ASP.NET Core Identity

```bash
dotnet add package Microsoft.AspNetCore.Identity.EntityFrameworkCore
```

### Setup

```csharp
public class AppDbContext : IdentityDbContext<IdentityUser>
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }
}

// Program.cs
builder.Services.AddIdentity<IdentityUser, IdentityRole>(options =>
{
    options.Password.RequiredLength = 8;
    options.Password.RequireDigit = true;
    options.Password.RequireUppercase = true;
    options.Password.RequireLowercase = true;
    options.Password.RequireNonAlphanumeric = false;
    options.Lockout.MaxFailedAccessAttempts = 5;
    options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
    options.User.RequireUniqueEmail = true;
})
.AddEntityFrameworkStores<AppDbContext>()
.AddDefaultTokenProviders();
```

| Service | Purpose |
|---------|---------|
| `UserManager<IdentityUser>` | Create/update/delete users, manage passwords and roles |
| `SignInManager<IdentityUser>` | Sign in/out, two-factor authentication |
| `RoleManager<IdentityRole>` | Create/update/delete roles |

### Registration Endpoint

```csharp
[HttpPost("register")]
[AllowAnonymous]
public async Task<ActionResult> Register([FromBody] RegisterRequest request)
{
    var user = new IdentityUser { UserName = request.Email, Email = request.Email };
    var result = await _userManager.CreateAsync(user, request.Password);

    if (!result.Succeeded)
        return BadRequest(new { errors = result.Errors.Select(e => e.Description) });

    await _userManager.AddToRoleAsync(user, "User");
    return Ok(new { message = "Registration successful" });
}
```

---

## Authorization — `[Authorize]`, Roles & Policies

### Simple Authentication Check

```csharp
[Authorize]                           // Any authenticated user
[HttpGet("profile")]
public ActionResult GetProfile() { ... }

[AllowAnonymous]                      // Public (overrides controller-level)
[HttpPost("login")]
public ActionResult Login() { ... }
```

### Role-Based Authorization

```csharp
[Authorize(Roles = "Admin")]           // Admin only
[HttpDelete("{id}")]
public ActionResult DeleteUser(int id) { ... }

[Authorize(Roles = "Admin,Manager")]   // Admin OR Manager
[HttpGet("reports")]
public ActionResult GetReports() { ... }
```

### Policy-Based Authorization (recommended for production)

```csharp
// Program.cs
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("CanEditTask", policy =>
        policy.RequireClaim("permission", "tasks:edit"));

    options.AddPolicy("AdminOnly", policy =>
        policy.RequireRole("Admin"));

    options.AddPolicy("AtLeast18", policy =>
        policy.RequireAssertion(context =>
            context.User.HasClaim(c => c.Type == "DateOfBirth") &&
            DateTime.Parse(context.User.FindFirst("DateOfBirth")!.Value)
                .AddYears(18) <= DateTime.Today));
});

// On controller/action
[Authorize(Policy = "CanEditTask")]
[HttpPut("{id}")]
public ActionResult UpdateTask(int id) { ... }
```

---

## Refresh Tokens — Secure Token Rotation

```csharp
public class RefreshToken
{
    public int Id { get; set; }
    public string Token { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
    public bool IsRevoked { get; set; }
    public string? ReplacedByToken { get; set; }     // Chain for theft detection
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
```

### Refresh Endpoint with Theft Detection

```csharp
[HttpPost("refresh")]
[AllowAnonymous]
public async Task<ActionResult<TokenResponse>> Refresh([FromBody] RefreshRequest request)
{
    var storedToken = await _context.RefreshTokens
        .FirstOrDefaultAsync(rt => rt.Token == request.RefreshToken);

    if (storedToken is null || storedToken.IsRevoked || storedToken.ExpiresAt < DateTime.UtcNow)
        return Unauthorized(new { message = "Invalid or expired refresh token" });

    // Detect token theft: already-used token is being reused
    if (storedToken.ReplacedByToken is not null)
    {
        await _context.RefreshTokens
            .Where(rt => rt.UserId == storedToken.UserId)
            .ExecuteUpdateAsync(s => s.SetProperty(rt => rt.IsRevoked, true));
        return Unauthorized(new { message = "Security alert: token reuse detected" });
    }

    // Rotate: revoke old, issue new
    storedToken.IsRevoked = true;
    var newRefreshToken = GenerateRefreshToken();
    storedToken.ReplacedByToken = newRefreshToken;

    _context.RefreshTokens.Add(new RefreshToken
    {
        Token = newRefreshToken,
        UserId = storedToken.UserId,
        ExpiresAt = DateTime.UtcNow.AddDays(7)
    });
    await _context.SaveChangesAsync();

    var user = await _userManager.FindByIdAsync(storedToken.UserId);
    var newAccessToken = GenerateAccessToken(await GetClaimsForUser(user!));

    return Ok(new TokenResponse(newAccessToken, newRefreshToken, DateTime.UtcNow.AddMinutes(15)));
}
```

> [!TIP]
> The `ReplacedByToken` field enables **theft detection**: if a revoked token is reused, all tokens for that user are immediately invalidated, alerting them to a breach.

---

## Password Security

ASP.NET Core Identity uses **PBKDF2 with HMAC-SHA512** — a strong, time-tested password hashing algorithm with unique salts per user.

### Custom Password Validator

```csharp
public class NoCommonPasswordsValidator : IPasswordValidator<IdentityUser>
{
    private static readonly HashSet<string> CommonPasswords =
        ["Password123!", "Admin123!", "Qwerty123!", "Welcome1!", "Letmein123!"];

    public Task<IdentityResult> ValidateAsync(UserManager<IdentityUser> manager,
        IdentityUser user, string? password)
    {
        if (password is not null && CommonPasswords.Contains(password))
            return Task.FromResult(IdentityResult.Failed(
                new IdentityError { Description = "This password is too common." }));
        return Task.FromResult(IdentityResult.Success);
    }
}

// Register:
builder.Services.AddScoped<IPasswordValidator<IdentityUser>, NoCommonPasswordsValidator>();
```

### JWT Security Checklist

- ✅ Store secrets in User Secrets (dev) / Key Vault (prod)
- ✅ Use HTTPS everywhere, enable HSTS
- ✅ Short access token lifetimes (5–15 minutes)
- ✅ Set `ClockSkew = TimeSpan.Zero`
- ✅ Validate issuer, audience, and signing key
- ✅ Never store sensitive data in JWT payload
- ✅ Implement token rotation for refresh tokens
- ✅ Revoke refresh tokens on logout

---

## 🧪 Practice Labs

### Lab 1 — JWT Generation & Validation (50 min)

1. `dotnet new webapi -n JwtAuthLab --use-controllers`
2. Install `JwtBearer` and `Identity.EntityFrameworkCore` packages
3. Configure JWT in `Program.cs` with `ClockSkew = TimeSpan.Zero`
4. `AuthController` with `POST /api/auth/register` and `POST /api/auth/login`
5. `TasksController` with `[Authorize]` on protected endpoints, `[AllowAnonymous]` on public
6. Test: public endpoint works without token, protected returns 401, valid token succeeds

### Lab 2 — Roles & Policy-Based Authorization (40 min)

1. Assign roles during registration (User, Admin)
2. `[Authorize(Roles = "Admin")]` on delete endpoint
3. Register `"CanEditTask"` policy requiring `"permission"` claim
4. Add custom claim during login; protect update endpoint with policy
5. Test: regular user → 403 on admin endpoints, admin → success

### Lab 3 — Refresh Token System (30 min)

1. `RefreshToken` entity with EF Core migration
2. `POST /api/auth/refresh` with rotation and theft detection
3. Test: login → refresh → verify new tokens work
4. Test: reuse old refresh token → security alert, all tokens revoked

---

## 📝 Assignment — Secure Task API

Build a **Secure Task API** with full authentication and authorization:

### Requirements

1. **User Management:** Register, login, refresh, logout, `GET /api/auth/me`
2. **Roles:** Admin and User; Admin can delete tasks and list all users
3. **Policies:** `CanEditTask` (permission claim), `MinimumAge` (DateOfBirth claim ≥ 18)
4. **JWT:** 15-min access token, 7-day refresh token with rotation and theft detection
5. **Task CRUD:** Users see only their own tasks; Admins see all tasks
6. **Security:** Custom password validator, lockout after 5 failures, `[ProducesResponseType]` on all endpoints

### Optional Bonus Assignments

1. **Two-Factor Auth:** Enable TOTP-based 2FA using Identity's built-in support
2. **Role Seeding:** Seed Admin and User roles on startup with `UseSeeding`
3. **Account Lockout Dashboard:** `GET /api/admin/locked-accounts` listing locked users

**Submission:** Project folder with README documenting all endpoints and security architecture.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Authentication Overview](https://learn.microsoft.com/en-us/aspnet/core/security/authentication/?view=aspnetcore-10.0) | Auth middleware and schemes. |
| [JWT Bearer Auth](https://learn.microsoft.com/en-us/aspnet/core/security/authentication/jwt?view=aspnetcore-10.0) | JWT configuration guide. |
| [ASP.NET Core Identity](https://learn.microsoft.com/en-us/aspnet/core/security/authentication/identity?view=aspnetcore-10.0) | Identity setup and usage. |
| [Authorization](https://learn.microsoft.com/en-us/aspnet/core/security/authorization/introduction?view=aspnetcore-10.0) | Role and policy-based authorization. |
| [Policy-Based Authorization](https://learn.microsoft.com/en-us/aspnet/core/security/authorization/policies?view=aspnetcore-10.0) | Custom policies and requirements. |

---

## 📌 Key Takeaways

- **Authentication** verifies identity; **authorization** checks permissions — separate middleware
- **JWT** is a signed, self-contained token with claims — validated on every request
- **`ClockSkew = TimeSpan.Zero`** enforces exact token expiration (remove the 5-min default)
- **ASP.NET Core Identity** provides `UserManager`, `SignInManager`, `RoleManager` for user management
- **Policy-based authorization** is more flexible than role-based — recommended for production
- **Refresh token rotation** with theft detection prevents stolen tokens from long-term misuse
- **Never** store secrets in source control — use User Secrets (dev) and Key Vault (prod)

---

*Next Lecture: [Lecture 43 — Global Error Handling, Logging & API Versioning](./43%20-%20Global%20Error%20Handling,%20Logging%20%26%20API%20Versioning.md)*