# Lecture 25: Angular Directives & Pipes

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Distinguish between attribute directives and structural directives
- Use built-in directives: `ngClass`, `ngStyle`
- Build custom attribute directives with signal `input()` and the `host:` property
- Understand structural directives vs built-in control flow (`@if`, `@for`)
- Use built-in pipes: `DatePipe`, `CurrencyPipe`, `AsyncPipe`, `JsonPipe`, and more
- Create custom pipes with `@Pipe` and `PipeTransform`
- Understand pure vs impure pipes and their performance implications

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- What are directives? Attribute vs structural
- Built-in attribute directives: `ngClass`, `ngStyle`
- Host element bindings: the modern `host:` property
- Custom attribute directives with `@Directive`, `ElementRef`, signal inputs
- Structural directives: legacy vs built-in control flow
- Built-in pipes: Date, Currency, Percent, JSON, Slice, Async
- Custom pipes: `@Pipe`, pure vs impure

### Part 2 — Practice / Lab (90–120 min)

- Build a highlight directive with signal input and host binding
- Create a filter pipe and compare pure vs impure
- Use the async pipe with a simulated loading pattern

---

## What Are Directives?

Directives are classes that **add behaviour** to elements in your Angular application — they extend HTML with custom attributes and logic.

### Three Categories

| Category | Purpose | Examples |
|----------|---------|---------|
| **Components** | Directives with a template | Every component you've built |
| **Attribute Directives** | Change appearance or behaviour of an element | `ngClass`, `ngStyle`, custom highlight |
| **Structural Directives** | Alter the DOM by adding/removing elements | Legacy `*ngIf`, `*ngFor`; modern `@if`, `@for` |

**In plain English:** A component is a directive that has its own HTML template. An attribute directive is lighter — it modifies an existing element's appearance or behaviour without its own template. Think of it as an "add-on" for any HTML element.

---

## Built-in Attribute Directives

### `[ngClass]` — Add/Remove CSS Classes Conditionally

```html
<!-- Object syntax: key = class name, value = boolean condition -->
<div [ngClass]="{ 'active': isActive, 'highlight': isHighlighted }">
  Conditional classes
</div>

<!-- Array syntax: always-applied classes -->
<div [ngClass]="['primary', 'large']">Static class array</div>
```

### `[ngStyle]` — Set Inline Styles Dynamically

```html
<p [ngStyle]="{ 'color': textColor, 'font-size': fontSize + 'px' }">
  Dynamic inline styling
</p>
```

### Importing in Standalone Components

```ts
import { NgClass, NgStyle } from '@angular/common';

@Component({
  imports: [NgClass, NgStyle],
  // ...
})
```

> [!TIP]
> For simple single-class toggling, prefer `[class.active]="isActive"` over `ngClass`. For single-style changes, prefer `[style.color]="textColor"`. Use `ngClass`/`ngStyle` when you need multiple conditional classes or styles in one binding.

---

## Host Element Bindings — The Modern `host:` Property

In Angular v21, the recommended way to bind to the **host element** (the element the directive is applied to) is the `host:` property in the decorator. The older `@HostBinding` and `@HostListener` decorators are deprecated.

```ts
@Directive({
  selector: '[appHighlight]',
  host: {
    '[style.backgroundColor]': 'backgroundColor()',   // Property binding
    '(mouseenter)': 'onMouseEnter()',                  // Event listener
    '(mouseleave)': 'onMouseLeave()',                  // Event listener
    '[class.active]': 'isActive()',                    // Class binding
    '[attr.role]': '"button"',                         // Attribute binding
  }
})
export class HighlightDirective {
  backgroundColor = input('yellow', { alias: 'appHighlight' });
  isActive = input(false);

  onMouseEnter(): void { /* ... */ }
  onMouseLeave(): void { /* ... */ }
}
```

### Why `host:` Is Better

- ✅ All host bindings in **one place** — not scattered across the class
- ✅ Uses the same `[ ]` and `( )` syntax as templates
- ✅ Works with signal values — bindings update reactively
- ✅ No extra imports (`@HostBinding`, `@HostListener` not needed)

---

## Custom Attribute Directives

### Building a Highlight Directive

```ts
import { Directive, ElementRef, input } from '@angular/core';

@Directive({
  selector: '[appHighlight]',
  host: {
    '(mouseenter)': 'onMouseEnter()',
    '(mouseleave)': 'onMouseLeave()'
  }
})
export class HighlightDirective {
  color = input('yellow', { alias: 'appHighlight' });

  constructor(private el: ElementRef<HTMLElement>) {}

  onMouseEnter(): void {
    this.el.nativeElement.style.backgroundColor = this.color();
  }

  onMouseLeave(): void {
    this.el.nativeElement.style.backgroundColor = '';
  }
}
```

### Usage

```html
<p appHighlight>Hover me — default yellow</p>
<p [appHighlight]="'lightblue'">Hover me — light blue</p>
<p appHighlight="coral">Hover me — coral</p>
```

> [!NOTE]
> `ElementRef` gives direct access to the host DOM element. Prefer Angular bindings when possible — use `ElementRef` only when you need to manipulate styles or attributes that can't be bound declaratively.

---

## Structural Directives — Old vs New

### Legacy Structural Directives (Pre-v17)

```html
<div *ngIf="isVisible">Conditionally visible</div>
<li *ngFor="let item of items; trackBy: trackById">{{ item.name }}</li>
```

### Modern Built-in Control Flow (v17+, Standard in v21)

```html
@if (isVisible) {
  <div>Conditionally visible</div>
}

@for (item of items; track item.id) {
  <li>{{ item.name }}</li>
} @empty {
  <li>No items found.</li>
}
```

### Why the Shift?

| Old (`*ngIf`, `*ngFor`) | New (`@if`, `@for`) |
|---|---|
| Requires `CommonModule` import | Built into the template engine |
| No `@else` support | Full `@else if` / `@else` support |
| No `@empty` for loops | `@empty` block for empty arrays |
| Microsyntax (`*ngFor`) | Clearer block syntax |

> [!IMPORTANT]
> Use `@if`, `@for`, `@switch` for all new code. The legacy `*ngIf`/`*ngFor` still work but are not recommended in Angular v21.

---

## Custom Structural Directives (Advanced)

For rare cases not covered by `@if`/`@for`, you can create custom structural directives using `TemplateRef` and `ViewContainerRef`:

```ts
@Directive({
  selector: '[appRepeat]'
})
export class RepeatDirective {
  @Input() set appRepeat(count: number) {
    this.viewContainer.clear();
    for (let i = 0; i < count; i++) {
      this.viewContainer.createEmbeddedView(this.templateRef, { $implicit: i });
    }
  }

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef
  ) {}
}
```

```html
<p *appRepeat="3; let i">Item #{{ i }}</p>
<!-- Output: Item #0, Item #1, Item #2 -->
```

---

## Pipes — Transforming Data in Templates

A **pipe** takes an input value and returns a transformed value for display. Pipes keep your component class clean by handling formatting in the template.

### Syntax

```html
{{ value | pipeName }}
{{ value | pipeName: arg1 : arg2 }}
{{ value | pipe1 | pipe2 }}       <!-- chaining -->
```

### Importing Pipes (Standalone)

```ts
import { DatePipe, UpperCasePipe } from '@angular/common';

@Component({
  imports: [DatePipe, UpperCasePipe],
  template: `{{ today | date:'fullDate' | uppercase }}`
})
export class AppComponent {
  today = new Date();
}
```

---

## Built-in Pipes

| Pipe | Purpose | Example |
|------|---------|---------|
| `DatePipe` | Format dates | `{{ birthday \| date:'longDate' }}` |
| `UpperCasePipe` | Uppercase text | `{{ name \| uppercase }}` |
| `LowerCasePipe` | Lowercase text | `{{ name \| lowercase }}` |
| `CurrencyPipe` | Format as currency | `{{ price \| currency:'EUR' }}` |
| `DecimalPipe` | Format decimals | `{{ value \| number:'1.2-2' }}` |
| `PercentPipe` | Format as percent | `{{ rate \| percent:'1.0-2' }}` |
| `JsonPipe` | Display as JSON (debug) | `{{ data \| json }}` |
| `SlicePipe` | Extract array/string slice | `{{ items \| slice:0:5 }}` |
| `AsyncPipe` | Unwrap Observable/Promise | `{{ data$ \| async }}` |

### DatePipe Examples

```html
{{ today | date:'short' }}        <!-- 4/30/2026, 3:45 PM -->
{{ today | date:'fullDate' }}     <!-- Thursday, April 30, 2026 -->
{{ today | date:'yyyy-MM-dd' }}   <!-- 2026-04-30 -->
```

### CurrencyPipe Examples

```html
{{ 1234.56 | currency }}           <!-- $1,234.56 (USD default) -->
{{ 1234.56 | currency:'EUR' }}     <!-- €1,234.56 -->
```

---

## The `async` Pipe

The **async pipe** is one of the most important pipes in Angular. It automatically subscribes to an Observable or Promise, returns the latest value, and **unsubscribes when the component is destroyed** — preventing memory leaks.

```ts
import { AsyncPipe } from '@angular/common';

@Component({
  imports: [AsyncPipe],
  template: `
    <p>Current time: {{ time$ | async }}</p>
    <p>User: {{ userName$ | async }}</p>
  `
})
export class ClockComponent {
  time$ = new Observable<string>(observer => {
    setInterval(() => observer.next(new Date().toLocaleTimeString()), 1000);
  });
}
```

### What `async` Does for You

1. **Subscribes** when the component initialises
2. **Returns** the latest emitted value
3. **Marks** the component for change detection on new values
4. **Unsubscribes** when the component is destroyed — no manual cleanup

### Signals Alternative — `toSignal()`

```ts
import { toSignal } from '@angular/core/rxjs-interop';

const time = toSignal(this.time$);
// In template: {{ time() }}
```

> [!TIP]
> Use `async` pipe for template-only display of Observables. Use `toSignal()` when you need the value in TypeScript code as well.

---

## Custom Pipes

### Creating a Truncate Pipe

```ts
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'truncate' })
export class TruncatePipe implements PipeTransform {
  transform(value: string, limit: number = 50, ellipsis: string = '...'): string {
    if (!value) return '';
    if (value.length <= limit) return value;
    return value.substring(0, limit) + ellipsis;
  }
}
```

### Usage

```html
<p>{{ longText | truncate }}</p>           <!-- 50 chars + ... -->
<p>{{ longText | truncate:30 }}</p>        <!-- 30 chars + ... -->
<p>{{ longText | truncate:30:'…' }}</p>    <!-- 30 chars + … -->
```

### Generate with CLI

```bash
ng g p truncate    # Creates truncate.pipe.ts + spec file
```

---

## Pure vs Impure Pipes

By default, all pipes are **pure** — Angular only re-executes them when the input **reference** changes.

### Pure Pipe (Default)

```ts
@Pipe({ name: 'filter' })   // pure: true is implied
export class FilterPipe implements PipeTransform {
  transform(items: any[], searchTerm: string): any[] {
    return items.filter(item => item.name.includes(searchTerm));
  }
}
```

**When a pure pipe recalculates:**
- Primitive value changes → recalculates
- Object/array reference changes → recalculates
- Object/array **mutation** (same reference) → ❌ does NOT recalculate

### Impure Pipe

```ts
@Pipe({ name: 'liveFilter', pure: false })
export class LiveFilterPipe implements PipeTransform { /* ... */ }
```

Impure pipes run on **every change detection cycle** — use sparingly!

> [!WARNING]
> Prefer **pure pipes** with **immutable data patterns** (create new arrays/objects instead of mutating). This is the OnPush-friendly, performant approach. Only use impure pipes when you absolutely need to detect mutations.

---

## 🧪 Practice Labs

### Lab 1 — Custom Highlight Directive (40 min)

1. Generate: `ng g d highlight`
2. Use `host:` property for `mouseenter`/`mouseleave` event listeners
3. Accept colour via `input()` with alias `appHighlight` (default: `'yellow'`)
4. Add `[style.transition]: 'background-color 0.3s'` in `host:` for smooth effect
5. Apply to multiple elements with different colours
6. **Bonus:** Add a `[class.highlighted]` binding in `host:`

### Lab 2 — Custom Filter Pipe: Pure vs Impure (35 min)

1. Generate: `ng g p filter`
2. Implement `transform(items[], field, searchTerm)` — case-insensitive filtering
3. Use with an input field bound to the search term
4. **Experiment:** Mutate the array (`push`) — pure pipe doesn't update. Replace the reference (spread) — it updates. Make the pipe impure — observe the difference
5. **Bonus:** Build a `truncate` pipe and chain it: `{{ item.name | filter | truncate:20 }}`

### Lab 3 — Async Pipe with Simulated HTTP (45 min)

1. Create a service returning `Observable<string[]>` with `of(data).pipe(delay(2000))`
2. Use `async` pipe to display data
3. Implement loading/error states:
   ```html
   @if (data$ | async; as data) {
     <ul>@for (item of data; track item) { <li>{{ item }}</li> }</ul>
   } @else {
     <p>Loading...</p>
   }
   ```
4. **Bonus:** Use `toSignal()` as an alternative and compare

---

## 📝 Assignment — News Feed

Build a **News Feed** component demonstrating directives and pipes together:

### Custom Directives

1. **LazyImageDirective** — Uses `IntersectionObserver` to load images only when visible. Accept URL via `input()`. Use `host:` to set `[src]`
2. **InfiniteScrollDirective** — Detects scroll-to-bottom. Emits `output()` to load more data. Use `host:` for the scroll event

### Custom Pipes

1. **TimeAgoPipe** — Converts dates to "just now", "5m ago", "3h ago", "2d ago" (pure)
2. **TruncatePipe** — Truncates text with configurable length and ellipsis (pure)

### Features

- `async` pipe for Observable data with loading/error states
- Each news card uses: highlight directive, lazy image, `timeAgo` pipe, `truncate` pipe
- Infinite scroll loads more items
- All control flow uses `@if`, `@for`

### Requirements

- All directives/pipes standalone, `host:` property (no `@HostBinding`/`@HostListener`), signal `input()`, `output()`

**Submission:** Angular project folder with README and screenshot.

### Optional Bonus Assignments

1. **Copy-to-Clipboard Directive:** Create an `appCopyToClipboard` directive that copies text on click using `navigator.clipboard.writeText()`. Show a tooltip confirmation "Copied!" that fades after 2 seconds.
2. **Relative Date Pipe (Live):** Make `timeAgo` update in real time by creating an impure version that recalculates every cycle. Compare the performance impact with the pure version.
3. **Sort Pipe:** Create a `sort` pipe that accepts a field name and direction (`'asc'` or `'desc'`). Apply it alongside the filter pipe in the news feed.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Angular — Attribute Directives](https://angular.dev/guide/directives/attribute-directives) | Official guide to building and using attribute directives. |
| [Angular — Directive Composition API](https://angular.dev/guide/directives/directive-composition-api) | Advanced: compose multiple directives together. |
| [Angular — Pipes Overview](https://angular.dev/guide/pipes) | Complete guide to built-in and custom pipes. |
| [Angular — AsyncPipe API](https://angular.dev/api/common/AsyncPipe) | Full API reference for the async pipe. |
| [Angular — Host Element Bindings](https://angular.dev/guide/components/host-elements) | The modern `host:` property documentation. |
| [Angular — toSignal (RxJS Interop)](https://angular.dev/guide/signals/rxjs-interop) | Convert Observables to signals. |

---

## 📌 Key Takeaways

- **Directives** add behaviour to elements without their own template — lighter than components
- **`ngClass`** and **`ngStyle`** are the built-in directives for dynamic styling
- The **`host:` property** replaces `@HostBinding`/`@HostListener` — all bindings in one place
- **`@if`, `@for`, `@switch`** replace legacy structural directives — no imports needed
- **Pipes** are pure functions that transform data for display — keep component classes clean
- The **`async` pipe** handles Observable subscription and cleanup automatically
- **Pure pipes** only recalculate on reference changes — use immutable patterns
- **Impure pipes** run every cycle — use sparingly for performance

---

*Next Lecture: [Lecture 26 — Angular Routing & Navigation](./26%20-%20Angular%20Routing%20%26%20Navigation.md)*