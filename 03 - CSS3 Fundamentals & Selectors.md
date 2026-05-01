# Lecture 3: CSS3 Fundamentals & Selectors

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Understand CSS syntax and how to apply styles to HTML elements
- Use different selector types to target specific elements
- Calculate specificity and understand the cascade
- Apply the box model to control spacing and sizing
- Define and use CSS custom properties (variables) for consistent theming
- Set up typography using Google Fonts

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- CSS Syntax & Rules
- Selector Types (element, class, ID, attribute, pseudo, etc.)
- Specificity & the Cascade
- The Box Model & `box-sizing`
- Colours & CSS Custom Properties
- Typography & Google Fonts

### Part 2 — Practice / Lab (90–120 min)

- Style your Lecture 1 Profile Page
- Specificity Wars — override styles intentionally
- Build a Colour Palette Card Component with CSS Variables

---

## What is CSS?

**CSS** stands for **Cascading Style Sheets**. If HTML defines the *structure* of a web page (what things are), CSS defines the *presentation* (how things look) — colours, fonts, spacing, layout, and animations.

**In plain English:** HTML is the blueprint of a house (walls, doors, rooms). CSS is the interior design (paint colours, furniture style, lighting).

---

## CSS Syntax — Rules and Structure

A CSS **rule** consists of two parts: a **selector** (what to style) and a **declaration block** (how to style it):

```css
selector {
  property: value;
  property: value;
}
```

**Example:**

```css
p {
  color: blue;        /* Change text colour to blue */
  font-size: 16px;    /* Set text size to 16 pixels */
}
```

- **Selector** — Targets which HTML element(s) to style (in this case, all `<p>` elements)
- **Property** — The aspect you want to change (e.g., `color`, `margin`, `font-size`)
- **Value** — How you want to change it (e.g., `blue`, `16px`, `center`)
- Each declaration ends with a **semicolon** (`;`)

### Three Ways to Include CSS

| Method | How | When to Use |
|--------|-----|-------------|
| **Inline** | `<p style="color: red;">` | Quick testing only — avoid in production |
| **Internal** | `<style>` block inside `<head>` | Small, single-page projects |
| **External** (recommended) | `<link rel="stylesheet" href="styles.css">` | All real projects — separates content from presentation |

> [!TIP]
> Always use **external stylesheets** in your projects. This keeps your HTML clean and your styles reusable. You can link the same CSS file to multiple HTML pages.

---

## Selector Types — The Basics

Selectors determine *which* HTML elements your CSS rules apply to. Here are the most common types:

| Selector Type | Syntax | Example | What It Matches |
|--------------|--------|---------|-----------------|
| **Element** (type) | `element` | `p` | All `<p>` elements |
| **Class** | `.classname` | `.highlight` | All elements with `class="highlight"` |
| **ID** | `#idname` | `#nav` | The single element with `id="nav"` (unique) |
| **Universal** | `*` | `*` | Every element on the page |
| **Grouping** | `sel1, sel2` | `h1, h2, h3` | Multiple selectors at once |
| **Descendant** | `parent child` | `article p` | All `<p>` inside `<article>` (any depth) |
| **Child** | `parent > child` | `ul > li` | Only **direct** children (not nested deeper) |

### When to Use What

- **Classes** are the workhorse — reusable, can apply to multiple elements
- **IDs** are unique — only one element per page should have a given ID
- **Element selectors** set base styles (e.g., all paragraphs)
- Keep selectors **simple** — avoid overly complex chains

---

## Advanced Selectors

### Attribute Selectors

Target elements based on their attributes:

```css
/* All elements with a 'title' attribute */
[title] { }

/* Input fields of type "text" */
input[type="text"] { }

/* Links that start with "https" */
a[href^="https"] { }

/* Links that end with ".pdf" */
a[href$=".pdf"] { }

/* Links containing "example" in the URL */
a[href*="example"] { }
```

### Pseudo-Classes — Select by State

Pseudo-classes style elements based on their **state** or **position** — no JavaScript needed:

| Pseudo-Class | What It Matches |
|-------------|----------------|
| `:hover` | When the mouse is over the element |
| `:focus` | When the element is selected (e.g., clicked into an input) |
| `:active` | When the element is being clicked |
| `:visited` | Links that have been visited |
| `:first-child` | The first child element of its parent |
| `:last-child` | The last child element |
| `:nth-child(odd)` | Every odd-numbered child (1st, 3rd, 5th...) |
| `:not(selector)` | Everything that does NOT match the selector |

### Pseudo-Elements — Style Parts of Elements

| Pseudo-Element | What It Does |
|---------------|-------------|
| `::before` | Inserts generated content before the element's content |
| `::after` | Inserts generated content after the element's content |
| `::first-line` | Styles only the first line of text |
| `::first-letter` | Styles only the first letter (think newspaper drop caps) |

> [!TIP]
> Pseudo-classes like `:hover` add interactivity without JavaScript. `::before` and `::after` are incredibly useful for decorative elements and icons — we'll use them extensively in later lectures.

---

## Specificity & the Cascade

**What does "cascading" mean?** Multiple CSS rules can apply to the same element. The "cascade" is the set of rules that determines which style wins.

### Priority Order (lowest to highest)

1. **Source order** — If two rules have the same specificity, the one that appears later in the CSS file wins
2. **Specificity** — A more specific selector beats a less specific one
3. **!important** — Overrides everything else (use sparingly!)

### Specificity Calculation

Think of specificity as a scoring system with four digits: `(inline, IDs, classes, elements)`

| Component | Points | Example |
|-----------|--------|---------|
| Inline styles (`style="..."`) | 1,0,0,0 | Highest specificity |
| ID selectors (`#name`) | 0,1,0,0 | Very high |
| Class/attribute/pseudo-class (`.name`, `[type]`, `:hover`) | 0,0,1,0 | Medium |
| Element/pseudo-element (`p`, `::before`) | 0,0,0,1 | Low |

**Examples:**

| Selector | Specificity | Score |
|----------|------------|-------|
| `p` | (0,0,0,1) | 1 |
| `.box p` | (0,0,1,1) | 11 |
| `#main .box p` | (0,1,1,1) | 111 |

### The `!important` Rule

```css
p {
  color: red !important;  /* This will override almost everything */
}
```

> [!WARNING]
> Avoid `!important` whenever possible. It breaks the natural cascade and makes your CSS much harder to maintain and debug. If your styles aren't applying, the fix is usually a more specific selector — not `!important`.

---

## The Box Model

**Every HTML element is a rectangular box**, even if it doesn't look like one. Understanding the box model is essential for controlling spacing and layout.

Each box has four layers (from inside to outside):

1. **Content** — The actual text, image, or other content
2. **Padding** — Space between the content and the border (transparent)
3. **Border** — A visible line around the padding
4. **Margin** — Space outside the border, separating this element from others (transparent)

```css
div {
  width: 300px;
  padding: 20px;
  border: 5px solid black;
  margin: 10px;
}
```

### The `box-sizing` Property

By default, `width` only applies to the **content area**. Padding and border are added on top, making the total width larger than you specified. This is confusing!

| Value | How Width is Calculated |
|-------|------------------------|
| `content-box` (default) | Total width = content + padding + border (surprising!) |
| `border-box` | Total width = width you set (includes padding + border) |

**Always set this globally:**

```css
* {
  box-sizing: border-box;
}
```

> [!TIP]
> Setting `box-sizing: border-box` globally is a best practice used by virtually all modern websites. It makes responsive layouts much easier because the width you set is the actual width you get.

---

## Colours in CSS

CSS supports several colour formats:

| Format | Example | Notes |
|--------|---------|-------|
| Named colours | `red`, `blue`, `transparent` | Only ~140 named colours exist |
| Hexadecimal | `#ff0000` (red), shorthand `#f00` | Most common format |
| RGB / RGBA | `rgb(255, 0, 0)`, `rgba(0, 0, 255, 0.5)` | A = alpha (transparency, 0-1) |
| HSL / HSLA | `hsl(0, 100%, 50%)` | H = hue (0-360°), S = saturation, L = lightness |

### CSS Variables (Custom Properties)

CSS Variables let you define a value once and reuse it everywhere. Change the variable, and every element using it updates automatically.

```css
:root {
  --primary: #3498db;     /* Blue */
  --secondary: #2ecc71;   /* Green */
  --text: #333;           /* Dark grey */
}

.button {
  background-color: var(--primary);
  color: white;
}

.heading {
  color: var(--primary);
}
```

- `:root` refers to the `<html>` element — variables defined here are available everywhere
- `var(--primary, blue)` — the second argument is a **fallback** value, used if the variable isn't defined
- Use **meaningful names** like `--primary` and `--text`, not `--color1` and `--color2`

> [!TIP]
> CSS variables make theming easy. Want to switch your entire site from blue to purple? Change one variable in `:root` and everything updates. We'll build a colour palette component in today's lab to practice this.

---

## Typography

Good typography is the foundation of good web design. It affects readability, mood, and professionalism.

### Key Typography Properties

| Property | What It Does | Example |
|----------|-------------|---------|
| `font-family` | Sets the typeface (always include a generic fallback) | `font-family: Arial, sans-serif;` |
| `font-size` | Size of the text | `font-size: 16px;` or `1rem` |
| `font-weight` | Thickness of the text | `normal`, `bold`, or `100`-`900` |
| `font-style` | Italic or normal | `italic`, `oblique` |
| `line-height` | Space between lines | `line-height: 1.5;` (unitless recommended) |
| `text-align` | Horizontal alignment | `left`, `center`, `right`, `justify` |
| `text-decoration` | Underline, strikethrough, etc. | `underline`, `none` |
| `letter-spacing` | Space between characters | `letter-spacing: 1px;` |

### Using Google Fonts

[Google Fonts](https://fonts.google.com/) offers hundreds of free, professionally designed fonts:

1. Visit [fonts.google.com](https://fonts.google.com/)
2. Select a font and choose your weights (e.g., Regular 400, Bold 700)
3. Copy the `<link>` tag into your HTML `<head>`:

```html
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap" rel="stylesheet">
```

4. Use it in your CSS:

```css
body {
  font-family: 'Roboto', sans-serif;
}
```

### Font Size Units

| Unit | What It Means | When to Use |
|------|--------------|-------------|
| `px` | Pixels — fixed size | When you need an exact size |
| `rem` | Relative to the root element (usually 16px) | **Recommended** for most text — scales consistently |
| `em` | Relative to the parent element's font size | Useful inside components that need to scale with their context |

> [!TIP]
> Use `rem` for font sizes in most cases. It's relative to the root element (usually 16px), so `1rem` = 16px, `1.5rem` = 24px. This makes your text scale consistently and is better for accessibility.

---

## 🧪 Practice Labs

### Lab 1 — Style Your Profile Page (45 min)

Take the semantic HTML profile page you built in Lecture 1 and make it look good:

1. Create an external stylesheet (`styles.css`) and link it to your `profile.html`
2. Define a colour palette using CSS variables in `:root` (pick 3-5 colours)
3. Add **one or two Google Fonts** — use one for headings and one for body text
4. Set a typographic scale: headings should be progressively larger, body text at `1rem`, line-height at `1.5` or higher
5. Apply consistent padding and margins throughout
6. Set `box-sizing: border-box` globally with `* { box-sizing: border-box; }`
7. Add hover effects on links (`:hover` pseudo-class)
8. Use class selectors for sections and element selectors for base styles

### Lab 2 — Specificity Wars (25 min)

Using your styled profile page, deliberately create **conflicting CSS rules**:

1. Write a rule targeting an element by class: `.bio { color: blue; }`
2. Write another targeting it by ID: `#bio { color: red; }`
3. Which colour wins? Why?
4. Add `!important` to the class rule and observe the result
5. Now **refactor**: Remove the ID selector and `!important`. Structure your CSS using only classes with low, consistent specificity

### Lab 3 — Colour Palette Card Component (30 min)

1. Create a new HTML page with a set of "colour cards"
2. Each card should display:
   - The background colour
   - The colour's name
   - The CSS variable used (e.g., `--primary`)
3. Use CSS variables for all colours — changing the variable should change the card
4. Add a `:hover` effect (e.g., scale up, add shadow)
5. **Stretch:** Make the cards responsive using flexbox (preview of Lecture 5)

---

## 📝 Assignment — Restaurant Menu Website

Build a 5-page "Restaurant Menu" website:

### Requirements

- **Pages:** Home, About, Menu, Reservation, Contact
- **Shared stylesheet:** All 5 pages link to the same external `styles.css`
- **Colour palette:** Define at least 5 CSS variables in `:root` (primary, secondary, accent, background, text)
- **Typography:** Use at least one Google Font with a consistent heading hierarchy and proper `line-height`
- **Spacing:** Use consistent padding and margin values (consider defining spacing variables like `--space-sm`, `--space-md`, `--space-lg`)
- **Selectors:** No unnecessary IDs, minimal specificity, zero `!important` usage
- **Hover effects:** On navigation links and menu item cards
- **Box model:** `box-sizing: border-box` set globally
- **Validation:** Both HTML and CSS must pass the W3C validators

**Submission:** A folder with all 5 HTML files, one CSS file, and any assets (images, fonts).

### Optional Bonus Assignments

1. **Dark Mode Toggle:** Create two sets of CSS variables — one for light mode and one for dark mode. Add a class `.dark-mode` to `<body>` that switches the palette. (You'll need a tiny bit of JavaScript to toggle the class: `document.body.classList.toggle('dark-mode')`)
2. **CSS Art Challenge:** Using only HTML and CSS (no images), create a simple illustration — a house, a tree, a coffee cup, or a simple face. Use `div` elements, borders, `border-radius`, and `::before`/`::after` pseudo-elements.
3. **Typography Comparison:** Create a single page that displays the same paragraph of text in 5 different Google Fonts side by side. Add labels showing font name, weight, and `line-height`. Discuss which is most readable.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [MDN CSS Reference](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference) | Complete CSS property reference — look up any property here. |
| [CSS-Tricks Almanac](https://css-tricks.com/almanac/) | Beginner-friendly explanations with visual examples for every CSS property and selector. |
| [Specificity Calculator](https://specificity.keegan.st/) | Paste in any CSS selector to see its specificity score — very helpful while learning. |
| [Google Fonts](https://fonts.google.com/) | Browse and select free web fonts for your projects. |
| [Coolors.co](https://coolors.co/) | Generate harmonious colour palettes — great for picking your CSS variable values. |

---

## 📌 Key Takeaways

- CSS is about **selectors**, **properties**, and **values** — selectors target elements, properties define what to change, values define how
- The **cascade** decides which rule wins: source order → specificity → `!important`
- `box-sizing: border-box` is a best practice — set it globally on every project
- **CSS variables** (custom properties) enable consistent, maintainable theming
- Good **typography** (font choice, size, line-height) is the foundation of good design
- Always use **external stylesheets** and **class selectors** for clean, maintainable code

---

*Next Lecture: [Lecture 4 — CSS Layout: Positioning, Floats & Display](./04%20-%20CSS%20Layout%20—%20Positioning,%20Floats%20%26%20Display.md)*