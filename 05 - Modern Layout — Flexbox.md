# Lecture 5: Modern Layout — Flexbox

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Create flex containers and understand the parent-child relationship
- Understand the main axis and cross axis and how `flex-direction` changes them
- Align items horizontally with `justify-content` and vertically with `align-items`
- Control item sizing with `flex-grow`, `flex-shrink`, `flex-basis`, and the `flex` shorthand
- Create responsive layouts using `flex-wrap`
- Build common layout patterns: centring, navigation bars, card grids, and sidebar layouts

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Flex Container vs Flex Items
- Axes: main and cross
- `flex-direction`
- Container alignment: `justify-content`, `align-items`, `align-content`
- Item properties: `flex-grow`, `flex-shrink`, `flex-basis`, `flex` shorthand
- `order` and `align-self`
- Common patterns: centring, nav bars, card grids, split layouts

### Part 2 — Practice / Lab (90–120 min)

- Holy Grail layout with Flexbox
- Responsive navigation with `flex-wrap`
- Pricing card grid with equal-height cards

---

## What is Flexbox?

**Flexbox** (Flexible Box Layout) is a modern CSS layout method designed to make it easy to arrange elements in a row or column. It solves many layout problems that were painful with older techniques (floats, positioning, table hacks).

**In plain English:** Remember how in Lecture 4, we used floats and clearfix hacks to put elements side by side? Flexbox does the same thing in one line of CSS — and it also handles vertical centering, equal-height columns, and responsive wrapping automatically.

### Flex Container & Flex Items

Flexbox works on a **parent-child relationship**:

```css
.container {
  display: flex;   /* This turns the parent into a flex container */
}
```

- The **parent** becomes a **flex container**
- Its **direct children** automatically become **flex items**
- Items are laid out along a line (the main axis)
- Only direct children are affected — grandchildren are not flex items (unless their parent is also a flex container)

> [!TIP]
> Adding `display: flex` to a parent immediately makes its children sit side-by-side in a row — no floats needed! This alone is a huge time-saver.

---

## Axes & `flex-direction`

Flexbox has two axes:
- **Main axis** — The direction items flow (default: left to right)
- **Cross axis** — Always perpendicular to the main axis (default: top to bottom)

The `flex-direction` property changes the main axis:

| Value | Main Axis Direction | When to Use |
|-------|-------------------|-------------|
| `row` (default) | Left → Right | Horizontal layouts (navbars, card rows) |
| `row-reverse` | Right → Left | Reversed horizontal order |
| `column` | Top → Bottom | Vertical layouts (sidebars, stacked forms) |
| `column-reverse` | Bottom → Top | Reversed vertical order |

**Important:** When you change `flex-direction`, the alignment properties swap behaviour:
- `justify-content` always works along the **main axis**
- `align-items` always works along the **cross axis**

So with `flex-direction: column`, `justify-content` controls **vertical** spacing and `align-items` controls **horizontal** alignment.

---

## Alignment — Main Axis (`justify-content`)

`justify-content` distributes items and leftover space along the **main axis**.

| Value | What It Does |
|-------|-------------|
| `flex-start` (default) | Items packed at the start |
| `flex-end` | Items packed at the end |
| `center` | Items centred |
| `space-between` | First and last items at edges, equal space between the rest |
| `space-around` | Equal space around each item (half-size space at edges) |
| `space-evenly` | Equal space everywhere, including edges |

```css
.navbar {
  display: flex;
  justify-content: space-between;  /* Logo on left, links on right */
}
```

> [!TIP]
> `justify-content` is your go-to for horizontal distribution. No more calculating margins to centre or space items — Flexbox does it automatically.

---

## Alignment — Cross Axis (`align-items`)

`align-items` aligns items along the **cross axis** (perpendicular to main).

| Value | What It Does |
|-------|-------------|
| `stretch` (default) | Items stretch to fill the container's height |
| `flex-start` | Items aligned to the top (or start of cross axis) |
| `flex-end` | Items aligned to the bottom |
| `center` | Items centred vertically |
| `baseline` | Items aligned by their text baselines |

```css
.container {
  display: flex;
  align-items: center;   /* Vertically centred! */
}
```

### The Holy Grail: Perfect Centring

Centring an element both horizontally and vertically used to be one of the hardest things in CSS. With Flexbox, it's two lines:

```css
.parent {
  display: flex;
  justify-content: center;   /* Horizontal centre */
  align-items: center;       /* Vertical centre */
  height: 100vh;             /* Full viewport height */
}
```

---

## Multi-Line Layouts (`flex-wrap` & `align-content`)

By default, flex items stay on a single line and shrink to fit. To allow wrapping to multiple lines:

| Value | Behaviour |
|-------|-----------|
| `nowrap` (default) | All items stay on one line — they shrink if needed |
| `wrap` | Items wrap to new lines when they don't fit |
| `wrap-reverse` | Items wrap in reverse order |

```css
.card-container {
  display: flex;
  flex-wrap: wrap;          /* Allow cards to wrap to new rows */
  gap: 20px;                /* Space between items */
}
```

### `align-content`

When you have **multiple rows** (only works with `flex-wrap: wrap`), `align-content` controls how the rows are distributed along the cross axis. It uses the same values as `justify-content`: `flex-start`, `flex-end`, `center`, `space-between`, `space-around`, `stretch`.

---

## Flex Item Sizing — `flex-grow`, `flex-shrink`, `flex-basis`

Each flex item can control how it grows, shrinks, and what its starting size is:

| Property | Default | What It Does |
|----------|---------|-------------|
| `flex-grow` | `0` | How much the item **grows** to fill available space. `0` = don't grow. |
| `flex-shrink` | `1` | How much the item **shrinks** when space is tight. `0` = don't shrink. |
| `flex-basis` | `auto` | The item's **starting size** before growing/shrinking. Can be `px`, `%`, `auto`. |

### The `flex` Shorthand (Recommended!)

Instead of setting each property separately, use the shorthand:

```css
flex: <grow> <shrink> <basis>;
```

**Common patterns:**

| Shorthand | Meaning | Use Case |
|-----------|---------|----------|
| `flex: 1` | Grow equally, shrink, auto basis | Equal-width items |
| `flex: 0 0 250px` | Don't grow, don't shrink, fixed 250px | Fixed-width sidebar |
| `flex: none` | Don't grow, don't shrink, auto size | Inflexible item |
| `flex: auto` | Grow, shrink, auto basis | Flexible item based on content |

### Sidebar + Main Content Layout

```css
.sidebar {
  flex: 0 0 250px;   /* Fixed 250px, never grows or shrinks */
}

.main-content {
  flex: 1;            /* Takes all remaining space */
}
```

> [!TIP]
> `flex: 1` is the most common value you'll use. It tells every item to share available space equally. Use `flex: 0 0 <size>` to lock an item to a specific width.

---

## Individual Item Control

### `order`

Changes the **visual order** of an item without changing the HTML:

```css
.item-first { order: -1; }   /* Appears first */
.item-last  { order: 1; }    /* Appears last */
```

Default is `0`. Lower numbers appear first.

> [!WARNING]
> `order` only changes **visual** order. Screen readers and keyboard navigation still follow the HTML (DOM) order. Use it sparingly and never as a substitute for proper HTML structure.

### `align-self`

Overrides `align-items` for a **single item**:

```css
.special-item {
  align-self: flex-end;   /* This item sits at the bottom */
}
```

Uses the same values as `align-items`: `auto`, `flex-start`, `flex-end`, `center`, `baseline`, `stretch`.

---

## The `gap` Property

`gap` adds consistent spacing **between** flex items (not at the edges):

```css
.container {
  display: flex;
  gap: 20px;        /* 20px space between all items */
}
```

You can also set row and column gaps separately:

```css
.container {
  row-gap: 20px;
  column-gap: 10px;
}
```

> [!TIP]
> `gap` replaces the old hack of adding margins to items and then removing the margin from the last item. It only adds space **between** items, never at the edges. Use it everywhere!

---

## Flexbox vs Floats — Comparison

| Feature | Floats | Flexbox |
|---------|--------|---------|
| Equal-height columns | Hacky workarounds needed | Automatic (`align-items: stretch`) |
| Vertical centring | Very difficult | `align-items: center` — one line |
| Reordering items | Not possible | `order` property |
| Spacing between items | Margin calculations | `gap` property |
| Responsive wrapping | Manual breakpoints | `flex-wrap: wrap` |

> [!NOTE]
> Flexbox is **one-dimensional** — it works along a single axis (row or column). For two-dimensional layouts (rows AND columns simultaneously), use **CSS Grid** (next lecture). Flexbox and Grid complement each other perfectly.

---

## 🧪 Practice Labs

### Lab 1 — Holy Grail Layout (45 min)

Build the classic "Holy Grail" layout — header, footer, and a middle section with sidebar + main content:

1. Create a page with this structure:
   ```html
   <body>
     <header>Header</header>
     <div class="content">
       <aside class="sidebar">Sidebar</aside>
       <main>Main Content</main>
     </div>
     <footer>Footer</footer>
   </body>
   ```
2. Set `body` to `display: flex; flex-direction: column; min-height: 100vh;`
3. Set `.content` to `display: flex; flex: 1;` — this makes it fill the remaining vertical space
4. Sidebar: `flex: 0 0 250px;` — fixed width
5. Main: `flex: 1;` — takes remaining space
6. Add some background colours so you can see each section clearly

### Lab 2 — Responsive Navigation with Flex-Wrap (30 min)

1. Create a navigation bar with a logo on the left and 6+ menu links on the right
2. Use `justify-content: space-between` to push logo and links apart
3. Put the links in a nested flex container with `flex-wrap: wrap`
4. As the screen narrows, links should wrap to a second line gracefully
5. Use `gap` for consistent spacing between links
6. Add hover effects on links

### Lab 3 — Pricing Card Grid with Equal-Height Cards (30 min)

1. Create **three pricing cards** (Basic, Pro, Enterprise) side by side
2. Use `display: flex` on the container with `gap: 20px`
3. Each card gets `flex: 1` for equal width, or `flex: 1 0 300px` with `flex-wrap: wrap` for responsive behaviour
4. Cards should contain: title, price, feature list, and a CTA button
5. Notice cards are automatically equal height (thanks to `align-items: stretch`)
6. **Bonus:** Use a nested flex container inside each card with `flex-direction: column` and push the CTA button to the bottom:
   ```css
   .card {
     display: flex;
     flex-direction: column;
   }
   .card__button {
     margin-top: auto;   /* Pushes button to bottom */
   }
   ```

---

## 📝 Assignment — Dashboard Layout

Build a **Dashboard Layout** using only Flexbox:

### Requirements

1. **Header** — Full width, sticky or fixed to top. Logo on the left, user menu/avatar on the right.
2. **Sidebar** — Left side, fixed width (250px), contains vertical navigation links.
3. **Main content area** — Takes remaining space. Contains several stats/data cards arranged in a wrapping flex grid.
4. **Footer** — Full width, at the bottom.

### Technical Requirements

- Entire layout must use **Flexbox only** — no floats, no CSS Grid
- Dashboard fills the full viewport height (`min-height: 100vh`)
- Sidebar and main area sit side by side horizontally
- Cards in the main area wrap responsively and maintain equal heights
- Use `gap` for spacing between elements
- Use semantic HTML with BEM-style class names
- Test at widths from 320px to 1200px (sidebar can stack above content on small screens — optional)

**Submission:** HTML + CSS files.

### Optional Bonus Assignments

1. **Collapsible Sidebar:** Using CSS-only techniques (`:checked` pseudo-class on a hidden checkbox), make the sidebar toggle between a full 250px width and a narrow 60px "icon-only" mode. Hint: use a `<label>` as the toggle button.
2. **Flexbox Froggy Completion:** Complete all 24 levels of [Flexbox Froggy](https://flexboxfroggy.com/) and take a screenshot of the completion screen.
3. **Card Reordering:** Add buttons to your dashboard that use the `order` property to rearrange cards. For example, clicking a "Priority" button sets a card's `order` to `-1` so it appears first. You'll need a small amount of JavaScript: `element.style.order = -1;`.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Flexbox Froggy](https://flexboxfroggy.com/) | A fun, interactive game that teaches Flexbox alignment in 24 levels. Highly recommended! |
| [CSS-Tricks — A Complete Guide to Flexbox](https://css-tricks.com/snippets/css/a-guide-to-flexbox/) | The gold standard quick reference. Visual diagrams for every property. Bookmark this. |
| [MDN — Flexbox Basic Concepts](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout/Basic_concepts_of_flexbox) | Official, detailed documentation with examples for all Flexbox properties. |
| [Flexbox Defense](http://www.flexboxdefense.com/) | Another game — learn Flexbox by positioning tower defence units. |

---

## 📌 Key Takeaways

- Flexbox is for **one-dimensional layout** — a single row or column at a time
- Set `display: flex` on the **parent** — its direct children become flex items
- `justify-content` distributes items along the **main axis**; `align-items` aligns along the **cross axis**
- `flex: 1` makes items share space equally — the most common pattern
- `flex: 0 0 <size>` locks an item to a fixed size (perfect for sidebars)
- `gap` adds spacing between items without margin hacks
- `flex-wrap: wrap` enables responsive layouts that wrap to new lines
- Perfect centring is now just `justify-content: center; align-items: center;`

---

*Next Lecture: [Lecture 6 — Modern Layout: CSS Grid](./06%20-%20Modern%20Layout%20—%20CSS%20Grid.md)*