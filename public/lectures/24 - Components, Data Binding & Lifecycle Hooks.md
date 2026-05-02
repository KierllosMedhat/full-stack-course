# Lecture 24: Components, Data Binding & Lifecycle Hooks

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Use signal-based `input()` and `output()` for component communication
- Create two-way bindable components with `model()`
- Access child elements with signal queries: `viewChild()` and `viewChildren()`
- Build reusable wrapper components with content projection (`ng-content`)
- Implement key lifecycle hooks: `ngOnInit`, `ngOnChanges`, `ngOnDestroy`, `afterNextRender`
- Understand zoneless change detection and the `OnPush` strategy

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Signal inputs: `input()`, `.required()`, transforms, aliases
- Function outputs: `output()` vs legacy `@Output` + `EventEmitter`
- Model inputs for two-way binding
- Template reference variables & signal queries: `viewChild()`, `viewChildren()`
- Content projection: single-slot, multi-slot, fallback content
- Lifecycle hooks: the full sequence
- Change detection: OnPush, zoneless, and `ChangeDetectorRef`

### Part 2 — Practice / Lab (90–120 min)

- Build a rating component with `input()` and `output()`
- Create a tab panel with multi-slot content projection
- Implement cleanup with `ngOnDestroy` and `DestroyRef`

---

## Signal Inputs — `input()`

In Angular v21, the recommended way to declare component inputs is the **signal-based `input()` function**. The decorator-based `@Input()` still works, but `input()` is the modern, reactive approach.

```ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-user-card',
  template: `
    <div class="card">
      <h3>{{ name() }}</h3>
      <p>{{ email() }}</p>
    </div>
  `
})
export class UserCardComponent {
  // Optional input with a default value
  name = input('Unknown User');

  // Optional input, inferred as string | undefined
  email = input<string>();

  // Required input — build error if not set by the parent
  avatarUrl = input.required<string>();
}
```

### Reading Inputs

Call the signal function — `this.name()` returns the current value. Inputs are **read-only**; you cannot `.set()` them from within the component. Only the parent sets them via property binding.

### Parent Template

```html
<app-user-card
  [name]="'Alice'"
  [email]="'alice@example.com'"
  [avatarUrl]="'https://...'"
/>
```

### `input()` vs `@Input()`

| Feature | `input()` | `@Input()` |
|---------|----------|-----------|
| Returns | `InputSignal<T>` (reactive) | Plain property |
| Required | `input.required<T>()` | `@Input({ required: true })` |
| Works with `computed()` | ✅ Yes | ❌ Manual tracking needed |
| Transforms | `input(0, { transform: numberAttribute })` | `@Input({ transform: ... })` |

> [!TIP]
> Signal inputs integrate seamlessly with `computed()` and `effect()`. Use `input()` for all new components — it's the future-proof approach.

---

## Input Transforms & Aliases

### Transforms — Convert Values Before Storage

```ts
import { input, booleanAttribute, numberAttribute } from '@angular/core';

export class ToggleComponent {
  // HTML boolean: <app-toggle disabled /> → disabled() === true
  disabled = input(false, { transform: booleanAttribute });

  // String to number: [tabIndex]="'42'" → tabIndex() === 42
  tabIndex = input(0, { transform: numberAttribute });

  // Custom transform
  label = input('', { transform: (v: string) => v.trim() });
}
```

### Aliases — Different External Name

```ts
export class SliderComponent {
  // External: [sliderValue]="42", Internal: this.value()
  value = input(0, { alias: 'sliderValue' });
}
```

---

## Function Outputs — `output()`

Outputs let child components **emit events** to parent components:

```ts
import { Component, output } from '@angular/core';

@Component({
  selector: 'app-rating',
  template: `
    <button (click)="submitRating(5)">★★★★★</button>
    <button (click)="submitRating(3)">★★★☆☆</button>
  `
})
export class RatingComponent {
  // Declare output — no EventEmitter needed
  ratingSubmitted = output<number>();

  submitRating(value: number): void {
    this.ratingSubmitted.emit(value);
  }
}
```

### Parent Listening

```html
<app-rating (ratingSubmitted)="onRating($event)" />
```

```ts
export class AppComponent {
  onRating(value: number): void {
    console.log('User rated:', value);
  }
}
```

### `output()` vs `@Output()` + `EventEmitter`

| Feature | `output()` | `@Output()` + `EventEmitter` |
|---------|----------|---------------------------|
| RxJS dependency | ❌ None — lighter bundle | ✅ Extends Subject |
| Simplicity | Just `.emit()` | `.emit()` + `.subscribe()` |
| API consistency | Matches `input()` style | Older decorator style |

> [!NOTE]
> If you need to bridge outputs with RxJS streams, use `outputToObservable()` and `outputFromObservable()` from `@angular/core/rxjs-interop`.

---

## Model Inputs — Two-Way Binding

Model inputs enable **two-way binding** with the `[( )]` "banana-in-a-box" syntax, replacing the need for separate `@Input()` + `@Output()` pairs:

```ts
import { Component, model } from '@angular/core';

@Component({
  selector: 'app-custom-slider',
  template: `
    <input type="range"
           [value]="value()"
           (input)="onInput($event)" />
    <span>{{ value() }}</span>
  `
})
export class CustomSliderComponent {
  // model() creates a writable signal
  value = model(0);

  onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.value.set(Number(input.value));   // Propagates to parent
  }
}
```

### Parent Usage

```html
<app-custom-slider [(value)]="volume" />
<p>Current volume: {{ volume }}</p>
```

**Under the hood:** `[(value)]="volume"` is sugar for `[value]="volume" (valueChange)="volume = $event"`. Angular automatically creates a `valueChange` output for any model input named `value`.

**When to use `model()`:** Custom form controls (sliders, date pickers, toggles) — any component that modifies a value owned by the parent.

---

## Template Reference Variables

Template reference variables (`#`) give you a handle to a DOM element or component within the template:

```html
<!-- Reference a DOM element -->
<input #emailInput type="email" placeholder="Enter email">
<button (click)="logValue(emailInput.value)">Log</button>

<!-- Reference a component -->
<app-user-card #cardRef [name]="'Alice'" />
<button (click)="cardRef.highlight()">Highlight</button>
```

**Scope:** Template reference variables are accessible **within the same template only** — not in TypeScript. For programmatic access, use `viewChild()`.

---

## Signal Queries — `viewChild()` & `viewChildren()`

Signal queries replace the older `@ViewChild` and `@ViewChildren` decorators. They return **reactive signals** that automatically update:

```ts
import { Component, viewChild, viewChildren, ElementRef } from '@angular/core';

@Component({
  selector: 'app-dashboard',
  template: `
    <input #searchInput type="text" placeholder="Search...">
    <button (click)="focusSearch()">Focus Search</button>

    @for (user of users; track user.id) {
      <app-user-card [name]="user.name" />
    }
  `
})
export class DashboardComponent {
  // Query a single element
  searchInput = viewChild<ElementRef>('searchInput');

  // Required variant — throws if not found
  searchInputReq = viewChild.required<ElementRef>('searchInput');

  // Query multiple components
  allCards = viewChildren(UserCardComponent);

  focusSearch(): void {
    this.searchInput()?.nativeElement.focus();
  }
}
```

### Advantages Over `@ViewChild`

- **Reactive:** Results update automatically when elements are added/removed by `@if`
- **No lifecycle dependency:** No need to wait for `ngAfterViewInit` — the signal always has the latest state
- **Composable:** Use inside `computed()` and `effect()`

---

## Content Projection — `ng-content`

Content projection lets you pass HTML content from a parent into a child component's template — essential for building reusable wrappers (cards, modals, tabs):

### Single-Slot Projection

```ts
@Component({
  selector: 'app-panel',
  template: `
    <div class="panel">
      <div class="panel-header">Panel</div>
      <div class="panel-body">
        <ng-content />   <!-- Projected content appears here -->
      </div>
    </div>
  `
})
export class PanelComponent {}
```

```html
<!-- Parent passes content between the tags -->
<app-panel>
  <p>This paragraph is projected into the panel body.</p>
  <button>Click me</button>
</app-panel>
```

### Multi-Slot Projection with `select`

```ts
@Component({
  selector: 'app-card',
  template: `
    <div class="card">
      <div class="card-title">
        <ng-content select="[card-title]" />
      </div>
      <div class="card-body">
        <ng-content select="[card-body]" />
      </div>
      <div class="card-footer">
        <ng-content select="[card-footer]" />
      </div>
    </div>
  `
})
export class CardComponent {}
```

```html
<app-card>
  <h2 card-title>My Card Title</h2>
  <p card-body>Body text content here.</p>
  <button card-footer>Action Button</button>
</app-card>
```

### Fallback Content

Content inside `<ng-content>` is shown when no matching content is projected:

```html
<ng-content select="[card-title]">
  <h2>Default Title</h2>
</ng-content>
```

---

## Component Lifecycle Hooks

A component goes through a sequence of steps from creation to destruction. Angular provides **lifecycle hooks** — methods you implement to run code at specific moments:

### Full Lifecycle Sequence

| Phase | Hook | When It Runs |
|-------|------|-------------|
| Creation | `constructor` | Standard JS instantiation (before Angular) |
| Change Detection | `ngOnChanges` | After any input property changes |
| | `ngOnInit` | **Once** after the first `ngOnChanges` |
| Content Init | `ngAfterContentInit` | Once after projected content initialises |
| View Init | `ngAfterViewInit` | Once after the component's view initialises |
| Rendering | `afterNextRender` | Once after the next full DOM render |
| Destruction | `ngOnDestroy` | Before the component is destroyed |

### The Big Three — Most Used Hooks

#### `ngOnInit` — Setup & Data Fetching

```ts
export class UserProfileComponent implements OnInit {
  userId = input.required<number>();

  ngOnInit(): void {
    this.loadUser(this.userId());   // All inputs are available here
  }
}
```

#### `ngOnChanges` — React to Input Changes

```ts
ngOnChanges(changes: SimpleChanges): void {
  if (changes['userId']) {
    console.log('Previous:', changes['userId'].previousValue);
    console.log('Current:', changes['userId'].currentValue);
  }
}
```

#### `ngOnDestroy` — Cleanup

```ts
ngOnDestroy(): void {
  this.subscription?.unsubscribe();
  clearInterval(this.intervalId);
}
```

### `afterNextRender` (v21+)

A standalone function for running code after DOM rendering — the modern replacement for manual DOM manipulation:

```ts
import { afterNextRender } from '@angular/core';

constructor() {
  afterNextRender(() => {
    console.log('DOM is ready — safe to manipulate directly');
  });
}
```

> [!TIP]
> With signal-based `input()` and `viewChild()`, the need for `ngOnChanges` and `ngAfterViewInit` is greatly reduced. Use `computed()` to derive values from signal inputs, and read `viewChild()` queries at any time — they always have the latest state.

---

## Change Detection — Zoneless & OnPush

Angular v21 is **zoneless by default** — change detection is driven by signals, not zone.js.

### What Triggers a Re-Render (Zoneless)

1. **Signal value changes** — reading a signal in a template registers a dependency
2. **Input bindings** receiving new values from the parent
3. **The `async` pipe** detecting new Observable values
4. **Direct calls** to `ChangeDetectorRef.markForCheck()`

### OnPush Strategy — Skip Unnecessary Checks

```ts
import { ChangeDetectionStrategy } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  // ...
})
export class TaskCardComponent {}
```

With **OnPush**, Angular skips change detection unless:
- An input receives a **new reference** (not just mutated)
- A signal used in the template changes
- An event originates from within the component
- `markForCheck()` is called

### Zoneless vs Zone.js

| Zone.js (old) | Zoneless (v21 default) |
|---|---|
| Auto-detects all async operations | Only reacts to signals and bindings |
| Larger bundle size | Smaller bundle |
| "Magic" — hard to debug | Explicit — easier to reason about |

> [!IMPORTANT]
> With OnPush, you must use **immutable patterns** — create new array/object references instead of mutating. `[...oldArray, newItem]` triggers a re-render; `oldArray.push(newItem)` does **not**.

---

## 🧪 Practice Labs

### Lab 1 — Rating Component with `input()` and `output()` (40 min)

1. Generate a standalone `RatingComponent`
2. Accept inputs: `maxStars` (number, default 5), `currentRating` (number, default 0) — use `input()`
3. Display filled/empty stars using `@for`
4. Emit `ratingChanged` via `output<number>()` when a star is clicked
5. Parent displays the current rating and logs changes
6. Use `OnPush` change detection — verify the component still updates correctly
7. **Bonus:** Use `model()` so the parent can use `[(rating)]`

### Lab 2 — Tab Panel with Multi-Slot Content Projection (45 min)

1. Create `TabsComponent` and `TabComponent`
2. `TabComponent` has `title = input.required<string>()` and an `<ng-content>` slot for body content
3. `TabsComponent` reads children with `viewChildren(TabComponent)`
4. Implement tab switching: click a tab header → show that tab's content, hide others
5. Add fallback: "No tabs configured" when no children exist

### Lab 3 — Cleanup with `ngOnDestroy` and `DestroyRef` (35 min)

1. Create a component that subscribes to an RxJS `interval(1000)` observable
2. Display the tick count in the template
3. Use `ngOnDestroy` to unsubscribe
4. **Alternative:** Use `DestroyRef` for co-located cleanup:
   ```ts
   constructor() {
     const destroyRef = inject(DestroyRef);
     const sub = interval(1000).subscribe(/*...*/);
     destroyRef.onDestroy(() => sub.unsubscribe());
   }
   ```
5. Toggle the component with `@if` — verify no memory leaks
6. **Bonus:** Use `takeUntilDestroyed()` from `@angular/core/rxjs-interop`

---

## 📝 Assignment — Task Board

Build a **Task Board** with draggable task cards, column components, and lifecycle-optimised rendering:

### Data Models

```ts
export interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  columnId: string;
}

export interface Column {
  id: string;
  title: string;
  taskIds: string[];
}
```

### Components (All Standalone, OnPush)

1. **TaskBoardComponent** — root, holds all state
2. **ColumnComponent** — receives column & tasks via `input.required()`, uses `ng-content` for header
3. **TaskCardComponent** — receives a task, emits edit/delete/move events via `output()`

### Features

- Content projection for column headers and "Add Task" buttons
- HTML5 drag-and-drop between columns
- `ngOnDestroy` for cleanup, `ngOnChanges` for logging
- All state updates use immutable patterns (new array references)
- Use `input()`, `output()`, `model()`, `viewChildren()` — no decorators

**Submission:** Angular project folder with README.

### Optional Bonus Assignments

1. **Column Statistics:** Use `computed()` to derive task count and high-priority count per column, displayed in the column header.
2. **Edit Modal:** Click a task card to open an edit modal with `model()` for two-way binding on the task title and description.
3. **Persist State:** Save the board state to `localStorage`. Load it on `ngOnInit`. Handle the case where stored data is invalid using TypeScript type guards.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Angular — Signal Inputs](https://angular.dev/guide/components/inputs) | Official guide to `input()`, required inputs, transforms, and aliases. |
| [Angular — Custom Events with Outputs](https://angular.dev/guide/components/outputs) | `output()` function and event emission. |
| [Angular — Content Projection](https://angular.dev/guide/components/content-projection) | Single-slot, multi-slot, and conditional content projection. |
| [Angular — Component Lifecycle](https://angular.dev/guide/components/lifecycle) | Full lifecycle hook reference with execution order. |
| [Angular — Queries (viewChild)](https://angular.dev/guide/components/queries) | Signal queries for accessing child elements and components. |
| [Angular — Change Detection & OnPush](https://angular.dev/best-practices/change-detection) | OnPush strategy and zoneless change detection. |
| [Angular — Zoneless Guide](https://angular.dev/guide/zoneless) | Understanding zoneless change detection in v21. |

---

## 📌 Key Takeaways

- **`input()` and `output()`** replace `@Input` and `@Output` — signal-based, consistent, and modern
- **`model()`** enables two-way binding without manual `@Input` + `@Output` wiring
- **`viewChild()` and `viewChildren()`** are reactive signal queries — no lifecycle dependency needed
- **Content projection** with `<ng-content>` builds flexible, reusable wrapper components
- **Lifecycle hooks:** `ngOnInit` for setup, `ngOnDestroy` for cleanup, `afterNextRender` for DOM access
- Angular v21 is **zoneless by default** — signals drive reactivity
- **OnPush** skips unnecessary change detection — use immutable patterns for state updates
- Use `DestroyRef` or `takeUntilDestroyed()` for clean subscription management

---

*Next Lecture: [Lecture 25 — Directives & Pipes](./25%20-%20Directives%20%26%20Pipes.md)*