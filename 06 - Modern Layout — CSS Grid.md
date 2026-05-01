# Lecture 6: Modern Layout — CSS Grid

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Create a CSS Grid container and define rows and columns
- Use flexible track sizing with `fr`, `minmax()`, and `repeat()`
- Place items into specific grid cells using line numbers and the `span` keyword
- Design readable layouts with named template areas (`grid-template-areas`)
- Align items within grid cells and the grid within its container
- Build responsive grids without media queries using `auto-fill` and `auto-fit`

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Creating a Grid Container
- Defining columns and rows
- Flexible track sizing (`fr`, `minmax()`, `repeat()`)
- Gap properties
- Placing items with `grid-column`, `grid-row`, `grid-area`, `span`
- Named template areas (`grid-template-areas`)
- Alignment: `justify-items`, `align-items`, `justify-content`, `align-content`
- `auto-fill`, `auto-fit` & dense packing

### Part 2 — Practice / Lab (90–120 min)

- Holy Grail layout with CSS Grid
- Magazine-style editorial layout using `grid-template-areas`
- Image gallery with `auto-fit` and `minmax()`

---

## What is CSS Grid?

**CSS Grid** is a two-dimensional layout system — it lets you control **both rows and columns** at the same time. This is the key difference from Flexbox, which is one-dimensional (either a row OR a column).

**In plain English:** If Flexbox is like arranging books on a single shelf, CSS Grid is like designing an entire bookshelf — you decide how many shelves (rows) and compartments (columns) there are, and then place items into specific positions.

---

## Creating a Grid Container

Like Flexbox, Grid works on a parent-child relationship:

```css
.container {
  display: grid;
}
```

- The parent becomes a **grid container**
- Its direct children become **grid items**
- Unlike Flexbox, items can span across both rows and columns

> [!NOTE]
> Just setting `display: grid` doesn't visually change anything yet. You need to define the column and row structure — think of it as drawing the grid lines first, then placing items into the cells.

---

## Defining Columns and Rows

Use `grid-template-columns` and `grid-template-rows` to define the grid structure:

```css
.container {
  display: grid;
  grid-template-columns: 200px 1fr 200px;   /* 3 columns */
  grid-template-rows: auto 1fr auto;         /* 3 rows */
}
```

This creates a 3-column, 3-row grid. Items automatically fill in left-to-right, top-to-bottom (like reading a book).

### Implicit vs Explicit Grid

- **Explicit grid** — Rows and columns you define with `grid-template-*`
- **Implicit grid** — Extra rows/columns created automatically when you have more items than cells

Control implicit row sizing with:

```css
.container {
  grid-template-columns: repeat(3, 1fr);  /* 3 equal columns */
  grid-auto-rows: 100px;                  /* Any extra rows are 100px tall */
}
```

---

## Track Sizing — `fr`, `minmax()`, `repeat()`

CSS Grid introduces powerful sizing functions that make layouts flexible and responsive.

### The `fr` Unit (Fractional Unit)

The `fr` unit distributes **remaining free space** proportionally:

```css
grid-template-columns: 1fr 2fr 1fr;
/* Column 1: 25%, Column 2: 50%, Column 3: 25% of available space */
```

**In plain English:** Think of `fr` like slicing a pie. `1fr 2fr 1fr` divides the space into 4 equal slices — the first and third columns get 1 slice each, the middle gets 2.

### `minmax(min, max)`

Sets a minimum and maximum size for a track:

```css
grid-template-columns: minmax(200px, 1fr) 1fr 1fr;
/* Left column is at least 200px wide, but can grow */
```

### `repeat(count, pattern)`

Shorthand for repeating track definitions:

```css
grid-template-columns: repeat(4, 1fr);
/* Same as: 1fr 1fr 1fr 1fr */

grid-template-columns: repeat(3, 200px 1fr);
/* Same as: 200px 1fr 200px 1fr 200px 1fr */
```

> [!TIP]
> The `fr` unit is the secret sauce of CSS Grid. It distributes space **after** fixed sizes and gaps are subtracted. Combined with `minmax()`, you can create layouts that are responsive without a single media query.

---

## Gap Properties

`gap` adds space between grid tracks (rows and columns):

```css
.container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;          /* 20px between all rows and columns */
}
```

You can also set them separately:

```css
row-gap: 20px;        /* Vertical space between rows */
column-gap: 10px;     /* Horizontal space between columns */
```

> [!TIP]
> `gap` only adds space **between** items, not at the outer edges. No more margin hacks or `:last-child` overrides. This works the same as in Flexbox.

---

## Placing Items — `grid-column`, `grid-row`, `span`

By default, items fill the grid in source order. To place an item in a specific position, use **grid line numbers**.

**Important:** Grid lines are numbered starting at **1** (not 0), from the left/top edge.

A 3-column grid has 4 vertical lines: `1 | 2 | 3 | 4`

```css
.featured-item {
  grid-column: 1 / 3;   /* Starts at line 1, ends at line 3 (spans 2 columns) */
  grid-row: 1 / 2;      /* Occupies first row */
}
```

### The `span` Keyword

Instead of specifying exact line numbers, use `span` to define how many tracks to span:

```css
.wide-item {
  grid-column: span 2;  /* Spans 2 columns from wherever it's placed */
}

.tall-item {
  grid-row: span 2;     /* Spans 2 rows */
}
```

### `grid-area` Shorthand

Combines row and column placement in one line:

```css
.item {
  grid-area: 1 / 2 / 3 / 4;
  /* row-start / col-start / row-end / col-end */
}
```

> [!TIP]
> Use your browser's DevTools to visualise grid lines. In Chrome and Firefox, grid containers show a badge — click it to overlay the grid line numbers on the page. This makes placement much easier to understand.

---

## Named Template Areas

The most **readable** way to design grid layouts — you literally draw an ASCII map of your layout:

### Step 1: Define the areas on the container

```css
.layout {
  display: grid;
  grid-template-columns: 200px 1fr;
  grid-template-rows: auto 1fr auto;
  grid-template-areas:
    "header  header"
    "sidebar main"
    "footer  footer";
  gap: 10px;
}
```

### Step 2: Assign each child to an area

```css
.header  { grid-area: header; }
.sidebar { grid-area: sidebar; }
.main    { grid-area: main; }
.footer  { grid-area: footer; }
```

### Rules for Template Areas

- Every row must have the same number of cells (columns)
- Use a **dot** (`.`) for empty cells: `"header ."` leaves the second cell empty
- Each named area must form a **rectangle** — no L-shapes or irregular shapes

> [!TIP]
> `grid-template-areas` is a game-changer for maintainability. Want to swap the sidebar from left to right? Just change `"sidebar main"` to `"main sidebar"` — one line of CSS!

---

## Alignment in Grid

CSS Grid provides six alignment properties:

### Aligning Items Within Their Cells

| Property | Axis | What It Does |
|----------|------|-------------|
| `justify-items` | Horizontal | Aligns all items horizontally within their cells |
| `align-items` | Vertical | Aligns all items vertically within their cells |
| `place-items` | Both | Shorthand: `place-items: <align> <justify>;` |

### Aligning the Grid Within Its Container

| Property | Axis | What It Does |
|----------|------|-------------|
| `justify-content` | Horizontal | Distributes the grid tracks within the container |
| `align-content` | Vertical | Distributes grid rows within the container |
| `place-content` | Both | Shorthand for both |

### Overriding for Individual Items

| Property | What It Does |
|----------|-------------|
| `justify-self` | Overrides `justify-items` for one item |
| `align-self` | Overrides `align-items` for one item |

**Quick centering trick:**

```css
.container {
  display: grid;
  place-items: center;   /* Centres all items in their cells */
  height: 100vh;
}
```

---

## `auto-fill` vs `auto-fit` — Responsive Grids Without Media Queries

These are the most powerful responsive tools in CSS Grid:

### `auto-fill`

Creates as many columns as can fit, **even if some are empty**:

```css
grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
```

If you have 3 items but the container can fit 4 columns → an empty fourth column appears.

### `auto-fit`

Same as `auto-fill`, but **collapses empty columns to zero width**, so existing items stretch to fill the space:

```css
grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
```

If you have 3 items but the container can fit 4 columns → the 3 items stretch to fill the whole row.

**When to use which:**
- **`auto-fill`** — When you want to maintain a consistent grid structure regardless of item count
- **`auto-fit`** — When you want items to fill all available space (most common)

### Dense Packing (`grid-auto-flow: dense`)

By default, Grid places items in strict order, which can leave gaps. `dense` fills those gaps by reordering items visually:

```css
.container {
  grid-auto-flow: dense;
}
```

> [!WARNING]
> `dense` packing changes the **visual order** but not the DOM order. Screen readers and keyboard navigation still follow the HTML order. Use it carefully and ensure the HTML order still makes logical sense.

---

## Grid vs Flexbox — When to Use Which

| Use Case | Best Tool |
|----------|-----------|
| Row of buttons or navigation links | Flexbox |
| Full page layout (header, sidebar, main, footer) | Grid |
| Centring a single element | Either |
| Responsive card grid | Grid (`auto-fit`) or Flexbox (`flex-wrap`) |
| Vertical centering in a hero | Either |
| Form with aligned labels and inputs | Grid |
| Component with items flowing in one direction | Flexbox |

> [!TIP]
> **Golden rule:** If you need control in **both rows and columns simultaneously**, use Grid. For **one-directional flow**, Flexbox is simpler. In practice, most pages use Grid for the overall layout and Flexbox inside individual components.

---

## 🧪 Practice Labs

### Lab 1 — Holy Grail with CSS Grid (40 min)

Recreate the Holy Grail layout from Lecture 5, but now with CSS Grid:

1. Use `grid-template-areas` for readability:
   ```css
   grid-template-areas:
     "header header"
     "sidebar main"
     "footer footer";
   ```
2. Set columns: sidebar `200px`, main `1fr`
3. Set rows: header and footer `auto`, main area `1fr`
4. Fill the viewport: `min-height: 100vh`
5. Add `gap: 10px` between areas
6. Compare the code with your Flexbox version from Lecture 5 — notice how much simpler the Grid version is

### Lab 2 — Magazine-Style Editorial Layout (40 min)

Create a page that mimics a magazine article:

1. Define a 3×3 grid using `grid-template-areas`
2. Place these elements:
   - **Hero image** — spans 2 columns and 2 rows
   - **Headline** — large text area
   - **Body text** — main article content
   - **Pull quote** — a highlighted quote
   - **Related articles** — sidebar section
3. Use named areas for clarity
4. Make it responsive: at narrow screens (below 768px), use a media query to stack all areas vertically:
   ```css
   @media (max-width: 768px) {
     .layout {
       grid-template-columns: 1fr;
       grid-template-areas:
         "headline"
         "image"
         "text"
         "quote"
         "related";
     }
   }
   ```

### Lab 3 — Image Gallery with `auto-fit` and `minmax()` (30 min)

1. Display a grid of **12 images** (use placeholder images from [picsum.photos](https://picsum.photos))
2. Use `grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));`
3. Add `gap: 10px;` and set `grid-auto-rows: 200px;`
4. Use `object-fit: cover;` on images to handle different aspect ratios:
   ```css
   .gallery img {
     width: 100%;
     height: 100%;
     object-fit: cover;   /* Crops to fill without stretching */
   }
   ```
5. Make some items span 2 columns or 2 rows, then enable `grid-auto-flow: dense` to fill gaps
6. Resize your browser — columns should automatically add/remove without any media queries

---

## 📝 Assignment — Portfolio Gallery

Build a **Portfolio Gallery** page:

### Requirements

1. **Overall layout:** Sidebar (200px) on the left with navigation links, main gallery area filling the rest. Use `grid-template-areas` for the overall structure.
2. **Gallery grid:** Use `auto-fit` and `minmax()` to create a responsive grid of project cards — no media queries needed for the gallery itself.
3. **Varying card sizes:** Make 2-3 cards larger by using `grid-column: span 2` or `grid-row: span 2`. Enable `grid-auto-flow: dense` to fill gaps.
4. **Responsive sidebar:** At widths below 600px, use a media query to stack the sidebar above the gallery.
5. **Card content:** Each card contains an image, project title, and short description. Use `object-fit: cover` on images.
6. **Semantic HTML** with appropriate class naming.

**Submission:** HTML + CSS files. Test at multiple screen sizes from 320px to 1400px.

### Optional Bonus Assignments

1. **Grid Garden Completion:** Complete all 28 levels of [CSS Grid Garden](https://cssgridgarden.com/) and take a screenshot of the completion screen.
2. **Responsive Rearrangement:** Using only `grid-template-areas` and media queries (no JavaScript), create a layout that rearranges into 3 completely different configurations at 3 breakpoints: mobile (1 column, stacked), tablet (sidebar + main), desktop (sidebar + main + secondary sidebar).
3. **Photo Masonry Effect:** Create a gallery where images have varying heights (use `grid-row: span 2` on random items) and `grid-auto-flow: dense`. The result should look like a Pinterest-style masonry layout.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [CSS Grid Garden](https://cssgridgarden.com/) | A fun interactive game to learn Grid placement — 28 levels. |
| [CSS-Tricks — A Complete Guide to CSS Grid](https://css-tricks.com/snippets/css/complete-guide-grid/) | The gold standard visual reference. Diagrams for every property. |
| [MDN — CSS Grid Layout](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout) | Official documentation with detailed explanations and examples. |
| [Grid by Example (Rachel Andrew)](https://gridbyexample.com/) | Excellent tutorials and real-world Grid patterns by the person who helped design the spec. |

---

## 📌 Key Takeaways

- CSS Grid is for **two-dimensional layouts** — control rows and columns simultaneously
- Use `fr` for flexible track sizing — it distributes remaining space proportionally
- `minmax()` prevents tracks from getting too small or too large
- `grid-template-areas` creates readable, maintainable layouts using ASCII art
- `auto-fit` + `minmax()` enables fully responsive grids **without media queries**
- `gap` adds clean spacing between grid cells
- Use **Grid for overall page layout** and **Flexbox for individual components** — they complement each other perfectly
- Be cautious with `grid-auto-flow: dense` — it changes visual order but not DOM/accessibility order

---

*Next Lecture: [Lecture 7 — Responsive Web Design & Media Queries](./07%20-%20Responsive%20Web%20Design%20%26%20Media%20Queries.md)*