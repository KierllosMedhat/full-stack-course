# Lecture 4: CSS Layout — Positioning, Floats & Display

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Understand how the `display` property changes an element's layout behaviour
- Use the five CSS positioning schemes (`static`, `relative`, `absolute`, `fixed`, `sticky`)
- Control element stacking with `z-index` and understand stacking contexts
- Use floats for wrapping text around images and fix container collapse
- Handle content overflow with the `overflow` property
- Apply a CSS reset for cross-browser consistency
- Start using BEM naming conventions for scalable CSS

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- The `display` property: `block`, `inline`, `inline-block`, `none`
- Positioning: `static`, `relative`, `absolute`, `fixed`, `sticky`
- `z-index` & stacking contexts
- Floats — usage & clearing
- Overflow management
- CSS resets & normalisation
- BEM naming convention introduction

### Part 2 — Practice / Lab (90–120 min)

- Sticky navigation bar with dropdown menu
- Photo gallery using floats & clearfix
- Modal overlay with absolute/fixed positioning

---

## The `display` Property

Every HTML element has a default `display` value that determines how it behaves in the layout. Understanding this is the foundation of all CSS layout.

**In plain English:** `display` controls whether an element takes up a full row (like a paragraph) or sits next to other elements (like a word in a sentence).

| Value | Behaviour | Default Examples |
|-------|-----------|-----------------|
| `block` | Takes up the **full width** available, starts on a new line | `<div>`, `<p>`, `<h1>`-`<h6>`, `<section>` |
| `inline` | Only takes up as much width as its content needs, flows within text. **Cannot** set width/height | `<span>`, `<a>`, `<strong>`, `<em>` |
| `inline-block` | Like `inline` (flows in text), but **can** set width, height, and vertical margins | Useful for buttons in a row, navigation items |
| `none` | Element is completely removed from the page — no space reserved | Used with JavaScript to show/hide elements |

### `display: none` vs `visibility: hidden`

These are often confused:

| Property | What Happens |
|----------|-------------|
| `display: none` | Element disappears completely — no space reserved, as if it doesn't exist |
| `visibility: hidden` | Element is invisible but **still takes up space** — like an invisible person standing in a crowd |

> [!TIP]
> A common use case: making a horizontal navigation from a list. By default, `<li>` elements are `block` (stacked vertically). Set `li { display: inline-block; }` to make them sit side by side.

---

## CSS Positioning

The `position` property controls **where** an element is placed on the page. It works together with the offset properties: `top`, `right`, `bottom`, `left`.

### The Five Positioning Schemes

| Value | How It Works | Stays in Normal Flow? |
|-------|-------------|----------------------|
| `static` | **Default.** Element follows the normal document flow. `top`/`left`/etc. have no effect | ✅ Yes |
| `relative` | Element stays in its normal position but can be **nudged** with `top`/`left`/etc. Its original space is preserved | ✅ Yes (offset visually) |
| `absolute` | Element is **removed** from normal flow and positioned relative to its **nearest positioned ancestor** | ❌ No |
| `fixed` | Element is **removed** from normal flow and positioned relative to the **browser window**. Stays in place when scrolling | ❌ No |
| `sticky` | Acts like `relative` until it reaches a scroll threshold, then **sticks** in place like `fixed` | ✅ Until stuck |

### Key Concepts

**What is a "positioned ancestor"?** Any parent element with a `position` value other than `static`. If no positioned ancestor exists, `absolute` positions relative to the entire page (`<html>`).

**Common pattern:** Set a parent to `position: relative` (without any offsets) just to serve as the anchor for an `absolute` child:

```css
.parent {
  position: relative;    /* Establishes the reference point */
}

.child {
  position: absolute;    /* Positioned relative to .parent */
  top: 10px;
  right: 10px;
}
```

> [!NOTE]
> `top`, `right`, `bottom`, and `left` only work on elements that are **not** `static`. If you're setting these values and nothing happens, check the element's `position`.

---

## Z-Index & Stacking Contexts

When elements overlap (which happens with positioning), `z-index` determines which one appears on top.

**In plain English:** Think of `z-index` as the stacking order of papers on a desk. A higher number means the paper is on top.

### Rules

- `z-index` only works on **positioned elements** (`relative`, `absolute`, `fixed`, `sticky`) and flex/grid children
- Higher `z-index` = in front of lower `z-index`
- `z-index` values are **scoped within their stacking context**

### What Creates a Stacking Context?

A new stacking context is created by:
- A positioned element with a `z-index` other than `auto`
- Elements with `opacity` less than 1
- Elements with `transform`, `filter`, or `perspective` properties

```css
.overlay {
  position: fixed;
  z-index: 99;        /* Behind the modal */
  background: rgba(0, 0, 0, 0.5);
}

.modal {
  position: fixed;
  z-index: 100;       /* In front of the overlay */
}
```

> [!WARNING]
> Stacking contexts trip up many developers. A child inside a stacking context **cannot** appear above a sibling of its parent that has a higher `z-index`. If your `z-index` isn't working, check if a parent element is creating an unexpected stacking context (common culprits: `transform`, `opacity`, `filter`).

---

## Floats

The `float` property was originally designed for wrapping text around images (like in a magazine or newspaper). It was later used for entire page layouts, but **modern tools like Flexbox and Grid have replaced floats for layout**.

```css
img {
  float: left;           /* Image floats to the left */
  margin-right: 15px;    /* Space between image and text */
}
```

### How Floats Work

- `float: left` — Element shifts to the left edge of its container
- `float: right` — Element shifts to the right edge
- `float: none` — Default, no floating
- Other content flows **around** the floated element
- **Problem:** A container with only floated children **collapses to zero height**

### Fixing Container Collapse

**Method 1 — Clearfix hack** (classic approach):

```css
.clearfix::after {
  content: "";
  display: block;
  clear: both;
}
```

Apply the `.clearfix` class to the parent element containing floats.

**Method 2 — `display: flow-root`** (modern, simpler):

```css
.container {
  display: flow-root;  /* Contains floats automatically */
}
```

> [!TIP]
> We no longer build entire layouts with floats — that's what Flexbox (Lecture 5) and Grid (Lecture 6) are for. However, you'll encounter floats in legacy code, and they're still useful for wrapping text around images. Understanding them helps you debug older websites.

---

## Overflow Handling

The `overflow` property controls what happens when content is larger than its container.

| Value | Behaviour |
|-------|-----------|
| `visible` (default) | Content spills outside the container — can overlap other elements |
| `hidden` | Content is clipped at the container's edge — no scrollbars |
| `scroll` | Always shows scrollbars (even if content fits) |
| `auto` | Shows scrollbars **only when needed** — the most common choice |

```css
.sidebar {
  height: 400px;
  overflow: auto;    /* Scrollbar appears if content exceeds 400px */
}
```

You can also control each axis separately with `overflow-x` and `overflow-y`:

```css
.table-container {
  overflow-x: auto;    /* Horizontal scroll if needed */
  overflow-y: hidden;  /* No vertical scroll */
}
```

---

## CSS Resets & Normalisation

Different browsers have different default styles (margins on `<body>`, padding on `<ul>`, font sizes on headings). To build consistently across browsers, we need to establish a baseline.

| Approach | What It Does |
|----------|-------------|
| **CSS Reset** | Strips all default styles to a blank slate — you define everything from scratch |
| **Normalize.css** | Preserves useful defaults but fixes inconsistencies between browsers |

### Recommended Modern Minimal Reset

```css
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

img, picture, video, canvas, svg {
  display: block;
  max-width: 100%;
}

input, button, textarea, select {
  font: inherit;     /* Prevents ugly default fonts on form elements */
}
```

> [!TIP]
> Include this reset at the top of every project's CSS file. The `font: inherit` rule on form elements is especially important — without it, buttons and inputs use the browser's default font, which looks inconsistent with the rest of your page.

---

## BEM Naming Convention

**BEM** stands for **Block, Element, Modifier**. It's a naming convention for CSS classes that keeps your code scalable and easy to understand.

| Part | What It Represents | Naming Pattern | Example |
|------|-------------------|----------------|---------|
| **Block** | A standalone, reusable component | `.block` | `.card`, `.header`, `.nav` |
| **Element** | A part of a block | `.block__element` | `.card__title`, `.card__image` |
| **Modifier** | A variation or state of a block/element | `.block--modifier` | `.card--featured`, `.card__title--large` |

```html
<div class="card card--featured">
  <h2 class="card__title card__title--large">Featured Product</h2>
  <img class="card__image" src="product.jpg" alt="Product photo">
  <p class="card__description">A great product.</p>
</div>
```

### Why Use BEM?

- **No IDs in CSS** — keeps specificity low and predictable
- **Self-documenting** — class names tell you what the element is and where it belongs
- **No deep nesting** — avoids `.sidebar .nav .list .item a` chains that are fragile and hard to override

> [!NOTE]
> You don't have to follow BEM perfectly right away, but start adopting it in your assignments. As your projects grow larger, consistent naming saves hours of debugging.

---

## Common Positioning Patterns

Here are three real-world patterns you'll build in today's labs:

### Pattern 1: Sticky Header

```css
header {
  position: sticky;
  top: 0;              /* Sticks to the top when scrolling */
  z-index: 10;         /* Stays above other content */
  background: white;   /* Prevents content from showing through */
}
```

### Pattern 2: Dropdown Menu

```css
.dropdown {
  position: relative;    /* Anchor for the dropdown content */
}

.dropdown__content {
  display: none;
  position: absolute;    /* Positioned relative to .dropdown */
  top: 100%;             /* Directly below the trigger */
  left: 0;
}

.dropdown:hover .dropdown__content {
  display: block;        /* Show on hover */
}
```

### Pattern 3: Centered Modal with Overlay

```css
.overlay {
  position: fixed;
  inset: 0;              /* Shorthand for top:0; right:0; bottom:0; left:0 */
  background: rgba(0, 0, 0, 0.5);
  z-index: 50;
}

.modal {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);  /* Perfect centering */
  z-index: 100;
  background: white;
  padding: 2rem;
  border-radius: 8px;
}
```

> [!TIP]
> The `transform: translate(-50%, -50%)` trick is a reliable way to centre any element both horizontally and vertically, regardless of its size.

---

## 🧪 Practice Labs

### Lab 1 — Sticky Nav with Dropdown (40 min)

1. Build a navigation bar that sticks to the top of the page when scrolling (`position: sticky`)
2. Include at least 5 navigation links
3. Make one link a dropdown — hovering over it reveals a sub-menu using `relative`/`absolute` positioning
4. Style with your colour variables from Lecture 3
5. Set an appropriate `z-index` so the nav stays above page content
6. Use BEM naming for your classes (e.g., `.nav`, `.nav__item`, `.nav__dropdown`)

### Lab 2 — Photo Gallery with Floats & Clearfix (35 min)

1. Display **9-12 image thumbnails** using `float: left`
2. Wrap each image in a `<figure>` with a `<figcaption>` below
3. Notice the container collapses — fix it with the clearfix hack or `display: flow-root`
4. Add a hover effect: slight scale-up using `transform: scale(1.05)` and `transition: transform 0.3s` (preview of Lecture 8)
5. Ensure consistent spacing using margins

### Lab 3 — Modal Contact Form (35 min)

1. Create a page with a "Contact Us" button
2. Build a full-screen overlay (dark semi-transparent background) using `position: fixed` and `inset: 0`
3. Centre a modal form on top of the overlay using `position: fixed` + `transform: translate(-50%, -50%)`
4. Layer them correctly with `z-index`
5. For now, just build the static layout — we'll add the open/close interactivity with JavaScript in later lectures
6. **Challenge:** Try a CSS-only modal using the `:target` pseudo-class:
   ```html
   <a href="#modal">Open Modal</a>
   <div id="modal" class="modal">
     <!-- modal content -->
     <a href="#">Close</a>
   </div>
   ```
   ```css
   .modal { display: none; }
   .modal:target { display: block; }
   ```

---

## 📝 Assignment — Product Landing Page

Build a **Product Landing Page** with the following sections:

### Requirements

1. **Sticky Header** — Logo on the left, navigation links on the right. Sticks to the top when scrolling.
2. **Hero Section** — Full-width background image or gradient, a headline, a subtitle, and a call-to-action button.
3. **Feature Grid** — At least 3 feature cards laid out using **floats** (e.g., three columns in a row). Clear the floats properly with clearfix or `flow-root`.
4. **Modal Contact Form** — A "Contact Us" button in the header opens a modal with a form overlay using `position: fixed` and `z-index`.
5. **Footer** — Company info, links, copyright.

### Technical Requirements

- Use a CSS reset or normalize at the top of your stylesheet
- Use **BEM naming** for at least the header and feature card classes
- **No Flexbox or Grid** — this constraint ensures you deeply understand positioning and floats
- Add smooth hover transitions on buttons and cards (`transition: all 0.3s ease`)
- Validate your HTML and CSS

**Submission:** Single HTML page with linked CSS file.

### Optional Bonus Assignments

1. **Parallax Hero Section:** Make the hero section background image scroll at a different speed than the page content using `background-attachment: fixed`. Research the property on MDN and experiment with the effect.
2. **"Back to Top" Button:** Add a button that is always visible in the bottom-right corner of the screen using `position: fixed`. Style it with a smooth hover effect.
3. **Multi-Level Dropdown:** Extend your navigation dropdown to have a second level — hovering over a dropdown item reveals a sub-dropdown to its right. This requires nesting `absolute` positioning inside another `relative` parent.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [MDN — CSS Position](https://developer.mozilla.org/en-US/docs/Web/CSS/position) | Complete reference for all positioning values with interactive examples. |
| [CSS-Tricks — All About Floats](https://css-tricks.com/all-about-floats/) | Clear, visual explanation of floats, clearing, and when to use them. |
| [MDN — Understanding Z-Index and Stacking Contexts](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_positioned_layout/Understanding_z-index) | Essential reading if your `z-index` isn't working as expected. |
| [Get BEM](https://getbem.com/) | Official BEM methodology site with naming examples and best practices. |
| [Normalize.css](https://necolas.github.io/normalize.css/) | Download the most popular CSS normalisation library. |

---

## 📌 Key Takeaways

- The `display` property controls whether elements are `block`, `inline`, or `inline-block` — this determines their layout behaviour
- **Positioning** (`relative`, `absolute`, `fixed`, `sticky`) removes elements from normal flow and enables precise placement
- `absolute` positioning needs a **positioned ancestor** — set the parent to `position: relative`
- **`z-index`** controls stacking order but is scoped to stacking contexts — check parent elements if it's not working
- **Floats** are for wrapping content; use clearfix or `display: flow-root` to fix container collapse
- Always start with a **CSS reset** for cross-browser consistency
- **BEM naming** keeps your CSS organised and prevents specificity issues

---

*Next Lecture: [Lecture 5 — Modern Layout: Flexbox](./05%20-%20Modern%20Layout%20—%20Flexbox.md)*