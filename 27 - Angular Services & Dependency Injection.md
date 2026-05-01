# Lecture 27: Angular Services & Dependency Injection

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Create injectable services with `@Injectable({ providedIn: 'root' })`
- Inject dependencies using the `inject()` function
- Understand Angular's hierarchical injector system
- Configure providers: `useClass`, `useFactory`, `useValue`, `useExisting`
- Create type-safe `InjectionToken` for non-class dependencies
- Use RxJS `BehaviorSubject` for reactive state management in services
- Auto-clean subscriptions with `takeUntilDestroyed()`

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Angular services: `@Injectable`, singletons, `providedIn: 'root'`
- Dependency injection: `inject()` vs constructor injection
- Hierarchical injectors: component-level providers, resolution flow
- Provider types: `useClass`, `useFactory`, `useValue`, `useExisting`
- `InjectionToken` for non-class dependencies
- RxJS refresher: Observable, Subject, BehaviorSubject, operators
- Auto-cleanup with `takeUntilDestroyed()`

### Part 2 — Practice / Lab (90–120 min)

- Logging service with configurable providers
- Generic CRUD data service with BehaviorSubject
- Notification service with cross-component communication

---

## What Are Angular Services?

A **service** is a TypeScript class decorated with `@Injectable()` that provides reusable logic, data, or state:

```ts
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'   // Automatically available application-wide
})
export class LoggerService {
  log(message: string): void {
    console.log(`[Logger] ${message}`);
  }
}
```

### Key Characteristics

- **Singleton** when `providedIn: 'root'` — one shared instance, created lazily
- **Tree-shakable** — only included in the bundle if actually used
- **Decoupled from components** — services own logic and state, not templates
- **Testable** — easily mocked or replaced in unit tests

### Common Service Roles

| Role | Example |
|------|---------|
| Data fetching | `HttpClient` wrapper calling REST APIs |
| State management | `CartService` with `BehaviorSubject` |
| Authentication | `AuthService` managing tokens and sessions |
| Logging | Centralised error handler or telemetry |
| Utilities | Formatting, validation, calculations |

> [!TIP]
> Generate services with the CLI: `ng g s logger` creates `logger.service.ts` with `@Injectable({ providedIn: 'root' })` already set up.

---

## Injecting Services — The `inject()` Function

### Constructor Injection (Traditional)

```ts
@Component({ /* ... */ })
export class AppComponent {
  constructor(private logger: LoggerService) {
    this.logger.log('Constructor injection');
  }
}
```

### `inject()` Function (Modern, Recommended)

```ts
import { Component, inject } from '@angular/core';

@Component({ /* ... */ })
export class AppComponent {
  private logger = inject(LoggerService);

  doSomething(): void {
    this.logger.log('inject() function');
  }
}
```

### Why `inject()` Is Preferred

- ✅ Works in **field initialisers** — less boilerplate
- ✅ Enables functional patterns (guards, interceptors, factories)
- ✅ Easier with inheritance (no `super()` needed)
- ✅ Consistent with signal APIs (`input()`, `output()`, `viewChild()`)

> [!WARNING]
> `inject()` can only be called during **construction** (constructor or field initialiser) or inside factory functions. Calling it in `ngOnInit` or other methods throws error `NG0203`.

---

## Hierarchical Injectors

Angular doesn't have a flat injector — it uses a **hierarchy** that mirrors the component tree:

### Resolution Flow

```
Component's own providers
  → Parent component's providers
    → Route providers
      → Root injector (providedIn: 'root')
        → Platform injector
          → NullInjector (throws error)
```

### Component-Level Providers

```ts
@Component({
  providers: [UserService],   // Each instance gets its OWN UserService
  // ...
})
export class UserPanelComponent {
  private userService = inject(UserService);
}
```

### Scoping Modifiers

| Modifier | Effect |
|----------|--------|
| `@Optional()` / `{ optional: true }` | Returns `null` if no provider found |
| `@Self()` | Only look in this component's injector |
| `@SkipSelf()` | Skip this component, start from parent |
| `@Host()` | Stop at the host component |

---

## Provider Types

Providers tell Angular **what to create** and **how**:

### `useClass` — Substitute a Different Class

```ts
providers: [
  { provide: LoggerService, useClass: AdvancedLoggerService }
]
```

### `useValue` — Inject a Fixed Value

```ts
providers: [
  { provide: APP_CONFIG, useValue: { apiUrl: 'https://api.example.com' } }
]
```

### `useFactory` — Create Dynamically

```ts
providers: [
  {
    provide: ConfigService,
    useFactory: (http: HttpClient) => {
      return new ConfigService(http, window.location.hostname);
    },
    deps: [HttpClient]
  }
]
```

### `useExisting` — Alias Another Token

```ts
providers: [
  { provide: CurrentUser, useExisting: LoggedInUser }
]
```

---

## Injection Tokens

TypeScript interfaces don't exist at runtime — you can't use them as DI tokens. `InjectionToken` solves this for non-class dependencies:

```ts
import { InjectionToken } from '@angular/core';

export interface AppConfig {
  apiUrl: string;
  version: string;
}

export const APP_CONFIG = new InjectionToken<AppConfig>('app.config', {
  providedIn: 'root',
  factory: () => ({
    apiUrl: 'https://api.example.com',
    version: '1.0.0'
  })
});
```

### Injecting

```ts
@Component({ /* ... */ })
export class HeaderComponent {
  private config = inject(APP_CONFIG);

  getVersion(): string {
    return this.config.version;   // Fully typed!
  }
}
```

> [!NOTE]
> Always use `InjectionToken<T>` for configuration objects, API URLs, feature flags, and any non-class value. Never use raw strings as tokens — they cause naming collisions.

---

## RxJS Refresher for Angular

### Observable — A Stream of Values

```ts
import { Observable } from 'rxjs';

const stream$ = new Observable<string>(subscriber => {
  subscriber.next('Hello');
  subscriber.next('World');
  subscriber.complete();
});
```

### Subject — An Observable You Can Push To

```ts
import { Subject } from 'rxjs';

const eventBus = new Subject<string>();
eventBus.subscribe(val => console.log('Received:', val));
eventBus.next('Event 1');   // "Received: Event 1"
```

### BehaviorSubject — Has a Current Value

```ts
import { BehaviorSubject } from 'rxjs';

const state$ = new BehaviorSubject<number>(0);   // Initial value required
state$.subscribe(val => console.log(val));        // Logs 0 immediately
state$.next(5);                                    // Logs 5
console.log(state$.getValue());                   // 5 (synchronous read)
```

### Key Operators

| Operator | Purpose |
|----------|---------|
| `of()` | Emit fixed values: `of(1, 2, 3)` |
| `from()` | Convert array/promise to Observable |
| `interval()` | Emit incrementing number every N ms |
| `map()` | Transform each value |
| `filter()` | Keep values matching a predicate |
| `tap()` | Side effects without changing values |
| `switchMap()` | Map to inner Observable, cancel previous |
| `takeUntilDestroyed()` | Auto-unsubscribe on component destroy |

> [!IMPORTANT]
> `BehaviorSubject` is the foundation of reactive state management in Angular services. New subscribers **immediately** receive the current value — no waiting for the next emission.

---

## Auto-Cleanup with `takeUntilDestroyed()`

The #1 bug in Angular: **memory leaks from unmanaged subscriptions**. The modern solution:

```ts
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  template: `<p>Seconds: {{ seconds() }}</p>`
})
export class TimerComponent {
  seconds = signal(0);

  constructor() {
    interval(1000)
      .pipe(takeUntilDestroyed())   // Auto-unsubscribes on destroy
      .subscribe(n => this.seconds.set(n));
  }
}
```

**No `ngOnDestroy`, no `DestroyRef`, no manual cleanup.** When the component is removed from the DOM, the subscription stops automatically.

---

## 🧪 Practice Labs

### Lab 1 — Logging Service with Provider Configuration (40 min)

1. Generate `LoggerService` with `ng g s logger`
2. Create `InjectionToken<LoggerConfig>` with `minLevel` and `prefix`
3. Implement `debug()`, `info()`, `warn()`, `error()` methods
4. Expose `log$` Observable via a `Subject`
5. Override `LOGGER_CONFIG` at component level — show different prefix per component
6. Display log entries in a footer component subscribed to `log$`

### Lab 2 — Generic CRUD Data Service (45 min)

1. Create `DataService<T extends { id: number }>` with BehaviorSubject
2. Implement `getAll()`, `getById()`, `add()`, `update()`, `delete()` returning Observables
3. Inject into two unrelated components — add item in one, other updates automatically
4. Use `takeUntilDestroyed()` for all subscriptions
5. **Bonus:** Simulate latency with `delay(500)`

### Lab 3 — Notification Service (35 min)

1. Create `NotificationService` with `Subject<Notification>`
2. Component A (form) calls `addNotification('success', 'Saved!')`
3. Component B (toast container) subscribes and displays toasts
4. Component C (header badge) uses `scan()` to count unread notifications
5. **Bonus:** Auto-dismiss after 5 seconds using `delay()`

---

## 📝 Assignment — Shopping Cart Service

Build a reactive **Shopping Cart** with `BehaviorSubject` and `localStorage` persistence:

### Data Model

```ts
export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}
```

### `CartService` (`providedIn: 'root'`)

| Member | Type | Description |
|--------|------|-------------|
| `cart$` | `Observable<CartItem[]>` | Read-only stream of cart items |
| `totalItems$` | `Observable<number>` | Sum of all quantities |
| `totalPrice$` | `Observable<number>` | Sum of price × quantity |
| `isEmpty$` | `Observable<boolean>` | True when cart is empty |
| `addItem()` | Method | Add or increment quantity |
| `removeItem()` | Method | Remove by productId |
| `updateQuantity()` | Method | Set exact quantity; remove if ≤ 0 |
| `clearCart()` | Method | Empty the cart |

### Requirements

- Load initial state from `localStorage` on construction
- Persist to `localStorage` on every change
- `ProductListComponent` with "Add to Cart" buttons
- `CartComponent` showing items, quantities, total price
- `CartBadgeComponent` using `async` pipe for `totalItems$`
- All subscriptions: `async` pipe or `takeUntilDestroyed()`
- OnPush change detection, `inject()` for DI, zero `any` types

**Submission:** Angular project folder with README and screenshot.

### Optional Bonus Assignments

1. **Discount Codes:** Add `applyDiscount(code: string): Observable<number>` that validates codes (mock with `of()`). Derive `discountedTotal$` using `combineLatest`.
2. **Undo Remove:** When removing an item, show a "Undo" toast for 5 seconds. If clicked, re-add the item.
3. **Cart History:** Store cart snapshots on every change. Add `undo()` and `redo()` methods using a stack of `CartItem[]` arrays.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Angular — Dependency Injection](https://angular.dev/guide/di) | Comprehensive DI overview. |
| [Angular — Creating Services](https://angular.dev/guide/di/creating-and-using-services) | Service creation and best practices. |
| [Angular — Defining Providers](https://angular.dev/guide/di/defining-dependency-providers) | `useClass`, `useFactory`, `useValue`, `useExisting`. |
| [Angular — Hierarchical Injectors](https://angular.dev/guide/di/hierarchical-injectors) | Component-level vs root-level scoping. |
| [Angular — inject() API](https://angular.dev/api/core/inject) | Function-based DI reference. |
| [Angular — InjectionToken](https://angular.dev/api/core/InjectionToken) | Type-safe tokens for non-class values. |
| [Angular — RxJS Interop](https://angular.dev/guide/signals/rxjs-interop) | `toSignal`, `toObservable`, `takeUntilDestroyed`. |
| [RxJS Documentation](https://rxjs.dev/guide/overview) | Official RxJS guide and operator reference. |

---

## 📌 Key Takeaways

- **Services** are `@Injectable({ providedIn: 'root' })` — singletons, tree-shakable, auto-available
- Use **`inject()`** for dependency injection — cleaner than constructor injection
- Angular's **hierarchical injector** walks up the component tree to resolve dependencies
- **`useFactory`** is the most versatile provider — creates instances based on runtime conditions
- **`InjectionToken<T>`** is the type-safe way to inject config, constants, and non-class values
- **`BehaviorSubject`** is the core of reactive state management — subscribers get the current value immediately
- **`takeUntilDestroyed()`** prevents memory leaks by auto-unsubscribing on component destruction
- Services should **own state and logic**; components should **own presentation**

---

*Next Lecture: [Lecture 28 — Angular Forms — Template-Driven & Reactive](./28%20-%20Angular%20Forms%20%E2%80%94%20Template-Driven%20%26%20Reactive.md)*