# Lecture 18: Tailwind CSS — Advanced Patterns, Components & Plugins

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Extract reusable component classes using `@apply`
- Choose between Tailwind component libraries (Headless UI, DaisyUI, Flowbite)
- Extend Tailwind with official plugins (Typography, Forms, Line Clamp)
- Implement dark mode using the class-based or media-query strategy
- Create animations and transitions with Tailwind utilities and custom keyframes
- Optimise production CSS with the JIT engine and content configuration

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Component extraction: `@apply` vs inline utilities
- Component libraries: Headless UI, DaisyUI, Flowbite
- Official plugins: Typography, Forms, Aspect Ratio, Line Clamp
- Dark mode: class-based and media-query strategies
- Animations: transitions, transforms, built-in keyframes, custom keyframes
- Production performance: JIT engine and content configuration

### Part 2 — Practice / Lab (90–120 min)

- Build a dark mode toggle with `localStorage` persistence
- Create a custom accessible modal/dialog
- Build a responsive image gallery with aspect-ratio and hover overlays

---

## Component Extraction — `@apply`

**The problem:** When the same long string of utility classes appears on every button, card, or input in your project, maintaining consistency becomes difficult.

**The solution:** Extract repeated patterns into CSS classes using Tailwind's `@apply` directive:

```css
/* styles.css */
.btn-primary {
  @apply bg-blue-500 text-white font-semibold py-2 px-6 rounded-lg
         hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-300
         active:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed
         transition duration-200;
}

.btn-secondary {
  @apply bg-gray-200 text-gray-800 font-semibold py-2 px-6 rounded-lg
         hover:bg-gray-300 transition duration-200;
}
```

```html
<!-- Now use the short class name -->
<button class="btn-primary">Save Changes</button>
<button class="btn-secondary">Cancel</button>
```

### When to Use `@apply`

| Use `@apply` When... | Keep Utilities Inline When... |
|----------------------|------------------------------|
| A pattern repeats 5+ times (buttons, inputs, cards) | It's a one-off layout or spacing adjustment |
| Multiple developers need consistency | The element is unique on the page |
| You want a single source of truth for a component | You're prototyping and iterating quickly |

> [!WARNING]
> Don't over-extract! The Tailwind team recommends keeping utilities inline by default and only extracting truly repeated patterns. If every element becomes a custom class, you've essentially recreated traditional CSS — defeating the purpose of utility-first.

---

## Tailwind Component Libraries

When you need pre-built, interactive components, these libraries are built for Tailwind:

### Headless UI — Unstyled, Accessible Primitives

- Built by the Tailwind CSS team
- Provides **behaviour only** (keyboard navigation, focus management, screen reader support)
- **You control all styling** with Tailwind utilities
- Available for React and Vue
- Components: Dialog, Menu, Listbox, Combobox, Switch, Tabs, Disclosure

**In plain English:** Headless UI gives you the "brain" of a component (how it behaves) without the "skin" (how it looks). You add the looks with Tailwind.

### DaisyUI — Component Library for Tailwind

- Adds semantic classes like `.btn`, `.card`, `.modal`, `.navbar` on top of Tailwind
- Pure CSS — no JavaScript needed for most components
- Fully themeable with 30+ built-in themes
- Feels like Bootstrap but built on Tailwind's design tokens

```html
<button class="btn btn-primary">DaisyUI Button</button>
<div class="card w-96 bg-base-100 shadow-xl">
  <div class="card-body">
    <h2 class="card-title">Card Title</h2>
    <p>Card content</p>
  </div>
</div>
```

### Flowbite — Interactive Component Library

- Pre-designed components with JavaScript behaviour included
- Includes dropdowns, modals, tooltips, carousels — similar to Bootstrap
- All styled with Tailwind utilities

### How to Choose

| Need | Choose |
|------|--------|
| Maximum control, custom design | **Headless UI** |
| Rapid prototyping, Bootstrap-like convenience | **DaisyUI** |
| Complete interactive UI kit out of the box | **Flowbite** |

---

## Official Tailwind Plugins

Plugins extend Tailwind with new utilities, components, or base styles. Add them in `tailwind.config.js`:

### `@tailwindcss/typography` — Beautiful Prose

Provides typographic defaults for long-form content with the `prose` class:

```html
<article class="prose lg:prose-xl dark:prose-invert">
  <h1>Article Title</h1>
  <p>All headings, paragraphs, lists, blockquotes, code blocks, 
     and links are beautifully styled automatically.</p>
</article>
```

### `@tailwindcss/forms` — Consistent Form Styling

A minimal reset that makes form elements look consistent across browsers:

```js
// tailwind.config.js
plugins: [
  require('@tailwindcss/forms'),
]
```

### Line Clamp — Truncate Text

Truncate text after a specified number of lines (built-in from Tailwind v3.3+):

```html
<p class="line-clamp-3">
  This very long text will be truncated after three lines 
  with an ellipsis at the end...
</p>
```

### Aspect Ratio

Maintain consistent aspect ratios for images and videos (built-in from Tailwind v3.2+):

```html
<div class="aspect-video">
  <iframe src="..." class="w-full h-full"></iframe>
</div>

<img class="aspect-square object-cover rounded-lg" src="..." alt="...">
```

> [!TIP]
> The **Typography plugin** alone is worth using Tailwind for any content-heavy site. It handles all the nuanced typographic details (spacing, sizing, colours) that are painful to write by hand.

---

## Dark Mode

Tailwind supports dark mode via the `dark:` variant. Two strategies are available:

### Strategy 1 — Media Query (Automatic, Follows OS Setting)

```js
// tailwind.config.js (default behaviour)
module.exports = {
  darkMode: 'media',  // or omit — this is the default
}
```

```html
<body class="bg-white dark:bg-gray-900 text-black dark:text-white">
```

- ✅ No JavaScript needed — follows the user's OS setting
- ❌ Users can't toggle manually

### Strategy 2 — Class-Based (Manual Toggle)

```js
// tailwind.config.js
module.exports = {
  darkMode: 'class',
}
```

```html
<html class="dark">
  <body class="bg-white dark:bg-gray-900 text-black dark:text-white">
```

**JavaScript toggle:**

```js
const toggle = document.querySelector('#darkToggle');

toggle.addEventListener('click', () => {
  document.documentElement.classList.toggle('dark');
  
  // Save preference
  const isDark = document.documentElement.classList.contains('dark');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

// On page load — restore preference, or follow OS default
if (localStorage.theme === 'dark' || 
    (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
  document.documentElement.classList.add('dark');
}
```

### Styling for Dark Mode

Add `dark:` prefix to any utility:

```html
<div class="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 
            border dark:border-gray-700 rounded-lg p-6 shadow dark:shadow-gray-900/20">
  <h2 class="text-lg font-bold">Dark Mode Card</h2>
  <p class="text-gray-600 dark:text-gray-400">Content adapts to the theme.</p>
</div>
```

> [!IMPORTANT]
> When using class-based dark mode, you must add `dark:` variants to **every element** that should change — backgrounds, text, borders, shadows, etc. Missing a `dark:` variant often results in unreadable text (e.g., dark text on a dark background).

---

## Animations & Transitions

### Transitions

```html
<button class="bg-blue-500 text-white py-2 px-6 rounded-lg
               transition duration-300 ease-in-out
               hover:bg-blue-700 hover:scale-105">
  Hover Me
</button>
```

| Class | What It Does |
|-------|-------------|
| `transition` | Enables transition on common properties |
| `transition-colors` | Only colour transitions |
| `transition-transform` | Only transform transitions |
| `duration-300` | 300ms duration |
| `ease-in-out` | Smooth easing curve |

### Transforms

```html
<div class="hover:scale-110 hover:rotate-3 transition duration-300">
  Hover to scale and rotate
</div>
```

| Class | Effect |
|-------|--------|
| `scale-105` | Scale up 5% |
| `rotate-12` | Rotate 12 degrees |
| `translate-x-4` | Move right 1rem |
| `-translate-y-2` | Move up 0.5rem |

### Built-In Keyframe Animations

```html
<div class="animate-spin">🔄</div>           <!-- Loading spinner -->
<span class="animate-ping">🔴</span>         <!-- Notification pulse -->
<div class="animate-pulse">Loading...</div>   <!-- Skeleton loader -->
<div class="animate-bounce">⬇️</div>          <!-- Scroll indicator -->
```

### Custom Keyframes

```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      keyframes: {
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
      },
      animation: {
        wiggle: 'wiggle 1s ease-in-out infinite',
      },
    },
  },
};
```

```html
<div class="animate-wiggle">👋</div>
```

---

## Production Performance

### The JIT Engine

Tailwind's JIT compiler generates **only the classes you actually use** by scanning your template files:

```js
// tailwind.config.js
module.exports = {
  content: [
    './src/**/*.{html,js,jsx,ts,tsx}',
    './public/index.html',
  ],
};
```

### How It Works

1. JIT scans all files in the `content` array for Tailwind class names
2. It generates CSS for only those classes
3. Production builds are typically **3–10 KB** gzipped (vs hundreds of KB without purging)

### Important Gotcha — Dynamic Class Names

```js
// ❌ WON'T WORK — Tailwind can't detect dynamic class names
const color = 'blue';
element.className = `bg-${color}-500`;

// ✅ WORKS — use full class names
element.className = condition ? 'bg-blue-500' : 'bg-red-500';
```

> [!WARNING]
> Tailwind scans files as **plain text** — it can't evaluate JavaScript expressions. Always use complete, literal class names. If you need dynamic colours, list all possible classes in a comment or safelist them in the config.

---

## 🧪 Practice Labs

### Lab 1 — Dark Mode Toggle with `localStorage` (35 min)

1. Set up a Tailwind page (CDN or build) with `darkMode: 'class'`
2. Create a page with navbar, hero section, card grid, and footer
3. Style **every element** for both light and dark mode using `dark:` variants
4. Add a toggle button (☀️/🌙 icons) that toggles the `dark` class on `<html>`
5. Persist the user's choice in `localStorage`
6. On load, check `localStorage` → fall back to OS preference
7. **Bonus:** Animate the transition with `transition-colors duration-300` on `<body>`

### Lab 2 — Custom Accessible Modal (45 min)

1. Create a "Contact Us" button that opens a modal dialog
2. Style the modal completely with Tailwind:
   - Backdrop: `fixed inset-0 bg-black/50 backdrop-blur-sm`
   - Card: centred, rounded, shadow, padded
   - Close button in the top-right corner
3. Implement **accessible behaviour** with vanilla JavaScript:
   - Close on overlay click and Escape key
   - Focus trapping: Tab cycles only through modal elements
   - Prevent background scrolling (`overflow-hidden` on `<body>`)
4. Add entrance/exit transition: fade in + scale up
5. **Bonus:** Make the modal a reusable function: `openModal(contentHTML)`

### Lab 3 — Responsive Image Gallery (40 min)

1. Create a grid: `grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4`
2. Each image uses `aspect-square object-cover rounded-lg`
3. On hover, show an overlay with the image title (use `group-hover:opacity-100`)
4. Add hover zoom: `group-hover:scale-110 transition duration-300`
5. Use `line-clamp-1` for image captions
6. **Bonus:** Click an image to open it in a lightbox modal (combine with Lab 2)

---

## 📝 Assignment — E-Commerce Product Page

Build a fully interactive **E-Commerce Product Page** using Tailwind CSS:

### Required Sections

1. **Image Gallery** — Main product image + thumbnail strip below. Click a thumbnail to change the main image. Use `aspect-square` or `aspect-video` for consistent sizing
2. **Size & Colour Selectors** — Radio buttons styled as selectable pills/boxes. Selected state is visually distinct. Display selected options in real time
3. **Product Info** — Title, price (with discount styling), description, and "Add to Cart" button. The cart button should be **sticky on mobile** (`sticky bottom-0`) and normal on desktop
4. **Reviews Section** — 3–4 review cards with avatar, name, star rating, and comment. Use `line-clamp-3` for long reviews
5. **Related Products** — Horizontal scrollable carousel of 5–6 product cards using `overflow-x-auto snap-x snap-mandatory` with `snap-center` on each card
6. **Dark Mode Toggle** — Working class-based dark mode. All sections must have `dark:` styles
7. **Modal / Quick View** — Clicking a related product opens a modal with basic product info

### Technical Requirements

- All styling with Tailwind utilities (CDN or build)
- Include transitions for hover states, modal open/close, and dark mode
- Responsive across all breakpoints
- Accessible modal (closes on Escape, focus trapping)

**Submission:** Single HTML file (CDN) or project folder with build output. Include screenshots of both light and dark modes.

### Optional Bonus Assignments

1. **Wishlist with localStorage:** Add a "♥ Wishlist" toggle button on each product. Store wishlisted product IDs in `localStorage`. Show a "Wishlist" page/modal with saved products.
2. **Quantity Stepper:** Build a custom quantity input with `−` and `+` buttons styled as a connected input group. Disable `−` at 1 and `+` at 10. Update the total price dynamically.
3. **Performance Audit:** Set up the full Tailwind build toolchain (PostCSS + CLI). Build the production CSS and compare the file size to the CDN version. Write a short report (100 words) on the size difference and why.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Tailwind CSS — Dark Mode](https://tailwindcss.com/docs/dark-mode) | Official guide to both dark mode strategies with examples. |
| [Tailwind CSS — Animation](https://tailwindcss.com/docs/animation) | Built-in animations and how to add custom keyframes. |
| [Tailwind CSS — Typography Plugin](https://tailwindcss.com/docs/typography-plugin) | Beautiful prose styling for content-heavy pages. |
| [Headless UI](https://headlessui.com/) | Unstyled, accessible component primitives by the Tailwind team. |
| [DaisyUI](https://daisyui.com/) | Component library that adds semantic classes on top of Tailwind. |
| [Flowbite](https://flowbite.com/) | Interactive Tailwind components with JavaScript functionality. |
| [Tailwind CSS — Content Configuration](https://tailwindcss.com/docs/content-configuration) | How to configure the JIT engine for production performance. |

---

## 📌 Key Takeaways

- Use `@apply` to extract **repeated** component patterns — but don't over-abstract
- **Headless UI** = unstyled behaviour, **DaisyUI** = Bootstrap-like convenience, **Flowbite** = full interactive kit
- The **Typography plugin** instantly beautifies long-form content with the `prose` class
- **Dark mode** (class-based) lets users toggle themes; persist with `localStorage`
- Tailwind's animation utilities cover most micro-interactions; custom keyframes go in the config
- The **JIT engine** generates only used CSS — always configure `content` paths for tiny production builds
- Dynamic class names **don't work** — always use complete, literal class names
- 🎉 **Congratulations!** You've completed Module 3 — CSS Frameworks. You can now build professional UIs with both Bootstrap and Tailwind.

---

*Next Lecture: [Lecture 19 — TypeScript Fundamentals: Types, Interfaces & Compilation](./19%20-%20TypeScript%20Fundamentals%20—%20Types,%20Interfaces%20%26%20Compilation.md) — Module 4 begins!*