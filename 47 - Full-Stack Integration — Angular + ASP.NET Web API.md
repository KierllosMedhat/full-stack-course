# Lecture 47: Full-Stack Integration — Angular + ASP.NET Web API

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Configure CORS in ASP.NET Core to accept requests from Angular
- Set up an Angular dev proxy (`proxy.conf.json`) to avoid CORS issues locally
- Create typed Angular services that mirror .NET API DTOs
- Implement a JWT authentication flow: login → token storage → HTTP interceptor
- Build an `authInterceptor` that attaches tokens and handles 401/refresh automatically
- Map ProblemDetails errors to user-friendly messages with an `errorInterceptor`
- Implement loading states, optimistic updates, and error boundaries with signals
- Deploy an integrated Angular + .NET application (same-origin or CORS)

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- CORS: why browsers block cross-origin requests, server-side configuration
- Angular proxy: `proxy.conf.json` for development-time CORS workaround
- Typed HTTP clients: Angular services mirroring .NET DTOs
- Authentication flow: login → JWT storage → `authInterceptor`
- Error handling: `errorInterceptor` mapping ProblemDetails to toasts
- Real-world data flow: loading states, optimistic updates, error boundaries
- Deployment: Kestrel port binding, static file serving, `MapFallbackToFile`

### Part 2 — Practice / Lab (90–120 min)

- Configure CORS and Angular proxy
- Implement login/logout flow with JWT interceptors
- Connect Angular task manager to .NET API with full CRUD

---

## CORS — Cross-Origin Resource Sharing

When Angular (`http://localhost:4200`) calls the .NET API (`https://localhost:5001`), the **browser** blocks the request — different origins violate the Same-Origin Policy.

```csharp
// Program.cs
builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularApp", policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

app.UseCors("AngularApp");  // Before UseAuthentication
app.UseAuthentication();
app.UseAuthorization();
```

> [!WARNING]
> Never use `AllowAnyOrigin()` in production. Always specify exact trusted origins. `AllowAnyOrigin()` + `AllowCredentials()` is explicitly blocked by ASP.NET Core.

---

## Angular Proxy — Development Workaround

### `src/proxy.conf.json`

```json
{
  "/api": {
    "target": "https://localhost:5001",
    "secure": false,
    "changeOrigin": true,
    "logLevel": "debug"
  }
}
```

### Register in `angular.json`

```json
"serve": {
  "options": {
    "proxyConfig": "src/proxy.conf.json"
  }
}
```

### Use Relative URLs in Services

```typescript
// ✅ Relative — proxied automatically
this.http.get<Product[]>('/api/products');

// ❌ Absolute — triggers CORS issues
this.http.get<Product[]>('https://localhost:5001/api/products');
```

```
Browser → GET /api/products (to :4200)
  → Angular proxy intercepts → Forwards to https://localhost:5001/api/products
  → API responds → Proxy returns response → Browser sees same-origin ✅
```

> [!NOTE]
> The proxy is **development only**. In production, use proper CORS or serve Angular from the .NET app's `wwwroot/`.

---

## Typed HTTP Clients

```typescript
// product.model.ts — mirrors .NET DTOs
export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
}

export interface PagedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}
```

```typescript
@Injectable({ providedIn: 'root' })
export class ProductService {
  #http = inject(HttpClient);
  #apiUrl = '/api/products';

  getAll(page = 1, pageSize = 10): Observable<PagedResponse<Product>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    return this.#http.get<PagedResponse<Product>>(this.#apiUrl, { params }).pipe(
      retry({ count: 2, delay: 500 }),
      catchError(this.#handleError)
    );
  }

  getById(id: number): Observable<Product> {
    return this.#http.get<Product>(`${this.#apiUrl}/${id}`);
  }

  create(product: Omit<Product, 'id'>): Observable<Product> {
    return this.#http.post<Product>(this.#apiUrl, product);
  }

  update(id: number, product: Partial<Product>): Observable<Product> {
    return this.#http.put<Product>(`${this.#apiUrl}/${id}`, product);
  }

  delete(id: number): Observable<void> {
    return this.#http.delete<void>(`${this.#apiUrl}/${id}`);
  }

  #handleError(error: HttpErrorResponse): Observable<never> {
    return throwError(() => new Error(error.message || 'Server error'));
  }
}
```

> [!TIP]
> TypeScript interfaces mirror .NET DTOs. System.Text.Json serialises with **camelCase** by default — property names match automatically.

---

## Authentication Flow — JWT Interceptor

### AuthService

```typescript
@Injectable({ providedIn: 'root' })
export class AuthService {
  #http = inject(HttpClient);
  #router = inject(Router);

  #accessToken = signal<string | null>(localStorage.getItem('accessToken'));
  #refreshToken = signal<string | null>(localStorage.getItem('refreshToken'));
  isAuthenticated = computed(() => !!this.#accessToken());

  login(request: LoginRequest): Observable<TokenResponse> {
    return this.#http.post<TokenResponse>('/api/auth/login', request).pipe(
      tap(response => this.#storeTokens(response))
    );
  }

  refreshToken(): Observable<TokenResponse> {
    return this.#http.post<TokenResponse>('/api/auth/refresh', {
      refreshToken: this.#refreshToken()
    }).pipe(tap(response => this.#storeTokens(response)));
  }

  logout(): void {
    this.#http.post('/api/auth/logout', {}).subscribe();
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    this.#accessToken.set(null);
    this.#refreshToken.set(null);
    this.#router.navigate(['/login']);
  }

  getAccessToken(): string | null { return this.#accessToken(); }

  #storeTokens(response: TokenResponse): void {
    this.#accessToken.set(response.accessToken);
    this.#refreshToken.set(response.refreshToken);
    localStorage.setItem('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);
  }
}
```

### Auth Interceptor (Functional)

```typescript
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Attach JWT to all non-auth requests
  const token = authService.getAccessToken();
  if (token && !req.url.includes('/auth/')) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !req.url.includes('/auth/refresh')) {
        return authService.refreshToken().pipe(
          switchMap(response => {
            const retryReq = req.clone({
              setHeaders: { Authorization: `Bearer ${response.accessToken}` }
            });
            return next(retryReq);
          }),
          catchError(() => {
            authService.logout();
            return throwError(() => error);
          })
        );
      }
      return throwError(() => error);
    })
  );
};

// Registration
provideHttpClient(withInterceptors([authInterceptor, errorInterceptor]))
```

---

## Error Interceptor — ProblemDetails Mapping

```typescript
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notification = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'An unexpected error occurred.';

      if (error.status === 0)   message = 'Unable to connect to the server.';
      else if (error.status === 400) {
        const details = error.error;
        message = details?.errors
          ? Object.values(details.errors).flat().join('\n')
          : details?.detail || 'Invalid request.';
      }
      else if (error.status === 401) message = 'Session expired. Please log in again.';
      else if (error.status === 403) message = 'You do not have permission.';
      else if (error.status === 404) message = 'Resource not found.';
      else if (error.status === 429) message = 'Too many requests. Try again shortly.';
      else if (error.status >= 500)  message = 'A server error occurred.';

      notification.error(message);
      return throwError(() => error);
    })
  );
};
```

---

## Loading States & Optimistic Updates

### Three-State Pattern

```html
@if (loading()) {
  <spinner-component />
} @else if (error()) {
  <error-message [message]="error()" (retry)="loadData()" />
} @else {
  @for (product of products(); track product.id) {
    <product-card [product]="product" />
  } @empty {
    <p>No products found.</p>
  }
}
```

### Optimistic Update

```typescript
toggleCompleted(taskId: string): void {
  // 1. Update UI immediately
  this.tasks.update(tasks =>
    tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t));

  // 2. Send request
  this.#taskService.toggle(taskId).subscribe({
    error: () => {
      // 3. Revert on failure
      this.tasks.update(tasks =>
        tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t));
      this.#notification.error('Failed to update task');
    }
  });
}
```

---

## Deployment — Integrated (Same-Origin)

```csharp
var app = builder.Build();

app.UseDefaultFiles();                      // Serve index.html for root
app.UseStaticFiles();                       // Serve Angular from wwwroot/
app.MapFallbackToFile("index.html");        // Support Angular deep links

app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();
```

> [!IMPORTANT]
> `MapFallbackToFile("index.html")` is critical — without it, refreshing on `/products/42` returns 404 because the server doesn't have a file at that path. The fallback lets Angular's router handle it.

---

## 🧪 Practice Labs

### Lab 1 — CORS and Proxy (30 min)

1. Configure CORS on .NET API for `http://localhost:4200`
2. Create Angular proxy targeting the API
3. Angular service calling `GET /api/products` — verify no CORS errors
4. Compare both approaches

### Lab 2 — JWT Auth Flow with Interceptors (45 min)

1. `AuthService` with login, logout, refresh, `getAccessToken`
2. Login form with reactive form
3. `authInterceptor` — auto-attach token, handle 401 + refresh
4. `errorInterceptor` — map status codes to toast messages
5. Test: login → protected endpoint → expire → refresh → continue

### Lab 3 — Connect Angular to .NET API (45 min)

1. Replace mock data with real HTTP calls
2. Loading/error states with signals (three-state pattern)
3. Optimistic updates for task completion toggle
4. Error handling with revert and toast notification
5. **Bonus:** Real-time updates via SignalR from Lecture 44

---

## 📝 Assignment — Integrated E‑Commerce SPA

Integrate the **Angular E‑Commerce SPA** with the **ASP.NET Product Catalog API**:

### Requirements

1. **Setup:** Angular proxy for dev, integrated `wwwroot/` deployment for prod
2. **Auth:** Login/register, `authInterceptor` with auto-refresh, route guards on checkout/admin
3. **Products:** GET with pagination/search/filter, product detail, loading/error states
4. **Cart Sync:** Cart persisted via API, optimistic updates for quantity changes
5. **Orders:** `POST /api/orders`, confirmation page, `[Authorize]` enforcement
6. **Real-Time:** SignalR notifications for order status changes (Processing → Shipped → Delivered)
7. **Technical:** Standalone components, functional interceptors, signals for all state

### Optional Bonus Assignments

1. **Admin Dashboard:** Lazy-loaded with role-based route guard
2. **Dark Mode:** Toggle that persists user preference
3. **Deployment:** Integrated static files on Railway or Azure

**Submission:** Both project folders with README including architecture diagram and setup instructions.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [CORS in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/security/cors?view=aspnetcore-10.0) | Cross-origin configuration. |
| [Angular Proxy](https://angular.dev/guide/build#proxying-to-a-backend-server) | Dev proxy setup. |
| [Angular HttpClient](https://angular.dev/guide/http) | HTTP client guide. |
| [Angular Interceptors](https://angular.dev/guide/http/interceptors) | Functional interceptors. |
| [Static Files](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/static-files?view=aspnetcore-10.0) | Serving Angular from .NET. |
| [Kestrel Endpoints](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/servers/kestrel/endpoints?view=aspnetcore-10.0) | Port binding. |

---

## 📌 Key Takeaways

- **CORS** is configured on the server — specify exact origins, never `AllowAnyOrigin()` in prod
- **Angular proxy** avoids CORS during development — production needs proper CORS or same-origin
- **TypeScript interfaces** mirror .NET DTOs — camelCase serialisation aligns automatically
- **`authInterceptor`** attaches tokens and silently refreshes on 401 — centralises auth logic
- **`errorInterceptor`** maps ProblemDetails to user-friendly messages — safety net for all HTTP calls
- **Optimistic updates** improve perceived performance — revert on failure for data integrity
- **`MapFallbackToFile`** enables Angular client-side routing when served from .NET

---

*Next Lecture: [Lecture 48 — Capstone Project, DevOps & Career Preparation](./48%20-%20Capstone%20Project,%20DevOps%20%26%20Career%20Preparation.md)*