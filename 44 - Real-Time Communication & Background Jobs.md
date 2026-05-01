# Lecture 44: Real-Time Communication & Background Jobs

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Explain SignalR's hub-based model and transport fallback chain (WebSockets → SSE → Long Polling)
- Create a SignalR `Hub` with client method invocation, groups, and lifecycle events
- Connect an Angular client to a SignalR hub with `@microsoft/signalr`
- Implement long-running tasks with `BackgroundService` and `PeriodicTimer`
- Use Hangfire for fire-and-forget, delayed, and recurring background jobs
- Combine SignalR and Hangfire for real-time notification delivery from background workers

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- SignalR overview: persistent connections, hubs, clients, groups
- Transport negotiation: WebSockets, Server-Sent Events, Long Polling
- Hub implementation: `Hub`, `IHubContext<T>`, `Clients.All/Caller/Group`
- Angular SignalR client: `@microsoft/signalr`, connection lifecycle, signals
- Background processing: `IHostedService`, `BackgroundService`
- Hangfire: fire-and-forget, delayed, recurring jobs, dashboard

### Part 2 — Practice / Lab (90–120 min)

- Build a real-time chat hub with SignalR
- Angular component connecting to the hub
- Hangfire recurring job for scheduled processing

---

## SignalR — The Real-Time Web

SignalR enables **server-to-client push** without polling. The server pushes content instantly to all connected clients.

```
HTTP (Polling):   Client → "Any updates?" → Server → "No" → repeat...
SignalR (Push):   Server → "New order received!" → All connected clients instantly
```

### Core Building Blocks

| Concept | Description |
|---------|-------------|
| **Hub** | Server-side class defining callable methods and raising events |
| **Connection** | Single client-server relationship, managed automatically |
| **Group** | Named collection of connections — send to all members at once |

### Transport Fallback Chain

```
1. WebSockets         ← Best: full-duplex, persistent, lowest latency
       ↓ (if unavailable)
2. Server-Sent Events ← Good: server→client streaming, HTTP-based
       ↓ (if unavailable)
3. Long Polling       ← Fallback: simulates real-time with delayed HTTP
```

SignalR automatically negotiates the best available transport — your code doesn't change.

---

## Hub Implementation

```csharp
public class ChatHub : Hub
{
    public async Task SendMessage(string user, string message)
    {
        await Clients.All.SendAsync("ReceiveMessage", user, message);
    }

    public async Task JoinGroup(string groupName)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, groupName);
        await Clients.Group(groupName).SendAsync("ReceiveMessage",
            "System", $"{Context.ConnectionId} joined {groupName}");
    }

    public override async Task OnConnectedAsync()
    {
        await Clients.All.SendAsync("UserConnected", Context.ConnectionId);
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        await Clients.All.SendAsync("UserDisconnected", Context.ConnectionId);
        await base.OnDisconnectedAsync(exception);
    }
}
```

### Client Targeting Options

| Target | Sends To |
|--------|----------|
| `Clients.All` | Every connected client |
| `Clients.Caller` | The calling client only |
| `Clients.Others` | Everyone except the caller |
| `Clients.Group("room")` | All clients in the named group |
| `Clients.User(userId)` | A specific user (by claim) |

> [!WARNING]
> The Hub class is **NOT persistent** — each method call gets a fresh instance. Never store state in hub fields. Use a database or cache for shared state.

---

## `IHubContext<T>` — Sending from Outside a Hub

```csharp
[ApiController]
[Route("api/[controller]")]
public class AnnouncementsController : ControllerBase
{
    private readonly IHubContext<ChatHub> _hubContext;

    public AnnouncementsController(IHubContext<ChatHub> hubContext)
        => _hubContext = hubContext;

    [HttpPost]
    public async Task<ActionResult> PostAnnouncement([FromBody] string message)
    {
        await _hubContext.Clients.All.SendAsync("ReceiveAnnouncement", message);
        return Ok();
    }
}
```

Inject `IHubContext<T>` into controllers, background services, or any DI-resolved class.

---

## SignalR Configuration

```csharp
// Program.cs
builder.Services.AddSignalR(options =>
{
    options.EnableDetailedErrors = builder.Environment.IsDevelopment();
    options.KeepAliveInterval = TimeSpan.FromSeconds(15);
    options.ClientTimeoutInterval = TimeSpan.FromSeconds(30);
});

var app = builder.Build();
app.UseAuthentication();
app.UseAuthorization();
app.MapHub<ChatHub>("/chat");
app.MapControllers();
app.Run();
```

---

## Angular SignalR Client

```bash
npm install @microsoft/signalr
```

```typescript
import { Injectable, signal } from '@angular/core';
import * as signalR from '@microsoft/signalr';

@Injectable({ providedIn: 'root' })
export class SignalRService {
  private hubConnection!: signalR.HubConnection;
  messages = signal<{ user: string; message: string }[]>([]);

  startConnection(): Promise<void> {
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl('https://localhost:5001/chat', {
        accessTokenFactory: () => this.authService.getToken() ?? ''
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(signalR.LogLevel.Information)
      .build();

    this.hubConnection.on('ReceiveMessage', (user: string, message: string) => {
      this.messages.update(msgs => [...msgs, { user, message }]);
    });

    return this.hubConnection.start()
      .then(() => console.log('SignalR Connected'))
      .catch(err => console.error('SignalR Error:', err));
  }

  sendMessage(user: string, message: string): Promise<void> {
    return this.hubConnection.invoke('SendMessage', user, message);
  }

  disconnect(): Promise<void> {
    return this.hubConnection?.stop();
  }
}
```

> [!TIP]
> SignalR callbacks run outside Angular's zone. Use **signals** (which trigger change detection regardless of zone) for reactive state updated by hub events.

---

## Background Jobs — `BackgroundService`

```csharp
public class TimedHostedService : BackgroundService
{
    private readonly ILogger<TimedHostedService> _logger;
    private readonly IServiceScopeFactory _scopeFactory;

    public TimedHostedService(ILogger<TimedHostedService> logger, IServiceScopeFactory scopeFactory)
    {
        _logger = logger;
        _scopeFactory = scopeFactory;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMinutes(5));
        try
        {
            while (await timer.WaitForNextTickAsync(stoppingToken))
            {
                using var scope = _scopeFactory.CreateScope();
                var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
                _logger.LogInformation("Maintenance at {Time}", DateTimeOffset.Now);
                // ... clean up expired tokens, generate reports, etc.
            }
        }
        catch (OperationCanceledException)
        {
            _logger.LogInformation("Timed service stopping.");
        }
    }
}

// Registration
builder.Services.AddHostedService<TimedHostedService>();
```

> [!IMPORTANT]
> `BackgroundService` is a **Singleton**. Inject `IServiceScopeFactory` and create scopes for Scoped services (like `DbContext`). Never inject `DbContext` directly into the constructor.

---

## Hangfire — Persistent Background Jobs

```bash
dotnet add package Hangfire.AspNetCore
dotnet add package Hangfire.SqlServer
```

```csharp
builder.Services.AddHangfire(config => config
    .SetDataCompatibilityLevel(CompatibilityLevel.Version_180)
    .UseSimpleAssemblyNameTypeSerializer()
    .UseRecommendedSerializerSettings()
    .UseSqlServerStorage(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddHangfireServer();

app.UseHangfireDashboard("/hangfire");
```

### Job Types

| Type | API | Example |
|------|-----|---------|
| **Fire-and-Forget** | `BackgroundJob.Enqueue(() => ...)` | Execute immediately |
| **Delayed** | `BackgroundJob.Schedule(() => ..., TimeSpan.FromHours(1))` | Execute after delay |
| **Recurring** | `RecurringJob.AddOrUpdate("id", () => ..., Cron.Daily)` | Execute on CRON schedule |
| **Continuation** | `BackgroundJob.ContinueJobWith(parentId, () => ...)` | Execute when parent completes |

### Recurring Job Example

```csharp
RecurringJob.AddOrUpdate(
    "nightly-sales-report",
    () => GenerateSalesReport(),
    "0 2 * * *");   // Every day at 2 AM
```

---

## Combining SignalR + Hangfire

```csharp
public class DailyDigestJob
{
    private readonly IHubContext<NotificationHub> _hubContext;
    private readonly AppDbContext _dbContext;

    public DailyDigestJob(IHubContext<NotificationHub> hubContext, AppDbContext dbContext)
    {
        _hubContext = hubContext;
        _dbContext = dbContext;
    }

    public async Task ExecuteAsync()
    {
        var activeUsers = await _dbContext.Users.Where(u => u.IsActive).ToListAsync();
        foreach (var user in activeUsers)
        {
            await _hubContext.Clients.Group($"user-{user.Id}")
                .SendAsync("ReceiveNotification", new
                {
                    Type = "digest",
                    Message = $"Your daily summary: {user.UnreadCount} new items."
                });
        }
    }
}

// Schedule at startup
RecurringJob.AddOrUpdate<DailyDigestJob>(
    "daily-digest", job => job.ExecuteAsync(), "0 8 * * *");
```

---

## 🧪 Practice Labs

### Lab 1 — Real-Time Chat Hub (45 min)

1. `dotnet new webapi -n SignalRLab`
2. `ChatHub` with `SendMessage`, `JoinRoom`, `LeaveRoom`
3. Override `OnConnectedAsync` / `OnDisconnectedAsync`
4. Map to `/chat`, test with two browser tabs
5. **Bonus:** `AnnouncementsController` using `IHubContext<ChatHub>`

### Lab 2 — Angular SignalR Client (40 min)

1. `npm install @microsoft/signalr`
2. `SignalRService` with `startConnection()`, `sendMessage()`, `disconnect()`
3. `ChatComponent` with message list and input field
4. Real-time messaging between Angular and the .NET hub
5. **Bonus:** Room support — join/leave named rooms

### Lab 3 — Hangfire Recurring Job (35 min)

1. Install Hangfire packages, configure SQL Server storage
2. `ReportService.GenerateNightlyReport()` — log simulated report
3. Schedule: every 2 minutes for testing (`"*/2 * * * *"`)
4. Open `/hangfire` dashboard, monitor execution
5. **Bonus:** Push "Report Ready" notification via SignalR when job completes

---

## 📝 Assignment — Live Notification System

Build a **Live Notification System** combining SignalR and Hangfire:

### Requirements

1. **NotificationHub:** `OnConnectedAsync` maps user to group `user-{userId}`; methods for `SendNotification`, `BroadcastAlert`, `MarkAsRead`
2. **NotificationService:** `IHubContext<NotificationHub>` for sending from controllers/services
3. **Angular Client:** `@microsoft/signalr` with `notifications` signal, automatic reconnection, bell icon with unread count
4. **Hangfire Jobs:** `DailyDigestJob` (8 AM daily), `NotificationCleanupJob` (weekly, deletes old read notifications)
5. **Persistence:** Notification entity with EF Core (Id, UserId, Type, Message, IsRead, CreatedAt)
6. **API:** `POST /api/notifications`, `GET /api/notifications` (paginated), `PUT /api/notifications/{id}/read`

### Optional Bonus Assignments

1. **Message Acknowledgement:** Track delivery status per notification
2. **Admin Broadcast:** `/api/admin/broadcast` sends to all connected users
3. **Notification Preferences:** Users configure which notification types they receive

**Submission:** Project folder with README and architecture diagram.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [SignalR Overview](https://learn.microsoft.com/en-us/aspnet/core/signalr/introduction?view=aspnetcore-10.0) | SignalR concepts. |
| [SignalR Hubs](https://learn.microsoft.com/en-us/aspnet/core/signalr/hubs?view=aspnetcore-10.0) | Hub class reference. |
| [SignalR JavaScript Client](https://learn.microsoft.com/en-us/aspnet/core/signalr/javascript-client?view=aspnetcore-10.0) | Client library. |
| [Background Tasks](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/host/hosted-services?view=aspnetcore-10.0) | Hosted services. |
| [Hangfire Documentation](https://docs.hangfire.io/en/latest/) | Job processing. |

---

## 📌 Key Takeaways

- **SignalR** abstracts WebSockets/SSE/Long Polling into a simple hub-based model
- **Hubs** are transient — never store state in hub fields; use groups for targeting
- **`IHubContext<T>`** lets you push messages from controllers, background services, or anywhere
- **`BackgroundService`** is for long-running daemons; use `IServiceScopeFactory` for scoped DI
- **Hangfire** provides persistent, retryable jobs with a monitoring dashboard
- **Combine them:** background jobs produce results → SignalR pushes them to clients in real time

---

*Next Lecture: [Lecture 45 — Advanced API Patterns — CQRS, MediatR & Caching](./45%20-%20Advanced%20API%20Patterns%20%E2%80%94%20CQRS,%20MediatR%20%26%20Caching.md)*