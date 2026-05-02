# Lecture 15: Bootstrap 5 — Grid System, Components & Utilities

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Understand Bootstrap's mobile-first philosophy and how to include it in a project
- Build responsive layouts using the 12-column grid system with containers, rows, and columns
- Use Bootstrap breakpoints to create different layouts at different screen sizes
- Implement core components: Navbar, Cards, Buttons, Alerts, Badges, Progress, Spinners
- Apply utility classes for spacing, colours, display, and Flexbox
- Add icons using Bootstrap Icons

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- What is Bootstrap? Philosophy & inclusion (CDN / npm)
- The Grid System: containers, rows, responsive columns
- Breakpoints and responsive column behaviour
- Core Components: Navbar, Cards, Buttons, Alerts, Badges, Progress, Spinners
- Utility Classes: spacing (`m-*`, `p-*`), colour (`bg-*`, `text-*`), display, flex
- Bootstrap Icons

### Part 2 — Practice / Lab (90–120 min)

- Build a responsive dashboard using the Bootstrap Grid
- Build a landing page with only Bootstrap classes (no custom CSS)
- Implement a modal-based login/registration flow

---

## What is Bootstrap?

**Bootstrap** is the world's most popular front-end framework for building responsive, mobile-first websites quickly — without writing CSS from scratch.

**In plain English:** Bootstrap is like a toolbox full of pre-built, pre-styled parts. Instead of crafting every button, navbar, and card from scratch with custom CSS, you just add Bootstrap classes to your HTML and the styling is done for you.

### Key Features

| Feature | What It Means |
|---------|-------------|
| **Mobile-first** | Designs start small and scale up for larger screens |
| **12-column grid** | A flexible layout system for responsive designs |
| **Pre-built components** | Navbars, cards, modals, carousels, forms, and more — ready to use |
| **Utility classes** | Single-purpose CSS helpers for spacing, colours, display, etc. |
| **No jQuery** | Bootstrap 5 removed the jQuery dependency — it's pure JavaScript |

### Adding Bootstrap to Your Page (CDN)

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Bootstrap Page</title>
  <!-- Bootstrap CSS -->
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body>
  <!-- Your content here -->

  <!-- Bootstrap JS Bundle (includes Popper for dropdowns, modals, tooltips) -->
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js" defer></script>
</body>
</html>
```

> [!IMPORTANT]
> Always include the **JS bundle** (not just the CSS) if you use interactive components like modals, dropdowns, tooltips, or carousels. The bundle includes Popper.js for positioning.

---

## The Bootstrap Grid System

The grid is Bootstrap's foundation — a **12-column** layout system built with Flexbox.

### Three Building Blocks

| Element | Class | What It Does |
|---------|-------|-------------|
| **Container** | `.container` or `.container-fluid` | Centers content and provides horizontal padding |
| **Row** | `.row` | Creates a horizontal group of columns |
| **Column** | `.col`, `.col-{breakpoint}-{span}` | Defines how wide each column is (out of 12) |

### Basic Example

```html
<div class="container">
  <div class="row">
    <div class="col-sm-6 col-lg-4">Column 1</div>
    <div class="col-sm-6 col-lg-4">Column 2</div>
    <div class="col-sm-12 col-lg-4">Column 3</div>
  </div>
</div>
```

**What this does:**
- On **large screens** (≥992px): 3 equal columns (4+4+4 = 12)
- On **small screens** (≥576px): 2 columns in row 1, full-width in row 2 (6+6, then 12)
- On **extra-small** (<576px): All columns stack vertically (full width)

### Container Types

| Class | Behaviour |
|-------|-----------|
| `.container` | Fixed width, responsive — changes at each breakpoint |
| `.container-fluid` | Full width — always 100% of the viewport |
| `.container-{breakpoint}` | Full width until the specified breakpoint, then fixed |

> [!NOTE]
> Columns **must** be direct children of rows. Rows must be inside containers. Violating this nesting causes layout issues. Column numbers in a row should add up to 12 (or less); if they exceed 12, extra columns wrap to a new line.

---

## Bootstrap Breakpoints

Bootstrap's responsive breakpoints are consistent across all components:

| Breakpoint | Class Infix | Min Width | Example |
|-----------|------------|-----------|---------|
| Extra small | *(none)* | <576px | `.col-12` |
| Small | `sm` | ≥576px | `.col-sm-6` |
| Medium | `md` | ≥768px | `.col-md-4` |
| Large | `lg` | ≥992px | `.col-lg-3` |
| Extra large | `xl` | ≥1200px | `.col-xl-2` |
| Extra extra large | `xxl` | ≥1400px | `.col-xxl-1` |

**How they work:**
- Classes **without** an infix apply to **all** breakpoints: `.col-6` is always 6 columns wide
- Classes **with** an infix apply from that breakpoint **upward**: `.col-md-4` means "4 columns from medium screens and up"
- Mobile-first: start with the smallest screen, then add classes for larger screens

---

## Core Components — Navbar

The navbar is a responsive navigation header that automatically collapses into a hamburger menu on small screens:

```html
<nav class="navbar navbar-expand-lg navbar-dark bg-dark">
  <div class="container">
    <a class="navbar-brand" href="#">Brand</a>
    <button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#navbarNav">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="navbarNav">
      <ul class="navbar-nav ms-auto">
        <li class="nav-item"><a class="nav-link active" href="#">Home</a></li>
        <li class="nav-item"><a class="nav-link" href="#">About</a></li>
        <li class="nav-item"><a class="nav-link" href="#">Contact</a></li>
      </ul>
    </div>
  </div>
</nav>
```

| Class | What It Does |
|-------|-------------|
| `navbar-expand-lg` | Expand to horizontal links on large screens; hamburger on smaller |
| `navbar-dark bg-dark` | Light text on dark background |
| `ms-auto` | Push navigation links to the right (margin-start auto) |
| `data-bs-toggle="collapse"` | JavaScript toggle for the hamburger menu |

> [!WARNING]
> Bootstrap 5 uses `data-bs-*` attributes (not `data-*` from Bootstrap 4). If your modals, dropdowns, or toggles aren't working, check for this common mistake.

---

## Core Components — Cards

Cards are flexible content containers:

```html
<div class="card" style="width: 18rem;">
  <img src="photo.jpg" class="card-img-top" alt="Description">
  <div class="card-body">
    <h5 class="card-title">Card Title</h5>
    <p class="card-text">Some quick example text.</p>
    <a href="#" class="btn btn-primary">Learn More</a>
  </div>
</div>
```

### Card Grid Pattern

Place cards inside grid columns for a responsive card layout:

```html
<div class="row g-4">
  <div class="col-md-6 col-lg-4">
    <div class="card h-100"><!-- card content --></div>
  </div>
  <div class="col-md-6 col-lg-4">
    <div class="card h-100"><!-- card content --></div>
  </div>
  <div class="col-md-6 col-lg-4">
    <div class="card h-100"><!-- card content --></div>
  </div>
</div>
```

- `g-4` adds a gap (gutter) between columns
- `h-100` makes all cards equal height

---

## More Core Components

### Buttons

```html
<button class="btn btn-primary">Primary</button>
<button class="btn btn-outline-success">Outlined</button>
<button class="btn btn-lg btn-danger">Large</button>
<button class="btn btn-sm btn-warning" disabled>Small Disabled</button>
```

**Variants:** `primary`, `secondary`, `success`, `danger`, `warning`, `info`, `light`, `dark`, `link`

### Alerts

```html
<div class="alert alert-warning alert-dismissible fade show" role="alert">
  <strong>Warning!</strong> Please check your input.
  <button class="btn-close" data-bs-dismiss="alert"></button>
</div>
```

### Badges

```html
<span class="badge bg-primary">New</span>
<span class="badge rounded-pill bg-danger">4</span>
```

### Progress Bars

```html
<div class="progress">
  <div class="progress-bar bg-success" style="width: 75%">75%</div>
</div>
```

### Spinners

```html
<div class="spinner-border text-primary"></div>
<div class="spinner-grow text-success"></div>
```

> [!TIP]
> All Bootstrap components follow the same pattern: **base class + modifier classes**. Once you learn this pattern, picking up new components from the docs is fast.

---

## Utility Classes — Spacing

Bootstrap provides comprehensive spacing utilities that eliminate most custom CSS for margins and padding.

### Format: `{property}{sides}-{size}`

| Part | Options |
|------|---------|
| **Property** | `m` (margin), `p` (padding) |
| **Sides** | `t` (top), `b` (bottom), `s` (start/left), `e` (end/right), `x` (left+right), `y` (top+bottom), blank (all) |
| **Size** | `0`, `1` (0.25rem), `2` (0.5rem), `3` (1rem), `4` (1.5rem), `5` (3rem), `auto` |

### Examples

```html
<div class="mt-3 mb-2 px-4">
  <!-- margin-top: 1rem, margin-bottom: 0.5rem, padding-left+right: 1.5rem -->
</div>

<div class="mx-auto" style="width: 200px;">
  <!-- Centred horizontally with auto margins -->
</div>
```

### Responsive Spacing

```html
<div class="p-2 p-md-5">
  <!-- Small padding on mobile, large padding from medium up -->
</div>
```

---

## Utility Classes — Colours, Display & Flex

### Colours

```html
<p class="text-primary">Blue text</p>
<div class="bg-warning text-dark p-3">Yellow background</div>
```

### Display Utilities

```html
<div class="d-none d-md-block">Hidden on mobile, visible from medium up</div>
<div class="d-flex justify-content-between align-items-center">Flex container</div>
```

### Flex Utilities

| Class | What It Does |
|-------|-------------|
| `d-flex` | Enable Flexbox |
| `justify-content-center` | Centre items horizontally |
| `justify-content-between` | Space items evenly |
| `align-items-center` | Centre items vertically |
| `flex-column` | Stack items vertically |
| `flex-md-row` | Switch to horizontal from medium up |

---

## Bootstrap Icons

Over 2,000 free SVG icons designed for Bootstrap:

```html
<!-- Include via CDN -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css">
```

```html
<i class="bi bi-envelope"></i>
<i class="bi bi-check-circle-fill text-success"></i>
<i class="bi bi-trash fs-4"></i>   <!-- fs-* for font size -->
```

> [!TIP]
> Browse all available icons at [icons.getbootstrap.com](https://icons.getbootstrap.com/). Use the `fs-*` utility classes (`fs-1` through `fs-6`) to control icon size.

---

## 🧪 Practice Labs

### Lab 1 — Responsive Dashboard with Bootstrap Grid (45 min)

Build a dashboard layout using **only Bootstrap classes** (no custom CSS):

1. **Top navbar** with brand, navigation links, and a dropdown menu
2. **Sidebar** (hidden on mobile, visible from `md` up) with vertical nav links and Bootstrap Icons
3. **Main content area** with a grid of "stats" cards: `.col-sm-6 .col-lg-3` (4 cards per row on desktop, 2 on tablet, 1 on mobile)
4. **Footer** with copyright text
5. Use `d-none d-md-block` to hide the sidebar on mobile

### Lab 2 — Landing Page Using Only Bootstrap (40 min)

Build a product landing page **entirely with Bootstrap classes** — no custom CSS allowed:

1. **Sticky navbar** with brand and CTA button
2. **Hero section:** `bg-primary text-white`, large heading, lead text, `btn btn-light`
3. **Features section:** Grid of 3 cards (3 per row on large, 1 on mobile)
4. **Pricing section:** 3 pricing cards with different background variants
5. **Footer:** Social media icons (Bootstrap Icons)
6. Use utility classes for all spacing, text alignment, and colours

### Lab 3 — Modal-Based Login/Registration (35 min)

1. Add a "Sign In" button to the navbar that opens a modal
2. Inside the modal, create **Bootstrap tabs** with Login and Register forms
3. Login form: email + password fields with floating labels
4. Registration form: name + email + password + confirm password
5. Centre the modal with `modal-dialog-centered`
6. Add an alert inside the modal for success/error feedback

---

## 📝 Assignment — Company Website

Build a complete **Company Website** using Bootstrap 5:

### Requirements

1. **Responsive navbar** with brand, navigation links, and a "Contact Us" button that opens a modal
2. **Hero carousel** (3 slides) with background images, headlines, and CTA buttons — use the Bootstrap Carousel component
3. **Services section** — Grid of cards (`.col-md-4`) with icons, titles, and descriptions
4. **Team section** — Grid of team member cards with photos, names, roles, and social links
5. **Testimonials carousel** — Client quotes with avatars
6. **Contact modal** — A modal with a form (name, email, message textarea) and validation
7. **Footer** with company info, links, and social icons

### Technical Requirements

- Use Bootstrap only — no custom CSS (small tweaks acceptable)
- Must be fully responsive (mobile, tablet, desktop)
- Use CDN links for Bootstrap CSS and JS
- Include at least **10 different Bootstrap components**
- Use `data-bs-*` attributes for interactive components

**Submission:** Single HTML file.

### Optional Bonus Assignments

1. **Dark Mode Toggle:** Add a button that toggles between Bootstrap's light and dark themes using `data-bs-theme="dark"` on the `<html>` element. Use JavaScript to toggle the attribute.
2. **Offcanvas Sidebar:** Replace the standard navbar collapse with Bootstrap's Offcanvas component for a slide-in mobile menu.
3. **Scroll Spy:** Implement Bootstrap's Scrollspy component so that the navbar highlights the current section as the user scrolls down the page.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Bootstrap 5 Documentation](https://getbootstrap.com/docs/5.3/getting-started/introduction/) | The official docs — comprehensive, with live examples for every component. |
| [Bootstrap Icons](https://icons.getbootstrap.com/) | 2,000+ free SVG icons designed for Bootstrap. |
| [Bootstrap Examples](https://getbootstrap.com/docs/5.3/examples/) | Official free templates and layout examples for inspiration. |
| [Bootstrap Cheat Sheet](https://bootstrap-cheatsheet.themeselection.com/) | Quick visual reference for all Bootstrap classes. |
| [Bootswatch](https://bootswatch.com/) | Free Bootstrap themes — drop-in CSS replacements for a different look. |

---

## 📌 Key Takeaways

- Bootstrap is a **mobile-first** framework with a **12-column grid** system
- The grid uses **containers → rows → columns** — always follow this nesting order
- Column classes are mobile-first: `.col-md-4` means "4 columns from medium screens and up"
- **Components** (navbar, cards, modals, etc.) are ready to use with simple markup + classes
- **Utility classes** for spacing (`m-*`, `p-*`), colours (`bg-*`, `text-*`), and display (`d-flex`, `d-none`) eliminate most custom CSS
- Bootstrap 5 uses `data-bs-*` attributes — not the old `data-*` from Bootstrap 4
- Always include the **JS bundle** for interactive components

---

*Next Lecture: [Lecture 16 — Bootstrap 5: Forms, Tables, Customization & JS Plugins](./16%20-%20Bootstrap%205%20—%20Forms,%20Tables,%20Customization%20%26%20JS%20Plugins.md)*