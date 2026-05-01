# Lecture 26: Angular Routing & Navigation

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Set up routing with `provideRouter()` and standalone routes
- Define component routes, redirects, and wildcard (404) routes
- Read route parameters, query parameters, and fragments with `ActivatedRoute`
- Build nested layouts with child routes and `<router-outlet>`
- Protect routes with functional guards (`CanActivateFn`, `CanDeactivateFn`)
- Lazy-load features with `loadComponent` and `loadChildren`
- Enable smooth page transitions with `withViewTransitions()`

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Router setup: `provideRouter()`, `Routes` array, `<router-outlet>`
- Route types: component, redirect, wildcard/404
- Route parameters (`:id`), query params, fragments
- `ActivatedRoute` service: Observable vs snapshot
- Child routes & nested outlets
- Functional guards: `CanActivateFn`, `CanDeactivateFn`, `RedirectCommand`
- Resolvers for pre-fetching data
- Lazy loading: `loadComponent`, `loadChildren`
- View Transitions API

### Part 2 — Practice / Lab (90–120 min)

- Multi-page SPA with nested routes and 404 handling
- Functional route guards for authentication
- Lazy-load a feature and measure bundle sizes

---

## Router Setup — `provideRouter()`

In Angular v21, routing uses the standalone API — no `RouterModule.forRoot()` needed.

### Step 1 — Define Routes

```ts
// app.routes.ts
import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { AboutComponent } from './about/about.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'about', component: AboutComponent },
];
```

### Step 2 — Register in `app.config.ts`

```ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
  ],
};
```

### Step 3 — Place `<router-outlet>` in Root Template

```html
<!-- app.component.html -->
<nav>
  <a routerLink="/">Home</a>
  <a routerLink="/about">About</a>
</nav>
<router-outlet />
```

The `<router-outlet>` is where Angular renders the component matching the current URL — a dynamic placeholder.

> [!NOTE]
> Every Angular CLI project includes routing by default. The `provideRouter()` call is already in `app.config.ts`. There's no `AppModule` and no `RouterModule.forRoot()`.

---

## Route Types

### Component Route — Load a Component

```ts
{ path: 'home', component: HomeComponent }
```

### Redirect Route — Forward to Another URL

```ts
{ path: '', redirectTo: '/home', pathMatch: 'full' }
```

`pathMatch: 'full'` ensures the redirect only triggers when the **entire** URL matches the path.

### Wildcard Route (404) — Catch Undefined URLs

```ts
{ path: '**', component: NotFoundComponent }
```

> [!IMPORTANT]
> Route order matters — Angular matches **top-to-bottom** and uses the first match. The wildcard `**` route must always be **last**; otherwise it catches everything.

### Complete Example

```ts
export const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'about', component: AboutComponent },
  { path: '**', component: NotFoundComponent },   // Always last
];
```

---

## Route Parameters — `:id`

Route parameters embed variable parts in the URL:

```ts
{ path: 'product/:id', component: ProductDetailComponent }
```

Now `/product/42`, `/product/99`, etc. all route to `ProductDetailComponent`.

### Reading Parameters with `ActivatedRoute`

```ts
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  template: `<h1>Product {{ productId() }}</h1>`
})
export class ProductDetailComponent {
  private route = inject(ActivatedRoute);
  productId = signal('');

  constructor() {
    this.route.params.subscribe(params => {
      this.productId.set(params['id']);
    });
  }
}
```

### Snapshot vs Observable

| Approach | When to Use |
|----------|------------|
| `route.snapshot.paramMap.get('id')` | Component is **destroyed and recreated** on each navigation |
| `route.params.subscribe(...)` | Component is **reused** for different parameters (e.g., `/product/42` → `/product/99`) |

> [!TIP]
> Default to the **Observable** approach — it's always safe. Use `snapshot` only when you're certain the component is recreated on every navigation.

---

## Query Parameters, Fragments & RouterLink

### Link with Query Params and Fragment

```html
<a
  [routerLink]="['/products']"
  [queryParams]="{ category: 'electronics', sort: 'price' }"
  fragment="best-sellers"
>
  Electronics
</a>
```

Result URL: `/products?category=electronics&sort=price#best-sellers`

### Reading Query Params

```ts
this.route.queryParams.subscribe(params => {
  console.log(params['category']);   // 'electronics'
  console.log(params['sort']);       // 'price'
});
```

### `queryParamsHandling` — Merging Params

| Strategy | Behaviour |
|----------|----------|
| *(default)* | Replaces all existing query params |
| `'preserve'` | Keeps existing, ignores new |
| `'merge'` | Merges new with existing |

### `RouterLinkActive` — Highlight Active Links

```html
<nav>
  <a routerLink="/home" routerLinkActive="active-link" ariaCurrentWhenActive="page">Home</a>
  <a routerLink="/products" routerLinkActive="active-link" ariaCurrentWhenActive="page">Products</a>
</nav>
```

For exact matching (so `/products` doesn't highlight for `/products/42`):

```html
<a routerLink="/products" routerLinkActive="active-link"
   [routerLinkActiveOptions]="{ exact: true }">Products</a>
```

---

## Programmatic Navigation

Use `Router.navigate()` for navigation triggered by logic (after login, form submission, etc.):

```ts
import { Router } from '@angular/router';

export class LoginComponent {
  private router = inject(Router);

  onLoginSuccess(): void {
    this.router.navigate(['/dashboard']);
  }

  goToProduct(id: number): void {
    this.router.navigate(['/product', id]);
  }

  goWithQueryParams(): void {
    this.router.navigate(['/products'], {
      queryParams: { category: 'books' },
      fragment: 'new-arrivals',
    });
  }
}
```

### Common Options

| Option | Purpose |
|--------|---------|
| `queryParams` | Set query string parameters |
| `fragment` | Set the `#fragment` |
| `replaceUrl` | Replace URL in history (no back button) |
| `skipLocationChange` | Navigate without updating the address bar |

---

## Child Routes & Nested `<router-outlet>`

Child routes organise related views within a parent layout:

```ts
export const routes: Routes = [
  {
    path: 'dashboard',
    component: DashboardComponent,
    children: [
      { path: '', redirectTo: 'overview', pathMatch: 'full' },
      { path: 'overview', component: OverviewComponent },
      { path: 'analytics', component: AnalyticsComponent },
      { path: 'settings', component: SettingsComponent },
    ],
  },
];
```

### Parent Template

```html
<h2>Dashboard</h2>
<nav>
  <a routerLink="overview" routerLinkActive="active">Overview</a>
  <a routerLink="analytics" routerLinkActive="active">Analytics</a>
  <a routerLink="settings" routerLinkActive="active">Settings</a>
</nav>
<div class="dashboard-content">
  <router-outlet />   <!-- Child routes render here -->
</div>
```

Resulting URLs: `/dashboard/overview`, `/dashboard/analytics`, `/dashboard/settings`

---

## Functional Route Guards

In Angular v21, guards are **functions**, not classes. The old class-based guards (`CanActivate`, `CanDeactivate`) are legacy.

### Auth Guard

```ts
import { CanActivateFn, RedirectCommand, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  // Redirect to login
  const loginUrl = router.parseUrl('/login');
  return new RedirectCommand(loginUrl, {
    skipLocationChange: true
  });
};
```

### Applying Guards

```ts
{ path: 'checkout', component: CheckoutComponent, canActivate: [authGuard] }
```

### Factory Guard — Parameterised by Roles

```ts
export function requireRoles(allowedRoles: string[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (allowedRoles.includes(auth.role())) {
      return true;
    }
    return router.parseUrl('/unauthorized');
  };
}

// Usage:
{ path: 'admin', canActivate: [requireRoles(['ADMIN'])] }
```

### Guard Types

| Guard | Purpose |
|-------|---------|
| `CanActivateFn` | Controls access to a route |
| `CanActivateChildFn` | Controls access to child routes |
| `CanDeactivateFn` | Prevents leaving (e.g., unsaved changes) |
| `CanMatchFn` | Determines if a route matches at all |

---

## Resolvers — Pre-Fetching Data

Resolvers fetch data **before** a route is activated, ensuring the component renders with data immediately:

```ts
import { ResolveFn } from '@angular/router';
import { inject } from '@angular/core';

export const productResolver: ResolveFn<Product> = (route) => {
  const productService = inject(ProductService);
  const id = route.paramMap.get('id');
  return productService.getProduct(Number(id));
};
```

```ts
{
  path: 'product/:id',
  component: ProductDetailComponent,
  resolve: { product: productResolver }
}
```

### Binding Resolved Data to Inputs

Enable `withComponentInputBinding()`:

```ts
provideRouter(routes, withComponentInputBinding())
```

Then the component receives resolved data directly:

```ts
export class ProductDetailComponent {
  product = input.required<Product>();   // Auto-bound from resolver key 'product'
}
```

---

## Lazy Loading

Lazy loading delays fetching a component's code until the user navigates to it, reducing initial bundle size:

### Eager (Always Loaded)

```ts
import { DashboardComponent } from './dashboard/dashboard.component';
{ path: 'dashboard', component: DashboardComponent }
```

### Lazy (On Demand)

```ts
{
  path: 'dashboard',
  loadComponent: () => import('./dashboard/dashboard.component')
    .then(c => c.DashboardComponent)
}
```

### Lazy with Child Routes

```ts
{
  path: 'admin',
  loadChildren: () => import('./admin/admin.routes')
    .then(r => r.ADMIN_ROUTES)
}
```

> [!TIP]
> Lazy loading can reduce initial bundle size by 50–70%. Use it for feature areas like admin panels, reports, and settings that most users never visit.

---

## View Transitions — Smooth Page Animations

Angular integrates with the browser's native **View Transitions API**:

```ts
import { provideRouter, withViewTransitions } from '@angular/router';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withViewTransitions()),
  ],
};
```

**How it works:** The browser captures a screenshot of the old page, updates the DOM, captures the new page, and animates between them. Zero custom CSS needed for a basic cross-fade.

### Custom Animations

```css
::view-transition-old(root) {
  animation: 300ms ease-out both fade-out;
}
::view-transition-new(root) {
  animation: 300ms ease-in both slide-in;
}
```

---

## 🧪 Practice Labs

### Lab 1 — Multi-Page SPA with Nested Routes (45 min)

1. Create pages: Home (`/`), Products (`/products`), About (`/about`)
2. Add nested routes: Product List and Product Detail (`/products/:id`)
3. Build a `BreadcrumbComponent` that traverses `ActivatedRoute`
4. Add a 404 page for `**`
5. Use `RouterLinkActive` with `ariaCurrentWhenActive="page"`
6. **Bonus:** Add `/products?search=angular` query parameter filtering

### Lab 2 — Functional Route Guards (40 min)

1. Create `AuthService` with `isAuthenticated = signal(false)` and `login()`/`logout()`
2. Build `authGuard` with `CanActivateFn` — redirect to `/login` using `RedirectCommand`
3. Protect a `/checkout` route
4. Build `deactivateGuard` — warn about unsaved changes
5. Build `requireRoles()` factory guard for an `/admin` route

### Lab 3 — Lazy Loading & Bundle Analysis (35 min)

1. Create a lazy-loaded "Admin" feature with `loadComponent`
2. Run `ng build` — identify the lazy chunk in `dist/`
3. Navigate to `/admin` — watch the Network tab for the chunk download
4. Compare: load the same component eagerly and measure the difference
5. **Bonus:** Add `CanMatchFn` to prevent chunk download for non-admin users

---

## 📝 Assignment — E-Commerce SPA

Build an **E-Commerce SPA** with full routing:

### Routes

| Path | Component | Features |
|------|-----------|----------|
| `/` | Redirect to `/products` | — |
| `/products` | ProductListComponent | Product catalog |
| `/products/:id` | ProductDetailComponent | Nested, with resolver |
| `/cart` | CartComponent | Shopping cart |
| `/checkout` | CheckoutComponent | Protected by `authGuard` + `deactivateGuard` |
| `/admin` | AdminComponent | Lazy-loaded, `authGuard` + `requireRoles(['ADMIN'])` |
| `**` | NotFoundComponent | 404 page |

### Requirements

- `RouterLinkActive` with `ariaCurrentWhenActive` for accessibility
- Resolver pre-fetches product data for detail page
- Functional guards only — no class-based guards
- `withViewTransitions()` for smooth page animations
- All components standalone, `inject()` for DI, zero `any` types

**Submission:** Angular project folder with README (include route map diagram).

### Optional Bonus Assignments

1. **Category Filtering:** Add `/products?category=books` query parameter that filters the product list.
2. **CanMatchFn:** Prevent the admin chunk from downloading at all if the user lacks the ADMIN role.
3. **Guard Unit Tests:** Write unit tests for `authGuard` and `requireRoles()` using Angular's `TestBed` and `RouterTestingModule`.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Angular — Routing Overview](https://angular.dev/guide/routing) | Comprehensive routing guide with examples. |
| [Angular — ActivatedRoute](https://angular.dev/guide/routing/read-route-state) | Reading route state: params, query params, fragments. |
| [Angular — CanActivateFn](https://angular.dev/api/router/CanActivateFn) | Functional guard API reference. |
| [Angular — RouterLink](https://angular.dev/api/router/RouterLink) | Directive reference for declarative navigation. |
| [Angular — Lazy Loading](https://angular.dev/guide/ngmodules/lazy-loading) | Guide to `loadComponent` and `loadChildren`. |
| [Angular — provideRouter](https://angular.dev/api/router/provideRouter) | API reference for `provideRouter()` and its features. |

---

## 📌 Key Takeaways

- `provideRouter(routes)` in `app.config.ts` replaces `RouterModule.forRoot()`
- Define routes as a `Routes` array: `path`, `component`, `redirectTo`, `children`, `loadComponent`
- `ActivatedRoute` gives access to `params`, `queryParams`, `fragment`, and `data`
- **Functional guards** (`CanActivateFn`) are the modern, tree-shakeable way to protect routes
- **`RedirectCommand`** replaces `UrlTree` for guard redirects with more control
- **Lazy loading** with `loadComponent` / `loadChildren` reduces initial bundle size dramatically
- **`withViewTransitions()`** adds smooth page animations with zero custom CSS
- **`withComponentInputBinding()`** pipes resolver data directly into component signal inputs
- Route order matters — **`**` must always be last**

---

*Next Lecture: [Lecture 27 — Angular Services & Dependency Injection](./27%20-%20Angular%20Services%20%26%20Dependency%20Injection.md)*