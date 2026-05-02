# Lecture 30: Angular Material & Component Libraries

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Install and theme Angular Material with `ng add @angular/material`
- Use core components: buttons, inputs, cards, tables, dialogs, snackbars
- Build responsive layouts with `MatSidenav`, `MatToolbar`, `MatMenu`
- Implement data tables with `MatSort`, `MatPaginator`, and filtering
- Use Angular CDK for virtual scrolling and drag-and-drop
- Evaluate alternative libraries: PrimeNG, NG-ZORRO, Clarity
- Understand Angular Aria headless accessibility primitives

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Angular Material: installation, theming, typography
- Core components: buttons, inputs, cards, tables, dialogs
- Navigation: `MatSidenav`, `MatToolbar`, `MatMenu`, `MatTabs`, `MatStepper`
- Angular CDK: virtual scrolling, drag-and-drop, overlay, accessibility
- Alternatives: PrimeNG, NG-ZORRO, Clarity — selection criteria
- Angular Aria: headless accessible primitives (Developer Preview)

### Part 2 — Practice / Lab (90–120 min)

- Set up Material with a custom theme
- Build a data table with sorting, pagination, filtering
- Build a drag-and-drop Kanban board with the CDK

---

## Angular Material — What & Why

| Package | Purpose |
|---------|---------|
| `@angular/material` | 30+ Material Design UI components |
| `@angular/cdk` | Low-level behaviour primitives (no styling) |

### Why Angular Material?

- ✅ **Official** — built by the Angular team, guaranteed compatibility
- ✅ **Accessible** — ARIA patterns, keyboard nav, screen readers out of the box
- ✅ **Customisable** — Sass theming system for brand colours, typography, density
- ✅ **CDK** — build custom components with battle-tested interactions
- ✅ **Material Design 3** — v21 supports MD3 with dynamic colour

---

## Installation

```bash
ng add @angular/material
```

This installs packages, sets up a theme, adds Roboto font and Material Icons, and optionally configures animations.

### Using Components (Standalone)

```ts
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';

@Component({
  imports: [MatButtonModule, MatCardModule],
  // ...
})
```

> [!NOTE]
> Each Material module must be imported individually in the component that uses it — no global import.

---

## Theming

### Custom Theme

```scss
@use '@angular/material' as mat;

@include mat.core();

$my-primary: mat.define-palette(mat.$indigo-palette);
$my-accent: mat.define-palette(mat.$pink-palette, A200, A100, A400);

$my-theme: mat.define-light-theme((
  color: (primary: $my-primary, accent: $my-accent),
  typography: mat.define-typography-config(),
  density: 0,
));

@include mat.all-component-themes($my-theme);
```

### Dark Mode

```scss
$dark-theme: mat.define-dark-theme(( color: (primary: $my-primary, accent: $my-accent) ));

.dark-mode {
  @include mat.all-component-colors($dark-theme);
}
```

---

## Core Components

### Buttons

```html
<button mat-button>Basic</button>
<button mat-raised-button color="primary">Raised</button>
<button mat-flat-button color="warn">Flat</button>
<button mat-icon-button><mat-icon>home</mat-icon></button>
<button mat-fab color="primary"><mat-icon>add</mat-icon></button>
```

### Form Fields

```html
<mat-form-field appearance="outline">
  <mat-label>Email</mat-label>
  <input matInput type="email" placeholder="name@example.com">
  <mat-icon matSuffix>email</mat-icon>
  <mat-hint>Enter your work email</mat-hint>
  <mat-error>Valid email required</mat-error>
</mat-form-field>
```

### Cards

```html
<mat-card>
  <mat-card-header>
    <mat-card-title>Title</mat-card-title>
    <mat-card-subtitle>Subtitle</mat-card-subtitle>
  </mat-card-header>
  <mat-card-content><p>Content here.</p></mat-card-content>
  <mat-card-actions>
    <button mat-button>LIKE</button>
    <button mat-button>SHARE</button>
  </mat-card-actions>
</mat-card>
```

---

## Data Table — MatTable, MatSort & MatPaginator

```ts
@Component({
  imports: [MatTableModule, MatSortModule, MatPaginatorModule],
  template: `
    <table mat-table [dataSource]="dataSource" matSort>
      <ng-container matColumnDef="name">
        <th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th>
        <td mat-cell *matCellDef="let user">{{ user.name }}</td>
      </ng-container>
      <!-- ... other columns ... -->
      <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
      <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
    </table>
    <mat-paginator [pageSizeOptions]="[5, 10, 25]" showFirstLastButtons />
  `
})
export class UsersTableComponent {
  displayedColumns = ['id', 'name', 'email', 'role'];
  dataSource = new MatTableDataSource<User>(USERS_DATA);
  sort = viewChild.required(MatSort);
  paginator = viewChild.required(MatPaginator);

  ngAfterViewInit() {
    this.dataSource.sort = this.sort();
    this.dataSource.paginator = this.paginator();
  }

  applyFilter(event: Event) {
    this.dataSource.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
  }
}
```

---

## Navigation — Sidenav, Toolbar & Menu

```html
<mat-sidenav-container>
  <mat-sidenav #sidenav mode="over">
    <mat-nav-list>
      <a mat-list-item routerLink="/dashboard">Dashboard</a>
      <a mat-list-item routerLink="/users">Users</a>
    </mat-nav-list>
  </mat-sidenav>
  <mat-sidenav-content>
    <mat-toolbar color="primary">
      <button mat-icon-button (click)="sidenav.toggle()">
        <mat-icon>menu</mat-icon>
      </button>
      <span>My App</span>
    </mat-toolbar>
    <router-outlet />
  </mat-sidenav-content>
</mat-sidenav-container>
```

Sidenav modes: `over` (floats), `push` (pushes content), `side` (always visible).

---

## Angular CDK — Behaviour Without Style

The CDK provides unstyled interaction primitives — use with **any** CSS framework:

| Category | Purpose |
|----------|---------|
| Drag and Drop | Declarative drag-and-drop with sorting |
| Scrolling | Virtual scrolling for large datasets |
| Overlay | Floating panels (tooltips, dialogs) |
| Accessibility | Focus management, ARIA utilities |
| Clipboard | Copy/paste helpers |

### Virtual Scrolling

```html
<cdk-virtual-scroll-viewport itemSize="48" class="viewport">
  <div *cdkVirtualFor="let item of items">{{ item.name }}</div>
</cdk-virtual-scroll-viewport>
```

### Drag-and-Drop

```html
<div cdkDropList (cdkDropListDropped)="drop($event)">
  @for (item of items; track item) {
    <div cdkDrag>{{ item }}</div>
  }
</div>
```

---

## Alternative Libraries

| Criteria | Angular Material | PrimeNG | NG-ZORRO | Clarity |
|----------|-----------------|---------|----------|---------|
| Maintainer | Google (Angular Team) | PrimeTek | Community + Alibaba | VMware |
| Components | 30+ | 80+ | 70+ | 40+ |
| Design | Material Design 3 | Styled or Unstyled | Ant Design | Clarity Design |
| CDK | Full CDK (17+ behaviours) | No equivalent | Limited | No equivalent |
| Best for | First-party support | Max component coverage | Enterprise (Asian) | Complete design system |

> [!TIP]
> Pick **one** library and commit. Mixing design systems creates visual inconsistency and increases bundle size.

---

## Angular Aria (Developer Preview)

`@angular/aria` provides headless accessibility primitives for custom components — ARIA roles, keyboard handling, focus management:

```ts
import { Combobox, ComboboxInput, Listbox, Option } from '@angular/aria';

@Component({
  imports: [Combobox, ComboboxInput, Listbox, Option],
  template: `
    <div ngCombobox>
      <input ngComboboxInput />
      <div ngListbox>
        @for (opt of options; track opt) {
          <div ngOption>{{ opt }}</div>
        }
      </div>
    </div>
  `
})
```

> [!WARNING]
> Angular Aria is **Developer Preview** — not yet stable. If using Angular Material, its components already include accessibility. Use Aria for custom design systems.

---

## 🧪 Practice Labs

### Lab 1 — Custom Theme Setup (25 min)

1. Run `ng add @angular/material`
2. Define custom primary/accent palettes in `styles.scss`
3. Add a dark theme under `.dark-theme` class
4. Verify with a button, card, and input

### Lab 2 — Data Table with Sort, Paginate & Filter (50 min)

1. Create `UsersTableComponent` with 20+ mock users
2. Columns: id, name, email, role, actions
3. Add `MatSort`, `MatPaginator` (5/10/25), and filter input
4. Edit/Delete buttons per row
5. **Bonus:** Open `MatDialog` for editing

### Lab 3 — CDK Drag-and-Drop Kanban Board (45 min)

1. Three columns: "To Do", "In Progress", "Done"
2. Tasks draggable with `cdkDrag`, columns droppable with `cdkDropList`
3. Use `transferArrayItem()` for cross-column moves
4. Style with custom CSS (not Material) — show CDK is design-agnostic

---

## 📝 Assignment — CRM Interface

Build a **CRM Interface** with Angular Material:

### Features

1. **Dashboard** (`/dashboard`): Metric cards (Total Contacts, Active Deals, Revenue) in `MatGridList`
2. **Contacts Table** (`/contacts`): `MatTable` with sort, paginate, filter, Edit/Delete dialogs
3. **Contact Dialog**: `MatDialog` with reactive form, validation, save/cancel
4. **Notifications**: `MatSnackBar` for CRUD feedback (3s auto-dismiss, "Undo" for deletes)
5. **Layout**: `MatSidenav` + `MatToolbar` + user `MatMenu`, responsive

### Requirements

- All components standalone, typed `Contact` interface, `inject()`, OnPush
- Individual Material module imports per component

**Submission:** Angular project folder with README and screenshot.

### Optional Bonus Assignments

1. **Dark Mode Toggle:** Add a toggle in the toolbar that swaps Material themes via a CSS class.
2. **Column Reorder:** Use `cdkDragDrop` to allow users to reorder table columns.
3. **Chart Integration:** Add a Chart.js bar chart in a dashboard card showing contacts by status.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Angular Material — Components](https://material.angular.io/components/categories) | Full component catalog with examples. |
| [Angular Material — Theming](https://material.angular.io/guide/theming) | Custom themes, palettes, and dark mode. |
| [Angular CDK — Overview](https://material.angular.io/cdk/categories) | All CDK behaviour primitives. |
| [PrimeNG](https://primeng.org) | 80+ rich Angular components. |
| [NG-ZORRO](https://ng.ant.design) | Ant Design for Angular. |
| [Clarity Design](https://clarity.design) | VMware enterprise design system. |

---

## 📌 Key Takeaways

- **Angular Material** is the official, accessible, themeable component library for Angular
- Install with `ng add @angular/material` — handles theme, fonts, and animations
- **MatTable** with **MatSort** and **MatPaginator** covers most data display needs
- **Angular CDK** provides unstyled behaviour primitives — usable with any design system
- **PrimeNG** for maximum component coverage; **NG-ZORRO** for Ant Design; **Clarity** for complete design systems
- Pick one library per project — don't mix design systems
- **Angular Aria** is the future of headless accessibility for custom components

---

*Next Lecture: [Lecture 31 — State Management with RxJS & Services](./31%20-%20State%20Management%20with%20RxJS%20%26%20Services.md)*