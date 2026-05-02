# Lecture 8: CSS Animations, Transitions & Advanced Effects

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Create smooth state transitions with the `transition` property
- Define multi-step animations with `@keyframes`
- Use 2D and 3D transforms to move, scale, rotate, and flip elements
- Apply visual effects: box shadows, text shadows, and CSS gradients
- Optimise animations for 60fps performance
- Respect user accessibility preferences with `prefers-reduced-motion`

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Transitions: `transition-property`, `duration`, `timing-function`, `delay`
- Keyframes: `@keyframes`, `animation-name`, `duration`, `iteration-count`, `direction`
- Transforms: `translate`, `scale`, `rotate`, `skew`, `transform-origin`
- 3D Transforms: `perspective`, `transform-style`, `backface-visibility`
- Advanced Effects: `box-shadow`, `text-shadow`, `linear-gradient`, `radial-gradient`, `conic-gradient`
- Performance: `will-change`, compositor-only animations (`transform` & `opacity`)

### Part 2 — Practice / Lab (90–120 min)

- CSS-only animated loading spinner
- Hover-animated product cards with transforms
- CSS-only image slider/carousel

---

## CSS Transitions

**What is a transition?** A transition smoothly animates a property change over time instead of switching instantly. For example, instead of a button changing from blue to red immediately on hover, a transition makes it gradually fade from blue to red.

### Transition Properties

| Property | What It Does | Example Values |
|----------|-------------|----------------|
| `transition-property` | Which CSS property to animate | `background-color`, `transform`, `all` |
| `transition-duration` | How long the animation takes | `0.3s`, `200ms` |
| `transition-timing-function` | The speed curve of the animation | `ease`, `linear`, `ease-in-out` |
| `transition-delay` | Wait time before the transition starts | `0s`, `0.5s` |

### Basic Example

```css
.button {
  background-color: blue;
  color: white;
  transition: background-color 0.3s ease;  /* Shorthand */
}

.button:hover {
  background-color: red;    /* Smoothly transitions to red over 0.3 seconds */
}
```

### Multiple Transitions

```css
transition: background-color 0.3s ease, transform 0.2s ease-out;
```

### Timing Functions

| Function | Behaviour |
|----------|-----------|
| `ease` | Starts slow, speeds up, ends slow (default — good for most cases) |
| `linear` | Constant speed throughout |
| `ease-in` | Starts slow, ends fast |
| `ease-out` | Starts fast, ends slow |
| `ease-in-out` | Slow at both ends |
| `cubic-bezier(...)` | Custom curve — use [easings.net](https://easings.net/) for inspiration |

### What Can Be Transitioned?

Properties with **numeric intermediate states** can be transitioned: `opacity`, `transform`, `color`, `background-color`, `width`, `height`, `padding`, `margin`, `border-width`, etc.

**Cannot** be transitioned: `display`, `visibility` (can use `opacity` instead), `font-family`.

> [!TIP]
> Keep transition durations between **0.2s and 0.5s** for UI feedback. Anything shorter feels abrupt, anything longer feels sluggish. A duration of **0.3s** is the sweet spot for most hover effects.

---

## Keyframe Animations

**What are keyframe animations?** While transitions need a trigger (like `:hover`), keyframe animations can run **automatically** when the page loads, and they can have **multiple steps**.

### Defining Keyframes

**Two-step animation** (from → to):

```css
@keyframes slideIn {
  from {
    transform: translateX(-100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
```

**Multi-step animation** (using percentages):

```css
@keyframes pulse {
  0%   { transform: scale(1); }
  50%  { transform: scale(1.1); }
  100% { transform: scale(1); }
}
```

### Applying Animations

```css
.element {
  animation: slideIn 0.5s ease forwards;
  /* name  duration  timing  fill-mode */
}
```

### Animation Properties

| Property | What It Does | Common Values |
|----------|-------------|---------------|
| `animation-name` | Which `@keyframes` to use | `slideIn`, `pulse` |
| `animation-duration` | How long one cycle takes | `0.5s`, `2s` |
| `animation-timing-function` | Speed curve | `ease`, `linear` |
| `animation-delay` | Wait before starting | `0s`, `0.3s` |
| `animation-iteration-count` | How many times to repeat | `1`, `3`, `infinite` |
| `animation-direction` | Forward, reverse, or alternating | `normal`, `reverse`, `alternate` |
| `animation-fill-mode` | What style to keep when animation ends | `forwards` (keeps end state), `backwards`, `both` |

> [!NOTE]
> Use `animation-fill-mode: forwards` to keep the element at its final keyframe style after the animation ends. Without it, the element snaps back to its original state.

---

## 2D Transforms

Transforms change an element's **visual appearance** without affecting the layout around it — other elements don't move to make room.

| Transform Function | What It Does | Example |
|-------------------|-------------|---------|
| `translate(x, y)` | Moves the element | `translate(50px, 20px)` |
| `translateX(n)` / `translateY(n)` | Moves along one axis | `translateX(-100%)` |
| `scale(x, y)` | Resizes the element (1 = normal) | `scale(1.2)` — 20% larger |
| `rotate(angle)` | Rotates the element | `rotate(45deg)` |
| `skew(x-angle, y-angle)` | Shears/tilts the element | `skew(10deg)` |

### Combining Multiple Transforms

Transforms are **space-separated** (not comma-separated) and applied **right to left**:

```css
transform: translateX(100px) scale(1.2) rotate(45deg);
/* First rotates, then scales, then translates */
```

### `transform-origin`

Sets the point around which transforms are applied:

```css
transform-origin: top left;     /* Rotate from the top-left corner */
transform-origin: center;       /* Default — rotate from the center */
transform-origin: 50% 100%;     /* Bottom center */
```

### Common Hover Pattern

```css
.card {
  transition: transform 0.3s ease;
}

.card:hover {
  transform: scale(1.05);    /* Slight zoom on hover */
}
```

---

## 3D Transforms

3D transforms add depth and create effects like card flips and perspective rotations.

### Key Properties

| Property | What It Does |
|----------|-------------|
| `perspective` | Sets viewer distance from the element — larger values = less dramatic effect |
| `transform-style: preserve-3d` | Keeps child elements in 3D space (required for card flips) |
| `backface-visibility: hidden` | Hides the back of an element when rotated (required for card flips) |
| `rotateX()` / `rotateY()` | Rotates around the X (horizontal) or Y (vertical) axis |
| `translateZ()` | Moves toward/away from the viewer |

### Card Flip Pattern

```html
<div class="card-container">
  <div class="card">
    <div class="card__front">Front Content</div>
    <div class="card__back">Back Content</div>
  </div>
</div>
```

```css
.card-container {
  perspective: 600px;         /* Set perspective on parent */
  width: 300px;
  height: 200px;
}

.card {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;  /* Keep children in 3D */
  transition: transform 0.6s;
}

.card-container:hover .card {
  transform: rotateY(180deg);    /* Flip on hover */
}

.card__front, .card__back {
  position: absolute;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;   /* Hide back when facing away */
}

.card__back {
  transform: rotateY(180deg);    /* Pre-flip the back side */
}
```

> [!TIP]
> The card flip is a classic interactive pattern. The key is `backface-visibility: hidden` on both sides and `transform-style: preserve-3d` on the container. Without these, both sides show through each other.

---

## Advanced Effects — Shadows & Gradients

### Box Shadow

```css
box-shadow: <offset-x> <offset-y> <blur-radius> <spread-radius> <color>;
```

```css
/* Subtle shadow */
box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

/* Layered shadows for realistic depth */
box-shadow: 
  0 4px 6px rgba(0, 0, 0, 0.1),
  0 8px 15px rgba(0, 0, 0, 0.05);

/* Inner shadow */
box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.2);
```

### Text Shadow

```css
text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
```

### Gradients

Gradients create smooth colour transitions **without images**:

**Linear gradient:**

```css
background: linear-gradient(135deg, #667eea, #764ba2);
```

**Radial gradient:**

```css
background: radial-gradient(circle at center, #ffffff, #cccccc);
```

**Conic gradient:**

```css
background: conic-gradient(from 0deg, red, yellow, green, blue, red);
/* Creates a colour wheel effect */
```

> [!TIP]
> Layered box shadows create realistic, modern-looking depth. Gradients replace many image-based backgrounds. These techniques combined can create beautiful designs with zero image downloads.

---

## Performance — Keeping Animations Smooth

Smooth animations run at **60 frames per second** (fps). The browser's rendering process has three stages, and different CSS properties trigger different stages:

| Stage | Cost | Properties That Trigger It |
|-------|------|---------------------------|
| **Layout** | Expensive | `width`, `height`, `margin`, `padding`, `top`, `left` |
| **Paint** | Medium | `color`, `background-color`, `box-shadow`, `border` |
| **Composite** | Cheap ✅ | `transform`, `opacity` |

### Best Practice: Animate `transform` and `opacity`

These two properties are handled by the GPU (graphics card), making them fast and smooth:

```css
/* ❌ Slow — triggers layout recalculation */
.bad {
  transition: width 0.3s;
}

/* ✅ Fast — compositor only, GPU-accelerated */
.good {
  transition: transform 0.3s;
}
```

### The `will-change` Property

Hints the browser to prepare for an animation (allocates GPU memory):

```css
.animated-element {
  will-change: transform, opacity;
}
```

> [!WARNING]
> Don't add `will-change` to everything — it consumes memory. Only use it on elements that **actually animate**, and preferably add it just before the animation starts (e.g., on hover of a parent).

### Accessibility: `prefers-reduced-motion`

Some users experience motion sickness from animations. Always include this media query:

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

This effectively disables all animations and transitions for users who have requested reduced motion in their operating system settings.

---

## Common Animation Patterns

### Hover Micro-Interaction (Button)

```css
.btn {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.btn:active {
  transform: translateY(0);   /* "Press down" effect on click */
}
```

### Loading Spinner

```css
.spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3498db;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
```

### Fade-In on Load

```css
.fade-in {
  opacity: 0;
  transform: translateY(20px);
  animation: fadeIn 0.6s ease forwards;
}

@keyframes fadeIn {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

---

## 🧪 Practice Labs

### Lab 1 — CSS-Only Animated Loading Spinners (30 min)

Build **three different loading animations** using only CSS:

1. **Classic spinner:** A circle with one coloured border segment that rotates infinitely
2. **Bouncing dots:** Three dots that bounce with staggered `animation-delay`:
   ```css
   .dot:nth-child(1) { animation-delay: 0s; }
   .dot:nth-child(2) { animation-delay: 0.2s; }
   .dot:nth-child(3) { animation-delay: 0.4s; }
   ```
3. **Pulsing ring:** A circle that expands and fades out repeatedly
4. Display all three on a single page with labels

### Lab 2 — Hover-Animated Product Cards (40 min)

Design 3 product cards with rich hover animations:

1. **Card hover effects:**
   - Scale the card slightly: `transform: scale(1.03)`
   - Deepen the shadow on hover
   - Apply a gradient overlay on the image
2. **Image zoom inside card:**
   ```css
   .card__image-wrapper {
     overflow: hidden;
   }
   .card__image {
     transition: transform 0.3s ease;
   }
   .card:hover .card__image {
     transform: scale(1.1);
   }
   ```
3. **Button animation:** Colour change and lift on hover
4. **3D card flip (bonus):** One card flips to show "More Details" on the back using `rotateY(180deg)`
5. Ensure all animations use `transform` and `opacity` for performance

### Lab 3 — CSS-Only Image Slider (40 min)

Create a horizontal image carousel controlled entirely with CSS:

1. Use radio buttons (`<input type="radio">`) to select slides
2. Each radio button corresponds to a navigation dot
3. The slide track moves using `transform: translateX(...)` based on which radio is `:checked`:
   ```css
   #slide1:checked ~ .slider-track { transform: translateX(0); }
   #slide2:checked ~ .slider-track { transform: translateX(-100%); }
   #slide3:checked ~ .slider-track { transform: translateX(-200%); }
   ```
4. Animate the sliding with `transition: transform 0.5s ease;`
5. Style the navigation dots to highlight the active slide

---

## 📝 Assignment — Animated Landing Page

Build an **Animated Landing Page** that demonstrates CSS animations and effects:

### Required Sections

1. **Hero Section with Parallax Effect:**
   - Full-screen background image with `background-attachment: fixed`
   - Overlay text that fades in and slides up on page load using `@keyframes`
   - A gradient overlay on the background image

2. **Interactive Buttons & Cards:**
   - Buttons that lift on hover (`translateY(-2px)`) with shadow increase
   - Feature cards that scale slightly and shadow deepens on hover
   - At least one card with a 3D flip effect

3. **CSS-Only Animation:**
   - Include at least one infinite animation (floating shape, pulsing icon, or spinner)

4. **Loading Section:**
   - Add a loading spinner or skeleton loading state

### Technical Requirements

- No JavaScript required (add it later if you want scroll-triggered animations)
- Mobile-first responsive layout
- All animations primarily use `transform` and `opacity` for performance
- Include `prefers-reduced-motion` media query
- Valid HTML and CSS

**Submission:** HTML file with linked CSS. Include comments explaining your animation choices.

### Optional Bonus Assignments

1. **CSS-Only Accordion:** Build an FAQ accordion using the `:checked` pseudo-class on radio buttons or checkboxes. Each section smoothly opens/closes with `max-height` and `transition`.
2. **Animated Gradient Background:** Create a background that slowly shifts through multiple colours using `@keyframes` and `background-size: 400%`:
   ```css
   @keyframes gradientShift {
     0% { background-position: 0% 50%; }
     50% { background-position: 100% 50%; }
     100% { background-position: 0% 50%; }
   }
   ```
3. **Typewriter Effect:** Create a heading that types itself out letter by letter using `@keyframes` with `width` from 0 to 100%, `steps()` timing function, and a blinking cursor using `border-right` animation.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [MDN — Using CSS Animations](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_animations/Using_CSS_animations) | Official guide with interactive examples for keyframe animations. |
| [MDN — Using CSS Transitions](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_transitions/Using_CSS_transitions) | Complete reference for transition properties and usage. |
| [Animate.css](https://animate.style/) | A library of ready-made CSS animations — great for learning how effects are built (read the source code!). |
| [Easings.net](https://easings.net/) | Visual cheat sheet of timing functions — find the perfect animation curve. |
| [Keyframes.app](https://keyframes.app/) | Visual animation builder — create `@keyframes` by dragging keyframe points. |

---

## 📌 Key Takeaways

- **Transitions** smooth state changes (hover, focus) — use `transition: property duration timing-function`
- **Keyframe animations** define multi-step, automatic animations — use `@keyframes` + `animation`
- **Transforms** (`translate`, `scale`, `rotate`) change visual appearance without affecting layout
- **3D transforms** with `perspective` and `backface-visibility` enable card flips and depth effects
- **Shadows and gradients** add depth and visual richness without images
- **Performance:** Animate `transform` and `opacity` for smooth 60fps — avoid animating `width`, `height`, `margin`
- **Always** include `prefers-reduced-motion` to respect users who are sensitive to motion
- 🎉 **Congratulations!** You've completed Module 1 — HTML5 & CSS3. You now have a solid foundation for building beautiful, responsive, animated web pages.

---

*Next Lecture: [Lecture 9 — JavaScript Basics: Syntax, Types & Control Flow](./09%20-%20JavaScript%20Basics%20—%20Syntax,%20Types%20%26%20Control%20Flow.md) — Module 2 begins!*
