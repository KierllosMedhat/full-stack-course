# Lecture 17: Tailwind CSS — Utility-First Fundamentals

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Understand the utility-first CSS philosophy and how it differs from component-first (Bootstrap)
- Install Tailwind CSS via CDN or npm/PostCSS
- Use core utilities for spacing, colours, typography, and sizing
- Build Flexbox and Grid layouts with Tailwind utility classes
- Apply responsive breakpoint prefixes (`sm:`, `md:`, `lg:`, etc.)
- Style interactive states with variants (`hover:`, `focus:`, `active:`, etc.)
- Customise the default theme via `tailwind.config.js`

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Utility-first CSS philosophy vs component-first
- Tailwind installation methods (CDN, CLI with PostCSS, JIT mode)
- Core design tokens: spacing scale, colour palette, typography
- Layout utilities: Flex, Grid, container, display, position
- Responsive design with breakpoint prefixes
- State variants: `hover:`, `focus:`, `active:`, `group-hover:`
- Customisation with `tailwind.config.js`

### Part 2 — Practice / Lab (90–120 min)

- Rebuild the Bootstrap landing page with Tailwind
- Responsive card grid with hover states
- Custom colour palette applied to a full page

---

## Utility-First Philosophy

**What is utility-first CSS?** Instead of using pre-built components (like Bootstrap's `.card` or `.btn`), you build designs by combining small, single-purpose utility classes directly in your HTML.

### Bootstrap (Component-First) vs Tailwind (Utility-First)

**Bootstrap card:**
```html
<div class="card" style="width: 18rem;">
  <img src="..." class="card-img-top">
  <div class="card-body">
    <h5 class="card-title">Title</h5>
    <p class="card-text">Text</p>
    <a href="#" class="btn btn-primary">Go</a>
  </div>
</div>
```

**Tailwind card:**
```html
<div class="max-w-sm rounded-lg overflow-hidden shadow-lg bg-white">
  <img class="w-full" src="..." alt="...">
  <div class="px-6 py-4">
    <h2 class="font-bold text-xl mb-2">Title</h2>
    <p class="text-gray-700">Text</p>
    <a href="#" class="inline-block bg-blue-500 text-white py-2 px-4 rounded mt-4 hover:bg-blue-700">Go</a>
  </div>
</div>
```

### Why Utility-First?

| Advantage | Explanation |
|-----------|-------------|
| **No naming things** | You don't agonise over class names like `.card-wrapper-inner` |
| **No context switching** | You style in HTML — no jumping to CSS files |
| **Explicit** | You can see exactly what every element looks like by reading its classes |
| **Fast iteration** | Change a class, see the result instantly |
| **No dead CSS** | Tailwind's JIT compiler generates only the classes you actually use |

**In plain English:** Bootstrap gives you a pre-furnished apartment. Tailwind gives you IKEA parts — you assemble exactly the furniture you want. It takes slightly more effort, but the result is custom-fit to your design.

> [!NOTE]
> Yes, Tailwind classes look verbose at first. But productivity increases dramatically once you memorise the naming patterns. Most developers report building UIs faster with Tailwind than with traditional CSS.

---

## Installing Tailwind

### Option 1 — CDN (Quick Prototyping, Not for Production)

```html
<script src="https://cdn.tailwindcss.com"></script>
```

- ✅ No build step — just add the script tag
- ❌ Larger file size, limited customisation, not optimised for production

### Option 2 — CLI with PostCSS (Recommended for Projects)

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

In your CSS entry file (`src/input.css`):

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

Build command:

```bash
npx tailwindcss -i ./src/input.css -o ./dist/output.css --watch
```

### JIT (Just-In-Time) Mode

Enabled by default in Tailwind v3+. The JIT engine scans your templates and generates **only the classes you use** — resulting in tiny CSS files. It also enables **arbitrary values** like `w-[567px]` and `bg-[#bada55]`.

> [!TIP]
> For labs and quick experiments, use the **CDN**. For real projects and the assignment, set up the build toolchain. Install the [Tailwind CSS IntelliSense](https://marketplace.visualstudio.com/items?itemName=bradlc.vscode-tailwindcss) VS Code extension — it autocompletes class names as you type.

---

## Core Concepts — Spacing Scale

Tailwind uses a consistent **numeric scale** based on multiples of `0.25rem` (4px):

| Class | Value | Example |
|-------|-------|---------|
| `p-0` | `0` | No padding |
| `p-1` | `0.25rem` (4px) | Tiny padding |
| `p-2` | `0.5rem` (8px) | Small padding |
| `p-4` | `1rem` (16px) | Medium padding |
| `p-8` | `2rem` (32px) | Large padding |
| `p-16` | `4rem` (64px) | Extra large |

### Sides (Same as Bootstrap pattern)

| Suffix | Applies To |
|--------|-----------|
| `p-4` | All sides |
| `px-4` | Left + right |
| `py-4` | Top + bottom |
| `pt-4` | Top only |
| `pb-4` | Bottom only |
| `pl-4` | Left only |
| `pr-4` | Right only |

**Margin** uses the same pattern: `m-4`, `mx-auto`, `mt-8`, etc.

### Width & Height

```html
<div class="w-64 h-32">Fixed: 16rem × 8rem</div>
<div class="w-full h-screen">Full width, full viewport height</div>
<div class="w-1/2">50% width (fractional)</div>
<div class="max-w-prose">Readable text width (~65ch)</div>
```

---

## Core Concepts — Colours

Tailwind provides a curated colour palette with shades from **50** (lightest) to **950** (darkest):

```html
<div class="bg-blue-500 text-white">Blue background, white text</div>
<div class="bg-gray-100 text-gray-800">Light grey background, dark text</div>
<div class="border-2 border-red-300">Red border</div>
```

### Available Colours

`slate`, `gray`, `zinc`, `neutral`, `stone`, `red`, `orange`, `amber`, `yellow`, `lime`, `green`, `emerald`, `teal`, `cyan`, `sky`, `blue`, `indigo`, `violet`, `purple`, `fuchsia`, `pink`, `rose`

Each colour has shades: `50`, `100`, `200`, `300`, `400`, `500` (base), `600`, `700`, `800`, `900`, `950`

---

## Core Concepts — Typography

```html
<!-- Font family -->
<p class="font-sans">Default sans-serif</p>
<p class="font-serif">Serif font</p>
<p class="font-mono">Monospace font</p>

<!-- Font size -->
<p class="text-sm">Small (14px)</p>
<p class="text-base">Base (16px)</p>
<p class="text-xl">Extra large (20px)</p>
<p class="text-4xl">4XL heading (36px)</p>

<!-- Font weight -->
<p class="font-light">Light (300)</p>
<p class="font-bold">Bold (700)</p>
<p class="font-black">Black (900)</p>

<!-- Text alignment & decoration -->
<p class="text-center underline">Centred and underlined</p>
```

---

## Layout Utilities — Flex & Grid

### Flexbox

```html
<div class="flex justify-between items-center gap-4">
  <span>Left</span>
  <span>Right</span>
</div>

<nav class="flex flex-col md:flex-row gap-4">
  <!-- Stacked on mobile, horizontal on desktop -->
</nav>
```

| Class | CSS Equivalent |
|-------|---------------|
| `flex` | `display: flex` |
| `flex-col` | `flex-direction: column` |
| `justify-center` | `justify-content: center` |
| `justify-between` | `justify-content: space-between` |
| `items-center` | `align-items: center` |
| `gap-4` | `gap: 1rem` |

### Grid

```html
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  <div>Card 1</div>
  <div>Card 2</div>
  <div>Card 3</div>
</div>
```

| Class | What It Does |
|-------|-------------|
| `grid` | Enable CSS Grid |
| `grid-cols-3` | 3 equal columns |
| `col-span-2` | Span 2 columns |
| `gap-4` | Gap between items |

---

## Responsive Prefixes

Tailwind uses **breakpoint prefixes** to apply styles at specific screen sizes:

| Prefix | Min Width | Typical Device |
|--------|-----------|---------------|
| *(none)* | 0px | All sizes (mobile default) |
| `sm:` | 640px | Large phones / landscape |
| `md:` | 768px | Tablets |
| `lg:` | 1024px | Laptops |
| `xl:` | 1280px | Desktops |
| `2xl:` | 1536px | Wide desktops |

```html
<!-- 1 column on mobile, 2 on tablet, 3 on desktop -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  <!-- cards -->
</div>

<!-- Text grows with screen size -->
<h1 class="text-2xl md:text-4xl lg:text-6xl font-bold">
  Responsive Heading
</h1>

<!-- Hidden on mobile, visible from medium up -->
<aside class="hidden md:block">Sidebar</aside>
```

**Any utility can be prefixed:** `flex-col md:flex-row`, `mt-4 md:mt-0`, `text-center lg:text-left`

> [!IMPORTANT]
> Tailwind is **mobile-first** — base classes are the default for all screens. Prefixes override them at larger sizes. Always design for mobile first, then add responsive overrides.

---

## Interactive State Variants

Style elements based on user interaction — no CSS pseudo-classes needed:

```html
<button class="bg-blue-500 text-white py-2 px-6 rounded-lg
               hover:bg-blue-700
               focus:outline-none focus:ring-2 focus:ring-blue-300
               active:bg-blue-800
               disabled:opacity-50 disabled:cursor-not-allowed">
  Click Me
</button>
```

### Common Variants

| Variant | When It Applies |
|---------|----------------|
| `hover:` | Mouse over the element |
| `focus:` | Element is focused (click or Tab) |
| `active:` | Element is being clicked |
| `disabled:` | Disabled form elements |
| `focus-visible:` | Focus from keyboard only (accessibility) |

### Group Hover (Style Children Based on Parent State)

```html
<div class="group cursor-pointer p-4 rounded-lg hover:bg-gray-50">
  <h3 class="font-bold group-hover:text-blue-600">Card Title</h3>
  <p class="text-gray-500 group-hover:text-gray-700">Description text</p>
</div>
```

### Child Selectors

```html
<!-- Alternating table row colours -->
<tr class="odd:bg-gray-50 even:bg-white hover:bg-blue-50">
```

---

## Custom Configuration — `tailwind.config.js`

Customise Tailwind's default theme or add new values:

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,js}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#fff7ed',
          500: '#ff4500',
          600: '#e03e00',
          900: '#7c2d12',
        },
      },
      fontFamily: {
        display: ['Oswald', 'sans-serif'],
      },
      spacing: {
        '128': '32rem',
      },
    },
  },
  plugins: [],
};
```

Use your custom values in HTML:

```html
<div class="bg-brand-500 font-display w-128">Custom branded content</div>
```

### Arbitrary Values (JIT Mode)

When you need a one-off value that's not in the scale:

```html
<div class="w-[567px] bg-[#bada55] text-[22px]">Arbitrary values</div>
```

> [!TIP]
> With the CDN, you can configure Tailwind inline:
> ```html
> <script>
>   tailwind.config = {
>     theme: { extend: { colors: { brand: '#ff4500' } } }
>   }
> </script>
> ```

---

## 🧪 Practice Labs

### Lab 1 — Rebuild the Landing Page with Tailwind (45 min)

1. Take the Bootstrap landing page from Lecture 15 (or a similar design)
2. Rebuild it entirely with **Tailwind utilities** — no custom CSS, no Bootstrap
3. Match the same sections: navbar, hero, features grid, testimonials, footer
4. Use responsive prefixes for grid columns and text sizes
5. Add `hover:` states to buttons and cards
6. Compare the two approaches — which felt faster? Which is more customisable?

### Lab 2 — Responsive Card Grid with Hover Effects (35 min)

1. Create a grid of 6–8 product cards using `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6`
2. Each card has an image, title, price, and "Add to Cart" button
3. Add hover effects:
   - Card: `hover:shadow-xl hover:scale-105 transition duration-300`
   - Button: `hover:bg-blue-700 active:bg-blue-800`
   - Image: zoom on hover using `group-hover:scale-110 transition`
4. Use the `group` pattern to change the title colour on card hover

### Lab 3 — Custom Colour Palette & Full Page (40 min)

1. Define a custom colour palette in `tailwind.config.js` (or CDN config) with 3–5 brand colours
2. Build a complete page (portfolio or agency site) using only your custom colours
3. Apply colours to backgrounds, text, borders, and interactive states
4. **Bonus:** Add a dark mode preview using `dark:` variant

---

## 📝 Assignment — SaaS Pricing Page

Build a **SaaS Pricing Page** using Tailwind CSS:

### Required Sections

1. **Navbar** with logo and navigation links
2. **Pricing Tiers** — 3 cards side by side (`grid-cols-1 lg:grid-cols-3`):
   - Each card: plan name, price, feature list, CTA button
   - Middle card has a "Popular" badge (use `absolute` positioning)
3. **Feature Comparison Table** with alternating row colours (`odd:bg-gray-50`)
4. **Testimonials** — 3 customer quote cards with avatars
5. **FAQ Accordion** — Use `<details>`/`<summary>` elements styled with Tailwind
6. **CTA Section** — Full-width gradient banner with call-to-action button
7. **Footer** with links and social icons

### Technical Requirements

- Use Tailwind CDN (no build step required for submission)
- All styling with Tailwind utilities only — no custom CSS
- Responsive across all breakpoints
- Use `hover:`, `focus:`, and `active:` states on interactive elements

**Submission:** Single HTML file.

### Optional Bonus Assignments

1. **Monthly/Annual Toggle:** Add a toggle switch that changes prices between monthly and annual billing. Use JavaScript to update the displayed prices. Style the toggle with Tailwind.
2. **Animated Entry:** Add scroll-triggered fade-in animations to sections as the user scrolls down. Use `IntersectionObserver` (from Lecture 11) with Tailwind's `opacity-0`/`opacity-100` and `transition` classes.
3. **Tailwind vs Bootstrap Comparison:** Rebuild the exact same pricing page in Bootstrap. Write a 200-word comparison noting: lines of HTML, customisability, file size, and development speed.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Tailwind CSS Documentation](https://tailwindcss.com/docs) | Official docs — comprehensive, searchable, with examples for every utility. |
| [Tailwind CSS Cheat Sheet](https://nerdcave.com/tailwind-cheat-sheet) | Quick visual reference for all utility classes — essential while learning. |
| [Tailwind Play](https://play.tailwindcss.com/) | Online playground — test Tailwind code instantly without setup. |
| [Tailwind CSS IntelliSense](https://marketplace.visualstudio.com/items?itemName=bradlc.vscode-tailwindcss) | VS Code extension with autocomplete, preview, and linting for Tailwind classes. |
| [Tailwind UI](https://tailwindui.com/) | Official component library — premium but great for design inspiration. |

---

## 📌 Key Takeaways

- **Utility-first** means each class does one thing — you compose designs by combining classes in HTML
- Tailwind's **JIT compiler** generates only the CSS you use — tiny production builds
- **Responsive design** uses prefix breakpoints: `sm:`, `md:`, `lg:`, `xl:`, `2xl:` — any utility can be prefixed
- **State variants** (`hover:`, `focus:`, `active:`, `group-hover:`) replace CSS pseudo-classes
- Customise Tailwind in `tailwind.config.js` — extend colours, fonts, spacing, and more
- **Arbitrary values** (`w-[500px]`, `bg-[#custom]`) handle one-off cases without config changes
- Tailwind resets all default styles — headings, paragraphs, and lists need explicit styling

---

*Next Lecture: [Lecture 18 — Tailwind CSS: Advanced Patterns, Components & Plugins](./18%20-%20Tailwind%20CSS%20—%20Advanced%20Patterns,%20Components%20%26%20Plugins.md)*