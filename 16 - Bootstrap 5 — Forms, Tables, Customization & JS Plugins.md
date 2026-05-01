# Lecture 16: Bootstrap 5 — Forms, Tables, Customization & JS Plugins

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Build professional forms with floating labels, input groups, and validation states
- Style custom form controls: switches, range sliders, file inputs
- Create responsive data tables with Bootstrap styling
- Use interactive JS components: dropdowns, tabs, accordions, tooltips, toasts
- Customise Bootstrap's design system by overriding Sass variables
- Build custom components that follow Bootstrap conventions

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Forms: floating labels, input groups, validation states
- Custom form controls: switches, range, file input
- Tables: striped, bordered, hover, responsive variants
- JS Components: dropdowns, tabs, accordions, tooltips, toasts
- Customising Bootstrap with Sass variables
- Building custom components with Bootstrap's design tokens

### Part 2 — Practice / Lab (90–120 min)

- Complex form wizard with validation and progress steps
- Data table with sorting, pagination, and search
- Customise Bootstrap theme colours via Sass

---

## Forms — Floating Labels

Bootstrap 5 introduced **floating labels** — the label sits inside the input and floats up when the field has content:

```html
<div class="form-floating mb-3">
  <input type="email" class="form-control" id="email" placeholder="name@example.com">
  <label for="email">Email address</label>
</div>

<div class="form-floating mb-3">
  <textarea class="form-control" placeholder="Leave a comment" id="comments" style="height: 100px"></textarea>
  <label for="comments">Comments</label>
</div>
```

> [!NOTE]
> Floating labels require a `placeholder` attribute on the input (even if it seems redundant) — the CSS uses it to detect if the field is empty or filled.

---

## Forms — Input Groups

Combine text, icons, or buttons with form controls:

```html
<!-- Prepended text -->
<div class="input-group mb-3">
  <span class="input-group-text">@</span>
  <input type="text" class="form-control" placeholder="Username">
</div>

<!-- Icon + input + button -->
<div class="input-group mb-3">
  <span class="input-group-text"><i class="bi bi-envelope"></i></span>
  <input type="email" class="form-control" placeholder="Email">
  <button class="btn btn-outline-primary" type="button">Send</button>
</div>

<!-- Price input -->
<div class="input-group mb-3">
  <span class="input-group-text">$</span>
  <input type="number" class="form-control" placeholder="0.00">
  <span class="input-group-text">.00</span>
</div>
```

---

## Forms — Validation States

Bootstrap provides built-in validation styles that work with HTML5 validation:

### Setup

```html
<form class="needs-validation" novalidate>
  <div class="mb-3">
    <label for="email" class="form-label">Email</label>
    <input type="email" class="form-control" id="email" required>
    <div class="invalid-feedback">Please provide a valid email.</div>
    <div class="valid-feedback">Looks good!</div>
  </div>
  <button class="btn btn-primary" type="submit">Submit</button>
</form>
```

### JavaScript to Activate

```js
const form = document.querySelector('.needs-validation');
form.addEventListener('submit', (event) => {
  if (!form.checkValidity()) {
    event.preventDefault();
    event.stopPropagation();
  }
  form.classList.add('was-validated');
});
```

| Class | What It Does |
|-------|-------------|
| `novalidate` | Disables browser-native validation popups (we show Bootstrap's instead) |
| `was-validated` | Added to form after first submit — shows green/red feedback |
| `.invalid-feedback` | Error message shown when field is invalid |
| `.valid-feedback` | Success message shown when field is valid |
| `.is-invalid` / `.is-valid` | Set manually on individual inputs for server-side validation |

> [!WARNING]
> **Never rely only on client-side validation.** Always validate on the server too. Bootstrap makes client-side feedback look good, but a user can bypass it with DevTools. Server-side validation (which we'll learn with ASP.NET) is the real security layer.

---

## Custom Form Controls

### Checkboxes, Radios & Switches

```html
<!-- Checkbox -->
<div class="form-check">
  <input class="form-check-input" type="checkbox" id="terms">
  <label class="form-check-label" for="terms">Accept terms</label>
</div>

<!-- Switch (toggle) -->
<div class="form-check form-switch">
  <input class="form-check-input" type="checkbox" id="notifications">
  <label class="form-check-label" for="notifications">Enable notifications</label>
</div>

<!-- Inline radios -->
<div class="form-check form-check-inline">
  <input class="form-check-input" type="radio" name="plan" id="free">
  <label class="form-check-label" for="free">Free</label>
</div>
<div class="form-check form-check-inline">
  <input class="form-check-input" type="radio" name="plan" id="pro">
  <label class="form-check-label" for="pro">Pro</label>
</div>
```

### Range Slider & File Input

```html
<!-- Range -->
<label for="price" class="form-label">Price: $<span id="priceValue">50</span></label>
<input type="range" class="form-range" min="0" max="100" id="price">

<!-- File -->
<div class="mb-3">
  <label for="avatar" class="form-label">Upload avatar</label>
  <input class="form-control" type="file" id="avatar">
</div>
```

---

## Bootstrap Tables

```html
<div class="table-responsive">
  <table class="table table-striped table-hover table-bordered">
    <thead class="table-dark">
      <tr>
        <th>#</th>
        <th>Name</th>
        <th>Email</th>
        <th>Role</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>1</td>
        <td>Alice</td>
        <td>alice@example.com</td>
        <td><span class="badge bg-success">Admin</span></td>
      </tr>
      <!-- more rows -->
    </tbody>
  </table>
</div>
```

### Table Classes

| Class | Effect |
|-------|--------|
| `.table` | Base table styling |
| `.table-striped` | Alternating row colours |
| `.table-hover` | Highlight row on hover |
| `.table-bordered` | Borders on all cells |
| `.table-borderless` | No borders |
| `.table-sm` | Compact/smaller rows |
| `.table-responsive` | Adds horizontal scrolling on small screens (wrap the table) |
| `.table-dark` | Dark theme for table header or entire table |

> [!TIP]
> Always wrap tables in `<div class="table-responsive">` for mobile compatibility. On small screens, the table will scroll horizontally instead of breaking the layout.

---

## JS Components — Dropdowns

```html
<div class="dropdown">
  <button class="btn btn-secondary dropdown-toggle" data-bs-toggle="dropdown">
    Actions
  </button>
  <ul class="dropdown-menu">
    <li><a class="dropdown-item" href="#">Edit</a></li>
    <li><a class="dropdown-item" href="#">Delete</a></li>
    <li><hr class="dropdown-divider"></li>
    <li><a class="dropdown-item text-danger" href="#">Archive</a></li>
  </ul>
</div>
```

## JS Components — Tabs

```html
<ul class="nav nav-tabs" role="tablist">
  <li class="nav-item">
    <button class="nav-link active" data-bs-toggle="tab" data-bs-target="#home">Home</button>
  </li>
  <li class="nav-item">
    <button class="nav-link" data-bs-toggle="tab" data-bs-target="#profile">Profile</button>
  </li>
</ul>
<div class="tab-content mt-3">
  <div class="tab-pane fade show active" id="home">Home content...</div>
  <div class="tab-pane fade" id="profile">Profile content...</div>
</div>
```

## JS Components — Accordion

```html
<div class="accordion" id="faqAccordion">
  <div class="accordion-item">
    <h2 class="accordion-header">
      <button class="accordion-button" data-bs-toggle="collapse" data-bs-target="#q1">
        What is Bootstrap?
      </button>
    </h2>
    <div id="q1" class="accordion-collapse collapse show" data-bs-parent="#faqAccordion">
      <div class="accordion-body">
        Bootstrap is a front-end framework for building responsive websites.
      </div>
    </div>
  </div>
  <!-- more items -->
</div>
```

> [!NOTE]
> All JS components work via `data-bs-*` attributes — no JavaScript coding required for basic usage. The `data-bs-parent` attribute on accordion items ensures only one item is open at a time.

---

## Tooltips & Toasts

### Tooltips (Hover Tips)

```html
<button class="btn btn-secondary" data-bs-toggle="tooltip" data-bs-placement="top" title="This is a tooltip">
  Hover me
</button>
```

**Must be initialised in JavaScript:**

```js
document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => {
  new bootstrap.Tooltip(el);
});
```

### Toasts (Non-Blocking Notifications)

```html
<div class="toast-container position-fixed bottom-0 end-0 p-3">
  <div class="toast" id="successToast" role="alert">
    <div class="toast-header">
      <strong class="me-auto">Success</strong>
      <small>Just now</small>
      <button class="btn-close" data-bs-dismiss="toast"></button>
    </div>
    <div class="toast-body">Record saved successfully!</div>
  </div>
</div>
```

**Show programmatically:**

```js
const toast = new bootstrap.Toast(document.getElementById('successToast'));
toast.show();
```

> [!TIP]
> Tooltips and toasts need **manual JavaScript initialisation** — they don't work with just `data-bs-*` attributes alone. Tooltips need it for performance; toasts need it because they're typically triggered by actions.

---

## Customising Bootstrap with Sass

Bootstrap is built with **Sass** (SCSS). You can change almost everything by overriding variables **before** importing Bootstrap:

### Workflow

1. Install Bootstrap via npm: `npm install bootstrap`
2. Install Sass: `npm install --save-dev sass`
3. Create a `custom.scss` file:

```scss
// 1. Override Bootstrap variables BEFORE importing
$primary: #6f42c1;                    // Purple instead of blue
$secondary: #fd7e14;                  // Orange
$font-family-base: 'Poppins', sans-serif;
$border-radius: 0.5rem;
$enable-shadows: true;

// 2. Import all of Bootstrap
@import "../node_modules/bootstrap/scss/bootstrap";

// 3. Your custom styles AFTER
.hero-section {
  min-height: 100vh;
}
```

4. Compile: `npx sass custom.scss custom.css`

### Key Variables to Customise

| Variable | What It Controls | Default |
|----------|-----------------|---------|
| `$primary` | Primary brand colour | `#0d6efd` (blue) |
| `$secondary` | Secondary colour | `#6c757d` (grey) |
| `$font-family-base` | Base font | System font stack |
| `$border-radius` | Corner rounding | `0.375rem` |
| `$enable-shadows` | Enable shadow effects | `false` |
| `$spacer` | Base spacing unit | `1rem` |

> [!IMPORTANT]
> You must override variables **before** the `@import` statement. Overriding after the import has no effect — Bootstrap has already compiled with the default values.

---

## 🧪 Practice Labs

### Lab 1 — Multi-Step Form Wizard (50 min)

Build a 3-step registration form wizard:

1. **Step 1 — Account:** Email + password (floating labels)
2. **Step 2 — Personal:** First name, last name, phone (with country code input group)
3. **Step 3 — Confirmation:** Summary of entered data + submit button
4. Add a **progress bar** at the top showing step progress (33% → 66% → 100%)
5. "Previous" and "Next" buttons navigate between steps (use Bootstrap tabs or JS to show/hide)
6. Validate each step before allowing "Next" (use `was-validated` logic)
7. Show a **toast notification** on successful submit

### Lab 2 — Styled Data Table (35 min)

1. Create a table with **20+ rows** of employee data (name, email, role, status, actions)
2. Style with `.table-striped .table-hover`
3. Add a dark header with `.table-dark`
4. Wrap in `.table-responsive`
5. Add action **dropdowns** in the last column (Edit, Delete, Archive)
6. Use **badges** for the status column (`bg-success` for Active, `bg-danger` for Inactive)
7. **Bonus:** Add client-side sorting (click column headers) and pagination with vanilla JS

### Lab 3 — Custom Bootstrap Theme via Sass (35 min)

1. Set up a Vite project with Sass support
2. Create `custom.scss` and override at least 5 variables:
   - `$primary`, `$secondary`, `$font-family-base`, `$border-radius`, `$enable-shadows`
3. Import Bootstrap from `node_modules`
4. Compile and apply to a sample page (your table from Lab 2 or a card layout)
5. Verify all components reflect the new theme colours

---

## 📝 Assignment — Admin Dashboard

Build a complete **Admin Dashboard** using Bootstrap 5:

### Required Sections

1. **Sidebar navigation** — Fixed on desktop, collapsible on mobile. Links: Dashboard, Users, Products, Settings
2. **Data table** — Users list with name, email, role, status badge, and action dropdown (Edit/Delete)
3. **CRUD modals:**
   - "Add User" button opens a modal with a form
   - "Edit" opens the same modal pre-filled
   - "Delete" triggers a confirmation modal
4. **Form wizard** — Multi-step "Create Product" flow (Basic Info → Pricing → Media → Review)
5. **Toast notifications** — Show toasts for success actions ("User saved", "Product deleted")

### Customisation

- Override at least `$primary`, `$secondary`, and one typography variable via Sass
- Provide both the compiled CSS and the `.scss` source file

### Technical Requirements

- Use Bootstrap JS for modals, toasts, tooltips, and accordions
- Fully responsive (sidebar collapses on mobile)
- No other CSS framework

**Submission:** HTML file(s), compiled CSS, and Sass source. Include a brief README.

### Optional Bonus Assignments

1. **Chart Integration:** Add a Chart.js bar chart to the dashboard showing "Monthly Sales" or similar data. Include Chart.js via CDN.
2. **Search & Filter Table:** Add a search input above the table that filters rows in real-time (using the `input` event from Lecture 11). Add dropdown filters for role and status.
3. **Theme Switcher:** Create a dropdown in the navbar that lets users switch between 3 colour themes (e.g., Blue, Purple, Green). Store the theme selection in `localStorage` and load it on page refresh. Implement using CSS custom properties or separate compiled Sass files.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Bootstrap 5 — Forms](https://getbootstrap.com/docs/5.3/forms/overview/) | Official docs for all form elements, floating labels, and validation. |
| [Bootstrap 5 — Components](https://getbootstrap.com/docs/5.3/components/) | Every interactive component with examples and JS API docs. |
| [Bootstrap Sass Variables](https://github.com/twbs/bootstrap/blob/main/scss/_variables.scss) | Full list of customisable variables — the definitive reference. |
| [Sass Documentation](https://sass-lang.com/) | Official Sass docs for learning SCSS syntax and features. |
| [Chart.js](https://www.chartjs.org/) | Simple, clean charting library for the dashboard bonus assignment. |
| [Bootswatch](https://bootswatch.com/) | Free Bootstrap themes for inspiration on custom theming. |

---

## 📌 Key Takeaways

- **Floating labels** save space and look modern — require a `placeholder` for CSS to work
- **Input groups** combine text, icons, and buttons with form fields
- **Validation** works with `novalidate` + `was-validated` + `.invalid-feedback`
- Always wrap tables in `.table-responsive` for mobile support
- **Interactive components** (dropdowns, tabs, accordions) work via `data-bs-*` attributes
- **Tooltips and toasts** require manual JS initialisation
- **Customise Bootstrap** by overriding Sass variables **before** the `@import` — never after
- Building custom components using Bootstrap's design tokens ensures visual consistency

---

*Next Lecture: [Lecture 17 — Tailwind CSS: Utility-First Fundamentals](./17%20-%20Tailwind%20CSS%20—%20Utility-First%20Fundamentals.md)*