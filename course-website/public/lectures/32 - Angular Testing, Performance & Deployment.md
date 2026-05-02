# Lecture 32: Angular Testing, Performance & Deployment

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Write unit tests with Vitest using `TestBed` and `ComponentFixture`
- Test signal `input()` / `output()` with `componentRef.setInput()`
- Mock HTTP calls with `HttpTestingController`
- Understand E2E testing with Playwright and Cypress
- Optimise performance: OnPush, lazy loading, `@defer`, incremental hydration
- Build for production with `ng build` (esbuild) and bundle budgets
- Deploy to Netlify, Vercel, or Firebase with SPA routing

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Vitest: Angular v21's default test runner
- Unit testing components: `TestBed`, `ComponentFixture`, signal inputs/outputs
- Testing services: `HttpTestingController`
- E2E testing: Cypress vs Playwright
- Performance: zoneless, OnPush, lazy loading, `@defer`
- Incremental hydration (SSR)
- Production builds: esbuild, budgets, bundle analysis
- Deployment: Netlify, Vercel, Firebase

### Part 2 — Practice / Lab (90–120 min)

- Unit tests for a signal-based component
- Mock HTTP calls in service tests
- Build and deploy to Netlify

---

## Vitest — Angular v21's Default Test Runner

Angular v21 replaces Karma + Jasmine with **Vitest** — tests start in under 1 second:

| Aspect | Karma + Jasmine | Vitest (v21) |
|--------|----------------|-------------|
| Startup | 15–45 seconds | < 1 second |
| Environment | Real browser (slow) | jsdom (fast) + optional Browser Mode |
| Build tool | Webpack | Vite (ES modules) |
| API | Jasmine | Jest-compatible (`describe`, `it`, `expect`) |
| Watch mode | Re-bundles everything | HMR-style instant reload |
| Fake timers | `fakeAsync` / `tick()` | `vi.useFakeTimers()` |

```bash
ng new my-app       # Vitest is the default
ng test             # Runs in < 3 seconds
```

---

## Unit Testing Components

### Basic Component Test

```ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect } from 'vitest';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let component: AppComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],   // standalone → imports
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the title', () => {
    component.title = 'My App';
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('My App');
  });
});
```

### Testing Signal Inputs

```ts
it('should use the initial input value', () => {
  fixture.componentRef.setInput('initialCount', 10);
  fixture.detectChanges();
  expect(fixture.nativeElement.querySelector('[data-testid="count"]')?.textContent).toBe('10');
});
```

### Testing Signal Outputs

```ts
it('should emit on increment', () => {
  let emitted: number | undefined;
  fixture.componentInstance.countChanged.subscribe(val => emitted = val);
  fixture.nativeElement.querySelector('button').click();
  expect(emitted).toBe(1);
});
```

> [!TIP]
> Use `data-testid` attributes for DOM selectors — they're immune to CSS changes and clearly indicate testing intent.

---

## Testing Services with `HttpTestingController`

```ts
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should fetch all users', () => {
    const mockUsers: User[] = [{ id: 1, name: 'Alice', email: 'a@t.com' }];

    service.getAll().subscribe(users => expect(users).toEqual(mockUsers));

    const req = httpMock.expectOne('/api/users');
    expect(req.request.method).toBe('GET');
    req.flush(mockUsers);
  });

  it('should handle 404', () => {
    service.getById(999).subscribe({
      error: err => expect(err.status).toBe(404)
    });
    httpMock.expectOne('/api/users/999').flush('Not found', { status: 404, statusText: 'Not Found' });
  });
});
```

> [!IMPORTANT]
> Always call `httpMock.verify()` in `afterEach` — it fails the test if any request was made but not flushed.

---

## E2E Testing — Cypress vs Playwright

| Feature | Cypress | Playwright |
|---------|---------|-----------|
| Browsers | Chromium-based | Chromium, Firefox, WebKit |
| Parallel | Paid (Cypress Cloud) | Free (sharding built-in) |
| API style | Chainable (`cy.get().click()`) | Async (`await page.click()`) |
| Auto-waiting | Built-in | Built-in |

### Playwright Example

```ts
import { test, expect } from '@playwright/test';

test('should login successfully', async ({ page }) => {
  await page.goto('http://localhost:4200/login');
  await page.fill('[data-testid="email"]', 'admin@test.com');
  await page.fill('[data-testid="password"]', 'correct');
  await page.click('[data-testid="login-btn"]');
  await expect(page).toHaveURL('/dashboard');
});
```

---

## Performance Optimisation

### Key Performance Levers

| Technique | What It Does | v21 Status |
|-----------|-------------|-----------|
| Zoneless change detection | CD only on signal/event changes | Default |
| OnPush | Skip subtree unless inputs change | Recommended |
| Lazy-loaded routes | Defer route JS until navigation | 30% faster in v21 |
| `@for` track | Unique ID per item for DOM reuse | Required (compiler enforced) |
| `NgOptimizedImage` | Prioritise LCP, lazy load others | Stable |

### OnPush with Signals

```ts
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<h2>{{ user().name }}</h2>`
})
export class UserCardComponent {
  user = input.required<User>();
  // Signal inputs automatically mark OnPush components dirty — no markForCheck() needed
}
```

---

## `@defer` Blocks

Defer loading component code until a trigger condition:

```html
@defer (on viewport) {
  <app-heavy-chart [data]="chartData" />
} @placeholder {
  <div>Chart loading...</div>
} @loading (minimum 500ms) {
  <spinner />
} @error {
  <p>Failed to load chart.</p>
}
```

### Triggers

| Trigger | When |
|---------|------|
| `on idle` | Browser is idle |
| `on viewport` | Element enters viewport |
| `on interaction` | User clicks/focuses |
| `on hover` | User hovers |
| `on timer(5s)` | After delay |
| `when condition` | Expression becomes truthy |

### Incremental Hydration (SSR)

```html
@defer (hydrate on viewport) {
  <app-reviews />
}
```

Server renders full HTML, but JavaScript loads only when user scrolls to it.

```ts
// app.config.ts
provideClientHydration(withIncrementalHydration())
```

---

## Production Builds

```bash
ng build    # Production by default, uses esbuild
```

| Optimisation | Description |
|-------------|-------------|
| AOT compilation | Templates compiled at build time |
| esbuild bundling | Ultra-fast minification, tree-shaking |
| Code splitting | Lazy routes → separate chunks |
| Asset hashing | Cache busting via content hashes |

### Bundle Budgets

```json
"budgets": [{
  "type": "initial",
  "maximumWarning": "250kb",
  "maximumError": "500kb"
}]
```

---

## Deployment

### Netlify

```bash
ng build
npx netlify-cli deploy --prod --dir=dist/my-app/browser
```

Add `src/_redirects`: `/*    /index.html   200`

### Vercel

```bash
ng build
npx vercel --prod dist/my-app/browser
```

### Firebase

```bash
ng add @angular/fire
ng deploy
```

### CI/CD with GitHub Actions

```yaml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '22', cache: 'npm' }
      - run: npm ci
      - run: npx ng test --watch=false
      - run: npx ng build
      - name: Deploy to Netlify
        uses: nwtgck/actions-netlify@v2
        with:
          publish-dir: './dist/my-app/browser'
          production-branch: main
```

> [!WARNING]
> SPAs **require** a redirect rule (`/* → /index.html`). Without it, deep links return 404 on page refresh.

---

## 🧪 Practice Labs

### Lab 1 — Unit Tests for Signal Component (45 min)

1. Create/reuse `RatingComponent` with signal `input()` / `output()`
2. Test: renders correct star count, click emits value, `setInput()` for different `maxStars`
3. Use `data-testid` selectors
4. All tests pass with `ng test`

### Lab 2 — Mock HTTP in Service Tests (40 min)

1. Use `ProductService` from Lecture 29
2. Test `getAll()`, `getById()`, `create()`, `delete()`, and error handling
3. Use `provideHttpClientTesting()` + `HttpTestingController`
4. `httpMock.verify()` in `afterEach`

### Lab 3 — Build and Deploy to Netlify (35 min)

1. `ng build` — note output directory
2. Deploy: `npx netlify deploy --prod --dir=dist/...`
3. Add `_redirects` for SPA routing
4. Test deep links on live URL
5. **Bonus:** Set up GitHub Actions CI/CD

---

## 📝 Assignment — Final Angular Project

Complete the **E-commerce SPA** with full testing, optimisation, and deployment:

### Requirements

1. **Unit Tests (>80% coverage):** All components, services, and at least one pipe/directive. `HttpTestingController` for HTTP services. `data-testid` selectors.
2. **Performance:** OnPush on all components, `track` on all `@for`, 2+ lazy routes, 1+ `@defer` block.
3. **E2E Tests (2 scenarios):** Playwright or Cypress — browse→cart→checkout flow; auth guard redirect.
4. **Deployment:** Live URL on Netlify/Vercel/Firebase with working deep links.
5. **CI/CD (bonus):** GitHub Actions running tests + deploy on push.

**Submission:** Angular project with README containing: live URL, coverage screenshot, Lighthouse score, test instructions.

### Optional Bonus Assignments

1. **Lighthouse 95+:** Achieve a mobile Lighthouse performance score of 95+ on the deployed URL.
2. **Visual Regression:** Set up Playwright screenshot comparison tests for key pages.
3. **`httpResource` Integration:** Replace one `HttpClient` subscription with `httpResource` and write a test for it.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Angular — Testing Guide](https://angular.dev/guide/testing) | Official testing documentation (Vitest default). |
| [Angular — Vitest Migration](https://angular.dev/guide/testing/migrating-to-vitest) | Migration guide from Karma to Vitest. |
| [Angular — Performance](https://angular.dev/best-practices/performance) | Lazy loading, `@defer`, `NgOptimizedImage`, SSR. |
| [Angular — Deployment](https://angular.dev/tools/cli/deployment) | `ng deploy`, manual deployment, hosting platforms. |
| [Angular — Incremental Hydration](https://angular.dev/guide/incremental-hydration) | `@defer (hydrate ...)` triggers for SSR. |
| [Playwright](https://playwright.dev/) | Cross-browser E2E testing framework. |
| [Vitest](https://vitest.dev/) | Fast Vite-native testing framework. |

---

## 📌 Key Takeaways

- **Vitest** replaces Karma — tests start in < 1 second with Jest-compatible API
- Use `componentRef.setInput()` to test signal inputs, subscribe to outputs directly
- `HttpTestingController` mocks HTTP — always `verify()` in `afterEach`
- **OnPush + signals** = automatic dirty marking — no `markForCheck()` needed
- **`@defer`** defers JS loading until viewport/interaction/idle — critical for LCP
- **Incremental hydration** extends `@defer` to SSR — serve HTML, hydrate on demand
- **`ng build`** with esbuild produces optimised, tree-shaken, hashed bundles
- Always configure **SPA redirects** (`/* → /index.html`) on hosting platforms
- **CI/CD** with GitHub Actions automates test → build → deploy pipelines

---

🎉 **Congratulations!** You've completed **Module 5: Angular Framework** — from first component to deployed production app.

*Next Module: [Module 6 — C# & .NET Fundamentals](./33%20-%20C%23%20Fundamentals.md)*