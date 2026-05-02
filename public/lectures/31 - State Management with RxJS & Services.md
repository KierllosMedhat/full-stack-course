# Lecture 31: State Management with RxJS & Services

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Distinguish between component state and application state
- Build centralised state with the "signal-in-a-service" pattern
- Use `BehaviorSubject` for reactive state (and know when to prefer it)
- Apply immutable state updates (spread, `structuredClone`)
- Create derived selectors with `computed()` and RxJS `map`
- Implement action-based updates with the command pattern
- Understand NgRx SignalStore for complex global state

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Component state vs application state
- Signal-in-a-service pattern vs `BehaviorSubject`
- Immutable state updates: spread, `structuredClone`
- Selectors: `computed()` for derived state
- Action-based updates: command pattern with `Subject`
- NgRx SignalStore overview
- The 2026 consensus: Signals for UI, RxJS for async, SignalStore for global

### Part 2 — Practice / Lab (90–120 min)

- Centralised auth state service
- Undo/redo with immutable state history
- Derived selectors for filtered/sorted views

---

## Component State vs Application State

| Feature | Component State | Application State |
|---------|----------------|-------------------|
| Owner | Single component | Centralised service |
| Lifespan | Destroyed with component | Survives navigation |
| Visibility | Private | Shared across app |
| Examples | Form values, hover state | User session, cart, products |
| Tooling | `signal()`, local variables | `providedIn: 'root'` services |

### Decision Flow

1. Only this component needs it? → **Component state** (`signal()`)
2. Siblings/children across routes need it? → **Service**
3. Complex, many consumers? → **NgRx SignalStore**

---

## The Signal-in-a-Service Pattern

Angular v21's recommended starting point for shared state:

```ts
@Injectable({ providedIn: 'root' })
export class TodoStore {
  // Private writable state
  private _todos = signal<Todo[]>([]);

  // Public read-only selectors
  todos = this._todos.asReadonly();
  completed = computed(() => this._todos().filter(t => t.completed));
  pending = computed(() => this._todos().filter(t => !t.completed));
  count = computed(() => this._todos().length);

  // Mutations
  add(title: string): void {
    this._todos.update(todos => [...todos, { id: Date.now(), title, completed: false }]);
  }

  toggle(id: number): void {
    this._todos.update(todos =>
      todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
    );
  }

  remove(id: number): void {
    this._todos.update(todos => todos.filter(t => t.id !== id));
  }
}
```

### Key Principles

- **Encapsulation:** Writable signal is private. Expose `asReadonly()` or `computed()`
- **Immutability:** Always create new objects/arrays — never mutate
- **Synchronous:** Signal updates are synchronous — deterministic testing
- **Zoneless:** Only the components reading the signal re-render

> [!TIP]
> This pattern replaces 80% of `BehaviorSubject` services. The mental model is simpler, the code is shorter, and the performance is better.

---

## BehaviorSubject — The Classic Pattern

Still valid for async-heavy state and RxJS operator chains:

```ts
@Injectable({ providedIn: 'root' })
export class AuthStore {
  private _state = new BehaviorSubject<AuthState>({
    user: null, token: null, isAuthenticated: false
  });

  state$ = this._state.asObservable();
  isAuthenticated$ = this.state$.pipe(map(s => s.isAuthenticated), distinctUntilChanged());

  login(user: User, token: string): void {
    this._state.next({ user, token, isAuthenticated: true });
  }

  logout(): void {
    this._state.next({ user: null, token: null, isAuthenticated: false });
  }
}
```

### When to Use Each

| Scenario | Use Signals | Use BehaviorSubject |
|----------|------------|-------------------|
| Synchronous UI state | ✅ | — |
| Async streams (HTTP, WebSocket) | — | ✅ |
| Template binding | `{{ store.value() }}` | `{{ store.value$ \| async }}` |
| Complex RxJS pipelines | — | ✅ |

---

## Immutable State Updates — The Golden Rule

> **Never mutate state in place.** Always create new objects and arrays.

### Why?

- OnPush checks **references** — mutations are invisible
- Undo/redo requires snapshots — mutations destroy history
- `computed()` caches — mutations break invalidation

### Techniques

```ts
// Add
this._todos.update(todos => [...todos, newTodo]);

// Update
this._todos.update(todos =>
  todos.map(t => t.id === id ? { ...t, completed: true } : t)
);

// Remove
this._todos.update(todos => todos.filter(t => t.id !== id));

// Deep clone (complex nested state)
const clone = structuredClone(state);
```

> [!WARNING]
> `[...array]` is a **shallow** copy. For nested objects, use `structuredClone()` or map with spread at every level.

---

## Selectors — Derived State with `computed()`

```ts
@Injectable({ providedIn: 'root' })
export class ProductStore {
  private _products = signal<Product[]>([]);
  private _filter = signal('');

  filteredProducts = computed(() => {
    const filter = this._filter().toLowerCase();
    return filter
      ? this._products().filter(p => p.name.toLowerCase().includes(filter))
      : this._products();
  });

  totalValue = computed(() =>
    this._products().reduce((sum, p) => sum + p.price * p.stock, 0)
  );

  setFilter(term: string): void { this._filter.set(term); }
}
```

**Memoisation:** `computed()` caches the last result. If dependencies haven't changed, it returns the cached value without recomputing.

---

## Action-Based Updates — Command Pattern

Encapsulate mutations as named actions for auditability:

```ts
export type TodoAction =
  | { type: 'ADD_TODO'; payload: { title: string } }
  | { type: 'TOGGLE_TODO'; payload: { id: number } }
  | { type: 'REMOVE_TODO'; payload: { id: number } };

@Injectable({ providedIn: 'root' })
export class TodoStore {
  private _state = signal<Todo[]>([]);
  private _history = signal<Todo[][]>([[]]);

  todos = this._state.asReadonly();

  dispatch(action: TodoAction): void {
    switch (action.type) {
      case 'ADD_TODO':
        this._state.update(t => [...t, { id: Date.now(), title: action.payload.title, completed: false }]);
        break;
      case 'TOGGLE_TODO':
        this._state.update(t => t.map(i => i.id === action.payload.id ? { ...i, completed: !i.completed } : i));
        break;
      case 'REMOVE_TODO':
        this._state.update(t => t.filter(i => i.id !== action.payload.id));
        break;
    }
    this._history.update(h => [...h, this._state()]);
  }
}
```

---

## NgRx SignalStore

The modern, signal-native approach for complex global state (stable in NgRx v21):

```ts
import { signalStore, withState, withComputed, withMethods, patchState } from '@ngrx/signals';

export const TodoStore = signalStore(
  { providedIn: 'root' },

  withState<TodoState>({ todos: [], filter: 'all' }),

  withComputed(({ todos, filter }) => ({
    filteredTodos: computed(() => {
      switch (filter()) {
        case 'active': return todos().filter(t => !t.completed);
        case 'completed': return todos().filter(t => t.completed);
        default: return todos();
      }
    }),
  })),

  withMethods((store) => ({
    addTodo(title: string): void {
      patchState(store, { todos: [...store.todos(), { id: Date.now(), title, completed: false }] });
    },
    toggleTodo(id: number): void {
      patchState(store, { todos: store.todos().map(t => t.id === id ? { ...t, completed: !t.completed } : t) });
    },
  }))
);
```

### When to Choose SignalStore

- State has **5+ consumers** across different features
- Need **DevTools** for debugging state transitions
- Want **strict action discipline** to prevent ad-hoc mutations
- Team benefits from structured patterns

> [!NOTE]
> Start with signal services. Migrate to SignalStore **incrementally** as complexity demands.

---

## 🧪 Practice Labs

### Lab 1 — Auth State Service (40 min)

1. Create `AuthStore` with `user`, `token`, `loading`, `error` signals
2. Selectors: `isAuthenticated`, `userName` (computed)
3. `login()` simulates HTTP with `of(mockUser).pipe(delay(500))`
4. `LoginComponent` calls `authStore.login()`, `HeaderComponent` reads `userName`

### Lab 2 — Undo/Redo with Immutable History (45 min)

1. Extend Todo Store with `_history` and `_historyIndex` signals
2. Push `structuredClone` after every mutation
3. `undo()` / `redo()` methods
4. UI: Undo/Redo buttons, disabled appropriately

### Lab 3 — Derived Selectors (35 min)

1. `ProductStore` with 20+ products, `filterText`, `sortField`
2. `filteredProducts`, `sortedProducts`, `categoryBreakdown`, `totalValue` (computed)
3. Search input + clickable column headers
4. Demonstrate that sorting doesn't re-filter (memoisation)

---

## 📝 Assignment — Project Management App

Build a **Project Management App** with centralised state:

### `ProjectStore`

- **State:** projects, selectedProjectId, filterText, sortField, loading, error
- **Selectors:** `filteredProjects`, `selectedProject`, `projectStats` (total, active, completed)
- **Actions:** `loadProjects()`, `addProject()`, `updateProject()`, `deleteProject()`, `setFilter()`, `setSort()`
- **History:** `structuredClone` snapshots, `undo()` / `redo()` methods
- **Optimistic delete:** Remove from UI immediately, restore on API failure

### Components

- `ProjectListComponent` — filtered/sorted table
- `ProjectDetailComponent` — edit form
- `ProjectStatsComponent` — summary badges
- `UndoRedoToolbar` — Undo/Redo with keyboard shortcuts (Ctrl+Z / Ctrl+Y)

### Requirements

- All data flows through the store — components never hold copies
- `takeUntilDestroyed()`, OnPush, `inject()`, zero `any` types

**Submission:** Angular project folder with README, architecture notes, and screenshot.

### Optional Bonus Assignments

1. **localStorage Persistence:** Save state after every mutation, restore on load.
2. **CDK Drag-and-Drop:** Reorder projects with `cdkDragDrop`.
3. **NgRx SignalStore Migration:** Rewrite the `ProjectStore` using `signalStore()` / `patchState()`.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Angular — Signals Guide](https://angular.dev/guide/signals) | Official signals documentation. |
| [Angular — RxJS Interop](https://angular.dev/guide/signals/rxjs-interop) | `toSignal`, `toObservable`, `takeUntilDestroyed`. |
| [NgRx — SignalStore Guide](https://ngrx.io/guide/signals/signal-store) | Official NgRx SignalStore documentation. |
| [NgRx — Official Docs](https://ngrx.io/docs) | Full NgRx ecosystem reference. |
| [RxJS — Overview](https://rxjs.dev/guide/overview) | RxJS operators and patterns. |

---

## 📌 Key Takeaways

- **Component state** (signals) for single-component data; **application state** (services) for shared data
- The **signal-in-a-service** pattern replaces 80% of `BehaviorSubject` services
- **Immutable updates** are mandatory: spread for shallow, `structuredClone` for deep
- **`computed()`** provides auto-memoised derived state — selectors update only when dependencies change
- **Action-based dispatch** provides audit trails, undo/redo, and debugging visibility
- **NgRx SignalStore** formalises these patterns for complex, multi-consumer global state
- The 2026 consensus: **Signals for UI → RxJS for async → SignalStore for global**

---

*Next Lecture: [Lecture 32 — Angular Testing, Performance & Deployment](./32%20-%20Angular%20Testing,%20Performance%20%26%20Deployment.md)*