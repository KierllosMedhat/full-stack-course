# Lecture 29: HTTP Client & API Integration

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Use Angular's `HttpClient` for typed CRUD operations: `get<T>`, `post<T>`, `put<T>`, `delete<T>`
- Configure requests with headers, query params, and response options
- Write functional interceptors (`HttpInterceptorFn`) for auth tokens, logging, and error mapping
- Handle errors with `catchError`, `retry`, and user-friendly UI states
- Track file upload progress with `reportProgress` and `observe: 'events'`
- Understand the experimental `httpResource` signal-based API

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- `HttpClient` in Angular v21: built-in by default
- Typed CRUD: `get<T>()`, `post<T>()`, `put<T>()`, `delete<T>()`
- Request configuration: headers, params, `observe`, `responseType`
- Functional interceptors: auth tokens, logging, error mapping
- Error handling: `catchError`, `retry`, loading/error states
- Upload progress and request cancellation
- Preview: `httpResource` (experimental)

### Part 2 — Practice / Lab (90–120 min)

- Build a typed API service layer with full CRUD
- Implement a JWT token interceptor
- Create error-handling with toast notifications

---

## HttpClient in Angular v21

Angular v21 simplifies HTTP: `HttpClient` is **automatically provided** — no manual setup needed for basic use.

```ts
import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  template: `@for (u of users(); track u.id) { <p>{{ u.name }}</p> }`
})
export class UsersComponent {
  private http = inject(HttpClient);
  users = signal<any[]>([]);

  ngOnInit() {
    this.http.get<any[]>('/api/users').subscribe(data => this.users.set(data));
  }
}
```

### When You Still Need `provideHttpClient()`

When adding **interceptors**, enabling the fetch API, or configuring XSRF:

```ts
// app.config.ts
import { provideHttpClient, withInterceptors } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
```

---

## Typed CRUD Operations

`HttpClient` is **generic** — every method accepts a type parameter for end-to-end type safety:

```ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private apiUrl = '/api/products';

  getAll(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl);
  }

  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  create(product: Omit<Product, 'id'>): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, product);
  }

  update(product: Product): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/${product.id}`, product);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
```

> [!TIP]
> The type parameter is a **compile-time contract** — TypeScript checks the response shape for you. When the API changes, TypeScript catches the mismatch before runtime.

---

## Request Configuration

### Headers & Query Parameters

```ts
import { HttpHeaders, HttpParams } from '@angular/common/http';

const headers = new HttpHeaders({
  'Content-Type': 'application/json',
  'X-API-Version': '2.0'
});

const params = new HttpParams()
  .set('page', '1')
  .set('limit', '20')
  .set('sort', 'name');

this.http.get<Product[]>('/api/products', { headers, params });
```

### The `observe` Option

| `observe` Value | What the Observable Emits |
|----------------|--------------------------|
| `'body'` (default) | Parsed response body only |
| `'response'` | Full `HttpResponse<T>` (status, headers, body) |
| `'events'` | Stream of `HttpEvent<T>` — for upload progress |

### Reading Full Response

```ts
this.http.get<Product[]>('/api/products', { observe: 'response' }).subscribe(res => {
  console.log('Status:', res.status);
  console.log('Total:', res.headers.get('X-Total-Count'));
  console.log('Body:', res.body);
});
```

> [!NOTE]
> `HttpHeaders` and `HttpParams` are **immutable**. Every `.set()` returns a **new instance** — always chain: `params = params.set('page', '2')`.

---

## Functional Interceptors

Interceptors are middleware functions that inspect and modify **every** HTTP request/response:

### Auth Interceptor — Attach JWT Token

```ts
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).getToken();

  if (!token) return next(req);

  const authReq = req.clone({
    setHeaders: { Authorization: `Bearer ${token}` }
  });

  return next(authReq);
};
```

### Logging Interceptor — Measure Duration

```ts
import { tap } from 'rxjs';

export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  const start = Date.now();
  return next(req).pipe(
    tap(() => console.log(`${req.method} ${req.url} — ${Date.now() - start}ms`))
  );
};
```

### Error Interceptor — User-Friendly Messages

```ts
import { catchError, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notification = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'An unexpected error occurred.';
      if (error.status === 0) message = 'Network error — check your connection.';
      else if (error.status === 401) message = 'Session expired. Please log in.';
      else if (error.status === 403) message = 'You lack permission for this action.';
      else if (error.status === 404) message = 'Resource not found.';
      else if (error.status >= 500) message = 'Server error — try again later.';

      notification.error(message);
      return throwError(() => new Error(message));
    })
  );
};
```

### Registering Interceptors

```ts
// app.config.ts
provideHttpClient(
  withInterceptors([loggingInterceptor, authInterceptor, errorInterceptor])
)
```

> [!IMPORTANT]
> **Request order:** left → right (logging → auth → error → network). **Response order:** right → left (network → error → auth → logging). This pipeline model is identical to Express.js / ASP.NET Core middleware.

---

## Error Handling Patterns

### Component-Level Error Handling

```ts
@Component({
  template: `
    @if (loading()) {
      <p>Loading...</p>
    } @else if (error()) {
      <p class="error">{{ error() }}</p>
    } @else {
      @for (product of products(); track product.id) {
        <product-card [product]="product" />
      }
    }
  `
})
export class ProductListComponent {
  products = signal<Product[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  constructor() {
    inject(HttpClient).get<Product[]>('/api/products').pipe(
      retry({ count: 2, delay: 500 })
    ).subscribe({
      next: data => { this.products.set(data); this.loading.set(false); },
      error: err => { this.error.set(err.message); this.loading.set(false); }
    });
  }
}
```

### The Three States Rule

Always handle **loading**, **success**, and **error** in every async UI component.

---

## Upload Progress

Track file upload progress with `reportProgress: true` and `observe: 'events'`:

```ts
import { HttpEventType } from '@angular/common/http';

uploadFile(file: File): Observable<number> {
  const formData = new FormData();
  formData.append('file', file, file.name);

  return this.http.post('/api/upload', formData, {
    reportProgress: true,
    observe: 'events',
  }).pipe(
    map(event => {
      if (event.type === HttpEventType.UploadProgress) {
        return Math.round(100 * event.loaded / (event.total ?? file.size));
      }
      if (event.type === HttpEventType.Response) return 100;
      return 0;
    })
  );
}
```

```html
@if (progress() > 0 && progress() < 100) {
  <progress [value]="progress()" max="100"></progress>
}
```

---

## Preview: `httpResource` (Experimental)

`httpResource` wraps `HttpClient` with signals — reactive, auto-cancelling, with built-in state:

```ts
import { httpResource } from '@angular/common/http';

product = httpResource<Product>(() => `/api/products/${this.productId()}`);
```

```html
@if (product.isLoading()) { <p>Loading...</p> }
@else if (product.error()) { <p>Error loading product.</p> }
@else if (product.hasValue()) {
  <h1>{{ product.value().name }}</h1>
}
```

| Feature | `HttpClient` | `httpResource` |
|---------|-------------|---------------|
| Returns | `Observable<T>` | `WritableResource<T>` (signal) |
| Reactivity | Manual subscription | Auto re-fetch on signal change |
| State | Custom signals needed | Built-in `.isLoading()`, `.error()`, `.hasValue()` |
| Mutations | Full CRUD | GET only — use `HttpClient` for POST/PUT/DELETE |
| Status | **Stable** | **Experimental** |

> [!WARNING]
> `httpResource` is experimental — the API may change. Use standard `HttpClient` for production today.

---

## 🧪 Practice Labs

### Lab 1 — Typed API Service Layer (50 min)

1. Generate `ProductService` with `ng g s product`
2. Define `Product` interface, implement `getAll()`, `getById()`, `create()`, `update()`, `delete()`
3. Add pagination with `HttpParams` (page, pageSize)
4. Use `retry(2)` on GET methods
5. Inject into a component — display with loading/error/success states
6. Connect to `https://jsonplaceholder.typicode.com/posts` as mock API

### Lab 2 — JWT Token Interceptor (40 min)

1. Create `AuthService` with `getToken()` returning a fake JWT
2. Build `authInterceptor` using `HttpInterceptorFn`
3. Register with `provideHttpClient(withInterceptors([...]))`
4. Verify token appears in Network tab headers
5. Add `loggingInterceptor` — observe execution order

### Lab 3 — Error Handling with Toast Notifications (30 min)

1. Build `errorInterceptor` that maps status codes to messages
2. Create `NotificationService` with `Subject<string>`
3. Build toast component subscribed to notifications
4. Force a 404 — verify toast appears
5. **Bonus:** Add `retry({ count: 3, delay: 1000 })` before `catchError`

---

## 📝 Assignment — Blog Dashboard

Build a **Blog Dashboard** with full CRUD, pagination, and error handling:

### Features

1. **Article List** — paginated GET with search filter (`HttpParams`)
2. **Create/Edit Article** — POST/PUT with reactive form and image upload (progress bar)
3. **Delete Article** — DELETE with confirmation dialog
4. **Auth Interceptor** — attaches JWT token to all requests
5. **Error Interceptor** — maps errors to toast notifications
6. **Loading States** — spinner during requests, error messages on failure

### Requirements

- Typed `ArticleService` with full CRUD
- Functional interceptors (no class-based)
- `retry(2)` on GET, no retry on POST/PUT/DELETE
- Upload progress bar for image uploads
- All components standalone, OnPush, `inject()`, zero `any` types

**Submission:** Angular project folder with README and screenshots.

### Optional Bonus Assignments

1. **Optimistic Updates:** On delete, remove the article from the UI immediately. If the API call fails, restore it and show an error toast.
2. **`httpResource` Migration:** Refactor the article list to use `httpResource` instead of manual `HttpClient` subscription. Compare the code volume.
3. **Request Caching Interceptor:** Build an interceptor that caches GET responses for 30 seconds using a `Map<string, { data: any; timestamp: number }>`.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Angular — HttpClient Guide](https://angular.dev/guide/http) | Comprehensive HTTP guide with examples. |
| [Angular — HttpClient API](https://angular.dev/api/common/http/HttpClient) | Full API reference for all HTTP methods. |
| [Angular — HTTP Interceptors](https://angular.dev/guide/http/interceptors) | Functional interceptor patterns and registration. |
| [Angular — httpResource (Experimental)](https://angular.dev/api/common/http/httpResource) | Signal-based data fetching API. |
| [Angular — Making Requests](https://angular.dev/guide/http/making-requests) | Request configuration, headers, params. |
| [JSONPlaceholder](https://jsonplaceholder.typicode.com/) | Free mock REST API for testing and prototyping. |

---

## 📌 Key Takeaways

- `HttpClient` is **built-in by default** in Angular v21 — zero setup for basic use
- Always use **typed generics**: `get<Product[]>()`, `post<Product>()` for compile-time safety
- **Functional interceptors** are the modern approach — pure functions, not classes
- `req.clone()` is mandatory — `HttpRequest` objects are **immutable**
- Always handle **three states**: loading, success, error in every async component
- Use `retry()` on GET requests for transient failures — **avoid retrying POST/DELETE**
- `reportProgress: true` + `observe: 'events'` enables file upload progress tracking
- `httpResource` (experimental) auto-fetches and auto-cancels — the future of Angular data fetching
- `takeUntilDestroyed()` prevents memory leaks from HTTP subscriptions

---

*Next Lecture: [Lecture 30 — Angular Material & Component Libraries](./30%20-%20Angular%20Material%20%26%20Component%20Libraries.md)*