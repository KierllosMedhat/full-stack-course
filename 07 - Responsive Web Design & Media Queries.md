# Lecture 7: Responsive Web Design & Media Queries

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Understand the viewport meta tag and why it's essential
- Write media queries using `min-width` and `max-width` to adapt layouts to different screen sizes
- Build mobile-first responsive designs (the modern best practice)
- Serve optimised images using `srcset`, `sizes`, and `<picture>`
- Create fluid typography and spacing with `clamp()` and viewport units
- Use container queries (`@container`) for component-level responsiveness

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- The viewport meta tag & device pixels vs CSS pixels
- Media queries: syntax, media types, media features
- Mobile-first vs desktop-first strategy
- Responsive images: `srcset`, `sizes`, `<picture>`, art direction
- Responsive typography: `clamp()`, viewport units (`vw`, `vh`, `vmin`, `vmax`)
- Container queries: `@container` for component-level responsiveness

### Part 2 — Practice / Lab (90–120 min)

- Convert a desktop-only page to mobile-first responsive
- Implement responsive images with `srcset`
- Build a responsive card component using container queries

---

## The Viewport Meta Tag

**What's the problem?** Without the viewport meta tag, mobile browsers render your page as if it were a desktop screen (about 980px wide), then shrink everything down to fit the tiny phone screen. This makes text microscopic and your media queries useless.

**The fix — add this to every HTML page's `<head>`:**

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0">
```

| Attribute | What It Does |
|-----------|-------------|
| `width=device-width` | Sets the page width to match the device's actual screen width |
| `initial-scale=1.0` | Sets the initial zoom to 100% (no zooming in or out) |

### Device Pixels vs CSS Pixels

| Type | What It Is | Example |
|------|-----------|---------|
| **Device pixel** | Physical dots on the screen | A phone with a 1080px-wide screen has 1080 device pixels across |
| **CSS pixel** | The unit you use in your code | On a Retina display (2x), `1 CSS pixel = 2 device pixels` |
| **Device Pixel Ratio** | The ratio between device and CSS pixels | iPhone: `2.0` or `3.0`; most desktop monitors: `1.0` |

**In plain English:** Your phone might have a 1080px screen, but CSS treats it as ~360px wide. This is why `width: 360px` fills a phone screen — CSS pixels adjust automatically.

> [!WARNING]
> **Always include the viewport meta tag.** Without it, all your media queries will be useless because the browser thinks it's rendering on a 980px desktop screen.

---

## Media Queries

Media queries let you apply different CSS styles based on the **viewport size**, device characteristics, or user preferences.

### Basic Syntax

```css
@media (max-width: 600px) {
  /* These styles apply when the screen is 600px wide or narrower */
  body {
    font-size: 14px;
  }
}
```

### Syntax Breakdown

| Part | What It Does |
|------|-------------|
| `@media` | Declares a media query |
| Media type (optional) | `screen`, `print`, `all` (default) |
| Media feature | The condition to test: `(max-width: 768px)`, `(min-width: 1024px)` |
| `and` | Combines conditions: `(min-width: 600px) and (max-width: 1200px)` |

### Commonly Used Media Features

| Feature | What It Tests |
|---------|--------------|
| `max-width` / `min-width` | Viewport width — the most commonly used |
| `orientation` | `portrait` or `landscape` |
| `prefers-color-scheme` | `dark` or `light` — detects the user's dark mode preference |
| `prefers-reduced-motion` | `reduce` — detects users who prefer less animation (accessibility) |

---

## Mobile-First vs Desktop-First

**Breakpoint:** The viewport width at which your layout changes.

### Desktop-First (old approach)

Start with a wide desktop layout, then use `max-width` queries to simplify for smaller screens:

```css
/* Desktop (default) */
.column { width: 25%; }

/* Tablet */
@media (max-width: 900px) { .column { width: 50%; } }

/* Mobile */
@media (max-width: 600px) { .column { width: 100%; } }
```

### Mobile-First (modern, recommended ✅)

Start with a simple single-column mobile layout, then use `min-width` queries to add complexity for larger screens:

```css
/* Mobile (default — no media query needed!) */
.column { width: 100%; }

/* Tablet */
@media (min-width: 600px) { .column { width: 50%; } }

/* Desktop */
@media (min-width: 900px) { .column { width: 25%; } }
```

### Why Mobile-First is Better

1. **Forces you to prioritise content** — what's truly essential on a small screen?
2. **Less code** — you add enhancements for larger screens, rather than removing complexity
3. **Better performance** — mobile devices download less CSS because the default styles are simpler
4. **Progressive enhancement** — the base experience works everywhere, extras are added when the screen allows

> [!IMPORTANT]
> **Always build mobile-first in this course.** It's the industry standard and aligns with progressive enhancement principles. Start with no media queries, then add `min-width` breakpoints as the screen gets wider.

---

## Responsive Images — `srcset` and `sizes`

Different devices need different image sizes. Sending a 4000px-wide hero image to a phone wastes bandwidth and slows down loading.

### Resolution Switching (Same Image, Different Sizes)

```html
<img src="image-400.jpg"
     srcset="image-800.jpg 800w,
             image-1200.jpg 1200w,
             image-1600.jpg 1600w"
     sizes="(max-width: 600px) 100vw,
            (max-width: 1200px) 50vw,
            33vw"
     alt="Beautiful landscape">
```

| Attribute | What It Does |
|-----------|-------------|
| `src` | Fallback image for browsers that don't support `srcset` |
| `srcset` | Lists image files with their **intrinsic widths** (e.g., `800w` = 800 pixels wide) |
| `sizes` | Tells the browser how wide the image will be displayed at different viewport widths |

**How it works:** The browser looks at the viewport width, calculates the display size from `sizes`, then picks the smallest image from `srcset` that's big enough. On a Retina display, it may choose a larger image.

> [!TIP]
> Using `srcset` can reduce page weight by **50% or more** on mobile devices. Always specify `sizes` — without it, the browser assumes the image fills 100% of the viewport width.

---

## The `<picture>` Element — Art Direction

When you need **different image crops** on different devices (not just different sizes), use `<picture>`:

```html
<picture>
  <!-- Mobile: cropped close-up -->
  <source media="(max-width: 799px)" srcset="hero-mobile.jpg">
  <!-- Desktop: wide landscape -->
  <source media="(min-width: 800px)" srcset="hero-desktop.jpg">
  <!-- Fallback -->
  <img src="hero-fallback.jpg" alt="Mountain landscape">
</picture>
```

### Format Switching — Serve Modern Image Formats

```html
<picture>
  <source type="image/avif" srcset="image.avif">
  <source type="image/webp" srcset="image.webp">
  <img src="image.jpg" alt="Description">
</picture>
```

The browser uses the first `<source>` it supports — AVIF for modern browsers, WebP as a fallback, and JPEG as the final fallback.

---

## Responsive Typography — `clamp()` & Viewport Units

### Viewport Units

| Unit | What It Equals |
|------|---------------|
| `1vw` | 1% of the viewport width |
| `1vh` | 1% of the viewport height |
| `1vmin` | 1% of the smaller dimension (width or height) |
| `1vmax` | 1% of the larger dimension |

### The `clamp()` Function

`clamp()` defines a value that scales smoothly between a minimum and maximum:

```css
clamp(minimum, preferred, maximum)
```

```css
h1 {
  font-size: clamp(1.5rem, 4vw, 3rem);
  /* Never smaller than 1.5rem (24px) */
  /* Scales at 4% of viewport width */
  /* Never larger than 3rem (48px) */
}
```

**In plain English:** `clamp()` is like saying "this heading should be 4% of the screen width, but never smaller than 24px and never bigger than 48px." It scales smoothly — no media queries needed!

### Other Uses of `clamp()`

```css
/* Fluid padding */
.section {
  padding: clamp(1rem, 3vw, 3rem);
}

/* Fluid container width */
.container {
  width: clamp(300px, 80%, 1200px);
}
```

> [!TIP]
> `clamp()` is supported in all modern browsers and dramatically reduces the number of media queries you need. Start using it for font sizes, padding, margins, and widths.

---

## Container Queries — `@container`

**The problem with media queries:** They look at the **viewport** width. But a reusable component (like a card) might be placed in a wide main area or a narrow sidebar — the viewport width is the same, but the available space is different.

**Container queries** solve this by looking at the **parent container's** width instead:

### Step 1: Define a Containment Context

```css
.card-wrapper {
  container-type: inline-size;  /* Enable size queries on this container */
  container-name: card;         /* Give it a name (optional but recommended) */
}
```

### Step 2: Write Container Queries

```css
/* When the container is at least 400px wide */
@container card (min-width: 400px) {
  .card {
    display: flex;
    flex-direction: row;   /* Horizontal layout */
  }
}

/* When the container is narrower than 400px */
@container card (max-width: 399px) {
  .card {
    display: block;        /* Stacked layout */
  }
}
```

Now the **same card component** adapts based on where it's placed — not the overall window size.

> [!NOTE]
> Container queries are supported in all modern browsers (Chrome/Edge 105+, Firefox 110+, Safari 16+). They're the future of component-based responsive design and will be essential when building Angular components later in this course.

---

## Responsive Design Checklist

Use this mental checklist for every project:

| Step | Technique |
|------|-----------|
| 1. Start mobile-first | No media queries — base styles target small screens |
| 2. Add breakpoints for larger screens | `min-width` media queries |
| 3. Use fluid sizing | `clamp()`, `minmax()`, `fr` units to reduce breakpoints |
| 4. Optimise images | `srcset` and `<picture>` for performance |
| 5. Component responsiveness | Container queries for reusable components |
| 6. Test on real devices | Use DevTools responsive mode + actual phones if possible |

---

## 🧪 Practice Labs

### Lab 1 — Convert Desktop-Only to Mobile-First (45 min)

1. Take your Product Landing Page from Lecture 4 (or use a provided desktop-only page)
2. **Refactor it mobile-first:**
   - Base CSS targets small screens (single column, stacked navigation)
   - Add `min-width` media queries for tablet (600px+) and desktop (900px+)
3. Navigation should stack vertically on mobile and display horizontally on desktop
4. Feature grid: 1 column on mobile → 2 columns on tablet → 3+ columns on desktop
5. Test at 320px, 768px, and 1200px using DevTools responsive mode

### Lab 2 — Responsive Images with `srcset` (30 min)

1. Add a large hero image to a page
2. Create or source 3 versions at different widths (e.g., 400px, 800px, 1200px — use [picsum.photos](https://picsum.photos/800/400) for placeholders)
3. Implement `srcset` and `sizes` so the browser picks the right image
4. Open DevTools Network tab, enable throttling (Slow 3G), and verify which image loads
5. **Bonus:** Use `<picture>` to serve a cropped mobile version and a wide desktop version

### Lab 3 — Responsive Card with Container Queries (35 min)

1. Create a reusable card component (image, title, description, button)
2. Place the same card inside two different containers: one wide (600px) and one narrow (250px)
3. Use `@container` queries to:
   - Show the card in **horizontal layout** (image left, text right) when the container is wide
   - Show the card in **stacked layout** (image on top, text below) when the container is narrow
4. **No media queries on the card itself** — only container queries
5. Add `clamp()` typography to the card for fluid text sizing

---

## 📝 Assignment — Responsive Travel Blog

Build a **Responsive Travel Blog** that works flawlessly from 320px mobile to 4K desktop:

### Requirements

1. **Pages:** At least 2 — Home page (blog post list) and a single post page
2. **Layout:** Mobile-first. Single column on small screens, multi-column (sidebar + main) on larger screens
3. **Navigation:** Responsive — stacks vertically on mobile, horizontal on desktop. Consider a CSS-only hamburger menu (using the checkbox hack from Lecture 4)
4. **Images:** All blog images must use `srcset` and `sizes`. Use `<picture>` for art direction on at least one image
5. **Typography:** Use `clamp()` for headings and body copy
6. **Cards:** Blog post preview cards must use container queries to adapt their layout based on parent width
7. **Breakpoints:** At least 2, but aim for smooth transitions with fluid sizing
8. **Performance:** Test with Chrome Lighthouse — aim for green scores on mobile
9. **Validation:** HTML and CSS must pass W3C validators

**Submission:** Folder with HTML, CSS, and image assets. Document your breakpoints and responsive strategy in CSS comments.

### Optional Bonus Assignments

1. **Dark Mode Support:** Add `prefers-color-scheme: dark` media query to your blog. Use CSS variables to swap the colour palette when the user's system is set to dark mode.
2. **Print Stylesheet:** Add `@media print { ... }` rules that hide the navigation, sidebar, and unnecessary images, and format the blog post for clean printing on paper.
3. **Accessibility Motion:** Add `@media (prefers-reduced-motion: reduce) { ... }` to disable any animations or transitions for users who prefer reduced motion. Test by enabling "Reduce motion" in your operating system's accessibility settings.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [web.dev — Responsive Web Design Basics](https://web.dev/articles/responsive-web-design-basics) | Google's guide to responsive fundamentals — excellent starting point. |
| [MDN — Responsive Images](https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images) | Definitive guide to `srcset`, `sizes`, and `<picture>`. |
| [MDN — `clamp()`](https://developer.mozilla.org/en-US/docs/Web/CSS/clamp) | Complete reference for the `clamp()` function with examples. |
| [MDN — Container Queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries) | Official documentation for `@container` queries. |
| [Responsive Breakpoints Generator (Cloudinary)](https://responsivebreakpoints.com/) | Upload an image and automatically generate optimal responsive versions. |

---

## 📌 Key Takeaways

- **Always include** `<meta name="viewport" content="width=device-width, initial-scale=1.0">` — without it, responsive design doesn't work on mobile
- Build **mobile-first** — start with base styles for small screens, enhance with `min-width` queries
- Use `srcset` and `<picture>` to serve **optimised images** — it can reduce page weight by 50%+
- `clamp()` gives you **fluid typography and spacing** without media queries
- **Container queries** enable truly reusable, context-aware components
- Responsive design is **not a separate step** — integrate it from the beginning of every project

---

*Next Lecture: [Lecture 8 — CSS Animations, Transitions & Advanced Effects](./08%20-%20CSS%20Animations,%20Transitions%20%26%20Advanced%20Effects.md)*
