# Lecture 23: Angular Architecture & First Application

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Explain Angular's philosophy and how it differs from React and Vue
- Install the Angular CLI and use core commands (`ng new`, `ng serve`, `ng generate`, `ng build`)
- Navigate and understand an Angular v21 project structure
- Build standalone components using the `@Component` decorator
- Use Angular template syntax: interpolation, property binding, event binding, two-way binding
- Apply the new control flow syntax: `@if`, `@for`, `@switch`
- Use Angular DevTools to inspect component trees

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Angular's identity: platform, framework, toolset
- Angular vs React vs Vue comparison
- Angular CLI deep-dive
- Project structure in Angular v21
- Standalone components and `bootstrapApplication`
- The `@Component` decorator
- Template syntax: interpolation, bindings, control flow
- Angular DevTools

### Part 2 — Practice / Lab (90–120 min)

- Generate and explore an Angular v21 project
- Build a "Hello Angular" app with nested standalone components
- Configure and use Angular DevTools

---

## What Is Angular?

**Angular** is an opinionated, batteries-included platform for building scalable web applications. It's maintained by Google and used by thousands of enterprise teams worldwide.

**In plain English:** While React gives you a library and says "figure out the rest," Angular gives you **everything** out of the box — a CLI, a router, form handling, HTTP client, testing tools, and more. There's one "Angular way" to do things, which makes large team projects more consistent.

### Key Characteristics (Angular v21)

| Aspect | Angular v21 |
|--------|------------|
| Language | TypeScript (mandatory) |
| Rendering | Component-based, Ivy renderer |
| Reactivity | **Signals** (primary), RxJS for async streams |
| Change Detection | **Zoneless** by default — no more zone.js |
| Architecture | **Standalone components** (NgModules are legacy) |
| Testing | **Vitest** (default test runner) |
| Build Tool | Angular CLI + esbuild |

> [!IMPORTANT]
> Angular v21 is a major shift from older Angular. New projects are **standalone-first** and **zoneless by default** — `zone.js` is no longer included. If you've seen older Angular tutorials, note that `NgModule` and `zone.js` are now legacy patterns.

---

## Angular vs React vs Vue

| Feature | Angular (v21) | React (v19+) | Vue (v3.5+) |
|---------|--------------|--------------|-------------|
| Language | TypeScript (mandatory) | JS/TS (optional) | JS/TS (optional) |
| Routing | Built-in | Third-party (React Router) | Vue Router |
| Forms | Built-in (Reactive + Signal Forms) | Third-party | Third-party |
| State Management | Built-in services + RxJS | Third-party (Redux, Zustand) | Pinia (official) |
| HTTP Client | Built-in | Third-party (axios, fetch) | Third-party |
| Change Detection | Zoneless (signals) | Manual (`setState`) | Automatic (Proxy-based) |
| Learning Curve | Steeper (more concepts) | Moderate | Gentler |

**When to choose Angular:** Large teams, complex enterprise apps, long-term maintenance, enforced consistency. Angular's "one way to do things" shines at scale.

---

## The Angular CLI

The **Angular CLI** (`@angular/cli`) is your primary tool for creating, developing, testing, and building Angular applications.

### Installation

```bash
npm install -g @angular/cli@latest
ng version    # Verify installation
```

### Core Commands

| Command | Purpose |
|---------|---------|
| `ng new <app-name>` | Create a new Angular project |
| `ng serve` | Start the dev server with HMR (Hot Module Replacement) |
| `ng generate component <name>` | Scaffold a new component (`ng g c` shorthand) |
| `ng generate service <name>` | Scaffold a service (`ng g s` shorthand) |
| `ng build` | Create a production-optimised build |
| `ng test` | Run unit tests (Vitest in v21) |

### Creating Your First Project

```bash
ng new my-first-app --style=css --ssr=false
cd my-first-app
ng serve --open    # Opens http://localhost:4200 automatically
```

> [!TIP]
> Use `ng g c component-name` as shorthand for `ng generate component component-name`. Angular CLI generates all the files (`.ts`, `.html`, `.css`, `.spec.ts`) following naming conventions automatically.

---

## Project Structure — Angular v21

```
my-angular-app/
├── angular.json           # Workspace & project CLI configuration
├── package.json           # Dependencies & npm scripts
├── tsconfig.json          # Root TypeScript configuration
├── tsconfig.app.json      # Application-specific TS config
├── public/                # Static assets (favicon, images)
│   └── favicon.ico
├── src/
│   ├── index.html         # Single HTML page — the app shell
│   ├── main.ts            # Application bootstrap entry point
│   ├── styles.css         # Global styles
│   └── app/
│       ├── app.config.ts      # Application providers (routing, etc.)
│       ├── app.component.ts   # Root component class
│       ├── app.component.html # Root component template
│       └── app.component.css  # Root component styles
└── .vscode/               # IDE settings (optional)
```

### What's Different from Older Angular?

- **No `app.module.ts`** — standalone apps use `app.config.ts` instead
- **No `environments/` folder** — environment config is handled differently
- `main.ts` calls `bootstrapApplication()` directly:

```ts
// src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
```

---

## Standalone Components — The New Default

In Angular v21, **all components are standalone by default**. A standalone component imports its own dependencies directly — no NgModule needed.

### Old NgModule Approach (Legacy)

```ts
// ❌ Old way — app.module.ts
@NgModule({
  declarations: [AppComponent, HeaderComponent],
  imports: [BrowserModule, FormsModule],
  providers: [UserService],
  bootstrap: [AppComponent]
})
export class AppModule {}
```

### Modern Standalone Approach (v21 Default)

```ts
// ✅ New way — app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes)
  ]
};
```

```ts
// app.component.ts — imports dependencies directly
import { Component } from '@angular/core';
import { HeaderComponent } from './header/header.component';

@Component({
  selector: 'app-root',
  imports: [HeaderComponent],         // Direct dependency declaration
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'my-first-app';
}
```

> [!NOTE]
> The `standalone: true` flag is **implicit** in v21 — you don't need to write it. Every component is standalone unless you explicitly set `standalone: false` (which is rare and only for legacy NgModule compatibility).

---

## The `@Component` Decorator

Every Angular component is a TypeScript class decorated with `@Component`:

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-greeting',          // Custom HTML tag: <app-greeting></app-greeting>
  imports: [],                        // Other components, directives, pipes
  templateUrl: './greeting.component.html',   // External HTML template
  styleUrls: ['./greeting.component.css']     // Scoped CSS
})
export class GreetingComponent {
  name = 'World';
}
```

### Key Metadata Properties

| Property | Purpose |
|----------|---------|
| `selector` | Custom HTML tag — `<app-greeting>` |
| `imports` | Components, directives, pipes used in the template |
| `templateUrl` | Path to external `.html` template |
| `template` | Inline HTML string (alternative to `templateUrl`) |
| `styleUrls` | External `.css` file paths |
| `styles` | Inline CSS strings |

### Naming Conventions

| What | Convention | Example |
|------|-----------|---------|
| Class name | PascalCase | `ProductCardComponent` |
| Selector | kebab-case with prefix | `app-product-card` |
| File names | kebab-case | `product-card.component.ts` |

---

## Template Syntax

### 1. Interpolation `{{ }}`

Renders a component property as text:

```html
<h1>Welcome, {{ userName }}!</h1>
<p>You have {{ unreadCount }} messages.</p>
<p>Total: {{ price * quantity }}</p>
```

### 2. Property Binding `[ ]`

Sets an element's property to a component value:

```html
<img [src]="imageUrl" [alt]="imageAlt">
<button [disabled]="isSaving">Save</button>
<div [class.active]="isActive">Content</div>
<div [style.color]="textColor">Styled text</div>
```

### 3. Event Binding `( )`

Listens to DOM events and calls component methods:

```html
<button (click)="onSave()">Save</button>
<input (input)="onInputChange($event)" (keydown.enter)="onSubmit()">
```

### 4. Two-Way Binding `[( )]`

Combines property binding and event binding (requires `FormsModule`):

```ts
import { FormsModule } from '@angular/forms';

@Component({
  imports: [FormsModule],   // Must import FormsModule
  // ...
})
export class LoginComponent {
  email = '';
}
```

```html
<input [(ngModel)]="email" type="email" placeholder="Email">
<p>You typed: {{ email }}</p>
```

> [!TIP]
> **Memory aid:** Brackets `[ ]` = data flows **in** (component → template). Parentheses `( )` = data flows **out** (template → component). Banana-in-a-box `[( )]` = both directions.

---

## Control Flow — `@if`, `@for`, `@switch`

Angular v17+ introduced built-in control flow that replaces the old `*ngIf`/`*ngFor` directives:

### `@if` / `@else if` / `@else`

```html
@if (isLoading) {
  <p>Loading...</p>
} @else if (hasError) {
  <p>Something went wrong!</p>
} @else {
  <ul>
    @for (item of items; track item.id) {
      <li>{{ item.name }}</li>
    }
  </ul>
}
```

### `@for` with `track`

```html
<ul>
  @for (user of users; track user.id) {
    <li>{{ user.name }} — {{ user.email }}</li>
  } @empty {
    <li>No users found.</li>
  }
</ul>
```

- **`track` is required** — it uniquely identifies each item for efficient DOM updates
- **`@empty`** displays when the array is empty

### `@switch`

```html
@switch (status) {
  @case ('active') { <span class="badge green">Active</span> }
  @case ('pending') { <span class="badge yellow">Pending</span> }
  @default { <span class="badge gray">Unknown</span> }
}
```

> [!IMPORTANT]
> Always use `@if`, `@for`, `@switch` in Angular v21 — **not** the old `*ngIf` / `*ngFor` / `*ngSwitch`. The new syntax is more performant, doesn't require importing `CommonModule`, and supports `@else` and `@empty` blocks.

---

## Angular DevTools

Angular DevTools is a browser extension for debugging Angular applications:

### Installation

- **Chrome:** Search "Angular DevTools" in Chrome Web Store
- **Firefox:** Available as a Firefox Add-on

### What You Can Do

| Feature | Description |
|---------|-------------|
| **Component Tree** | Visualise the hierarchy of all components — click to inspect inputs, outputs |
| **Profiler** | Record change detection cycles, identify performance bottlenecks |
| **Signal Graph** (v21) | Visualise dependencies between signals |
| **Route Visualiser** | See your routing structure at a glance |

### How to Use

1. Run your app with `ng serve`
2. Open browser DevTools (F12)
3. Click the **Angular** tab
4. Explore the component tree — click any component to see its properties

---

## 🧪 Practice Labs

### Lab 1 — Generate and Explore an Angular v21 Project (30 min)

1. Run `ng new hello-angular --style=css --ssr=false`
2. Observe the project structure — note the absence of `app.module.ts`
3. Run `ng serve` and open `http://localhost:4200`
4. Open Angular DevTools → inspect `AppComponent`
5. Modify `app.component.html` — observe live reload
6. Run `ng build` and examine the `dist/` output

### Lab 2 — Build "Hello Angular" with Nested Components (50 min)

1. Generate three components: `ng g c header`, `ng g c user-card`, `ng g c footer`
2. **HeaderComponent:** Accept `@Input() title: string`, display in `<h1>` with a nav bar
3. **UserCardComponent:** Accept `@Input()` for name, email, avatar. Display a styled card
4. **FooterComponent:** Display copyright with current year
5. **AppComponent:** Compose all components. Create a users array, use `@for` to render multiple `<app-user-card>` elements
6. Add a button that toggles the user list with `@if`

### Lab 3 — Angular DevTools Deep Dive (20 min)

1. Open Angular DevTools on your running app
2. Click through the component tree — inspect properties and inputs
3. Open the Profiler, record, interact, and review change detection cycles

---

## 📝 Assignment — Recipe Book Starter App

Build a **Recipe Book** starter app with standalone components:

### Data Model

```ts
export interface Recipe {
  id: number;
  name: string;
  description: string;
  ingredients: string[];
  cookingTime: number;          // in minutes
  difficulty: 'Easy' | 'Medium' | 'Hard';
  imageUrl: string;
}
```

### Components (All Standalone)

1. **AppComponent** — holds recipe data (seed at least 4 recipes)
2. **RecipeListComponent** — receives recipes via `@Input()`, renders a grid using `@for`
3. **RecipeDetailComponent** — receives a single recipe via `@Input()`, shows full details

### Features

- Clicking a recipe in the list selects it (store `selectedRecipe` in AppComponent)
- `@if` conditionally shows the detail view when a recipe is selected
- Use `@for` with `track recipe.id` for the list
- Style with Tailwind CSS or plain CSS — no unstyled elements

**Submission:** Angular project folder (minus `node_modules`) with README.

### Optional Bonus Assignments

1. **`@Output()` Close Button:** Add an "×" close button in `RecipeDetailComponent` that emits an event to clear the selection in `AppComponent`.
2. **Search Filter:** Add a search input with `[(ngModel)]` that filters recipes by name in real time.
3. **Difficulty Badges:** Colour-code the difficulty level — green for Easy, orange for Medium, red for Hard — using `[class]` or `[ngClass]` bindings.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Angular Documentation](https://angular.dev) | The official, comprehensive resource — tutorials, guides, and API reference. |
| [Angular CLI Reference](https://angular.dev/cli) | Complete reference for all `ng` commands. |
| [Angular DevTools Guide](https://angular.dev/tools/devtools) | Official guide to installing and using DevTools. |
| [Standalone Components Guide](https://angular.dev/guide/standalone) | Deep dive into standalone architecture. |
| [Angular Signals Tutorial](https://angular.dev/tutorials/signals) | Learn Angular's reactive primitive. |
| [Angular Playground](https://angular.dev/playground) | Test Angular code online without setup. |

---

## 📌 Key Takeaways

- Angular is an **opinionated, batteries-included platform** — CLI, router, forms, HTTP, testing all built-in
- Angular v21 is **standalone-first** and **zoneless by default** — NgModule and zone.js are legacy
- The Angular CLI generates code following best-practice conventions: `ng g c`, `ng g s`
- Standalone components use `imports: [...]` to declare their dependencies directly
- Template syntax: `{{ }}` interpolation, `[ ]` property binding, `( )` event binding, `[( )]` two-way binding
- **`@if`, `@for`, `@switch`** replace the old `*ngIf` / `*ngFor` structural directives
- Angular DevTools provides component tree inspection, signal graphs, and performance profiling

---

*Next Lecture: [Lecture 24 — Components, Data Binding & Lifecycle Hooks](./24%20-%20Components,%20Data%20Binding%20%26%20Lifecycle%20Hooks.md)*
