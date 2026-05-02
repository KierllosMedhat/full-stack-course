# Lecture 11: DOM Manipulation & Events

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Understand the Document Object Model (DOM) as a tree of nodes
- Select elements using `querySelector` and `querySelectorAll`
- Traverse the DOM tree (parents, children, siblings)
- Create, modify, and remove elements dynamically
- Manage CSS classes with `classList` and store data with `dataset`
- Handle user interactions with `addEventListener` and the event object
- Use event delegation for dynamic content
- Prevent default browser behaviour and control event propagation

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- The DOM tree: nodes, elements, text
- Selectors: `getElementById`, `querySelector`, `querySelectorAll`
- Traversing: `parentElement`, `children`, `closest`, `matches`
- Modifying content: `textContent`, `innerHTML`, `createElement`
- Attributes, classes (`classList`), data attributes (`dataset`)
- Event handling: `addEventListener`, the event object, `preventDefault()`, `stopPropagation()`
- Event delegation pattern
- Common events: `click`, `submit`, `input`, `change`, `keydown`, `scroll`

### Part 2 — Practice / Lab (90–120 min)

- Dynamic FAQ accordion with event delegation
- Real-time character counter for a textarea
- Shopping cart that updates totals dynamically

---

## The Document Object Model (DOM)

**What is the DOM?** The DOM is the browser's representation of your HTML page as a **tree of objects**. Every HTML element becomes a "node" in this tree, and JavaScript can read, modify, add, or remove any node.

**In plain English:** Think of the DOM as a living, interactive version of your HTML. Your HTML file is the blueprint; the DOM is the actual building. JavaScript lets you walk through the building, repaint walls, add rooms, or tear down sections — in real time.

### Node Types

| Type | Example | What It Is |
|------|---------|-----------|
| Document node | `document` | The entry point — the entire page |
| Element node | `<div>`, `<p>`, `<h1>` | An HTML tag |
| Text node | `"Hello"` | The text inside an element |
| Comment node | `<!-- comment -->` | An HTML comment |

### DOM Tree Example

```html
<html>
  <body>
    <h1>Hello</h1>
    <p>World</p>
  </body>
</html>
```

Tree: `document` → `<html>` → `<body>` → `<h1>` (text: "Hello"), `<p>` (text: "World")

> [!TIP]
> Open DevTools (F12) → Elements tab to see the DOM tree live. Click any element to highlight it on the page. The DOM is interactive — changes you make in JavaScript appear immediately.

---

## Selecting Elements

**How do you tell JavaScript which element to work with?** You select it using these methods:

| Method | Returns | Example |
|--------|---------|---------|
| `document.getElementById('id')` | Single element or `null` | `getElementById('header')` |
| `document.querySelector('.class')` | **First** matching element or `null` | `querySelector('.card')` |
| `document.querySelectorAll('div')` | **All** matching elements (NodeList) | `querySelectorAll('.card')` |

### Recommended: `querySelector` and `querySelectorAll`

These accept **any CSS selector** — the same selectors you learned in Lecture 3:

```js
// Select by ID
const header = document.querySelector('#header');

// Select by class
const allCards = document.querySelectorAll('.card');

// Select by complex selector
const firstButton = document.querySelector('nav > button.primary');
```

### Iterating Over Results

`querySelectorAll` returns a **NodeList** — you can loop over it with `forEach` or `for...of`:

```js
const cards = document.querySelectorAll('.card');

cards.forEach(card => {
  console.log(card.textContent);
});
```

> [!NOTE]
> `querySelectorAll` returns a **static** snapshot — if you add or remove elements later, the NodeList doesn't update. This is usually what you want. The older `getElementsByClassName` returns a "live" collection that auto-updates, which can cause confusing bugs.

---

## Traversing the DOM

Once you've selected an element, you can navigate to related elements:

### Moving Up (to Parents)

```js
element.parentElement;           // Direct parent
element.closest('.container');   // Nearest ancestor matching selector (including self)
```

### Moving Down (to Children)

```js
element.children;               // HTMLCollection of child elements
element.firstElementChild;      // First child element
element.lastElementChild;       // Last child element
```

### Moving Sideways (to Siblings)

```js
element.nextElementSibling;     // Next sibling element
element.previousElementSibling; // Previous sibling element
```

### Checking an Element

```js
element.matches('.active');     // Does this element match a CSS selector? (true/false)
```

> [!TIP]
> `closest()` is extremely useful for event delegation (covered later). It searches upward through the DOM tree and returns the first ancestor that matches your CSS selector — or `null` if none matches.

---

## Modifying Content

### Setting Text

```js
// textContent — sets raw text (HTML tags are NOT parsed, just displayed as text)
element.textContent = '<b>Hello</b>';  // Shows: "<b>Hello</b>" literally

// innerHTML — parses HTML tags (renders them)
element.innerHTML = '<strong>Hello</strong>';  // Shows: Hello (bold)
```

> [!WARNING]
> **Never use `innerHTML` with user input** — it creates a security vulnerability called **XSS (Cross-Site Scripting)**. If a user types `<script>alert('hacked')</script>` and you inject it with `innerHTML`, the script runs! Always use `textContent` for user-provided data.

### Creating New Elements

```js
// 1. Create the element
const newItem = document.createElement('li');

// 2. Set its content and attributes
newItem.textContent = 'New task';
newItem.classList.add('task-item');

// 3. Add it to the page
document.querySelector('#task-list').appendChild(newItem);   // Add to end
document.querySelector('#task-list').prepend(newItem);       // Add to start
```

### Removing Elements

```js
element.remove();                    // Modern method — removes itself
parent.removeChild(element);         // Older method — removes a child
```

### Inserting at Specific Positions

```js
parent.insertBefore(newElement, referenceElement);  // Insert before a specific child

// Or use insertAdjacentHTML for HTML strings (in trusted contexts):
element.insertAdjacentHTML('beforeend', '<li>New item</li>');
```

---

## Attributes, Classes & Data Attributes

### Managing Attributes

```js
element.getAttribute('src');              // Read
element.setAttribute('src', 'photo.jpg'); // Set
element.removeAttribute('src');           // Remove
element.hasAttribute('src');              // Check (true/false)

// Shortcut for standard properties:
img.src = 'photo.jpg';
input.value = 'Hello';
input.disabled = true;
```

### Managing CSS Classes with `classList`

```js
element.classList.add('active');          // Add a class
element.classList.remove('active');       // Remove a class
element.classList.toggle('active');       // Add if missing, remove if present
element.classList.contains('active');     // Check if class exists (true/false)
element.classList.replace('old', 'new'); // Replace one class with another
```

### Data Attributes (`data-*`)

Store custom data on HTML elements:

```html
<div data-id="42" data-user-name="alice">...</div>
```

```js
element.dataset.id;         // "42"
element.dataset.userName;   // "alice" (camelCase in JS, hyphenated in HTML)
element.dataset.id = "99";  // Updates the data-id attribute
```

> [!TIP]
> `data-*` attributes are perfect for storing IDs, configuration, or state on elements. We'll use them extensively in the shopping cart lab to link DOM elements to our JavaScript data.

---

## Event Handling

**What is an event?** An event is something that happens in the browser — a user clicks a button, types in a field, scrolls the page, or submits a form. JavaScript lets you **listen** for events and run code in response.

### `addEventListener`

```js
const button = document.querySelector('#myButton');

button.addEventListener('click', function(event) {
  console.log('Button clicked!');
  console.log('Target:', event.target);  // The element that was clicked
});
```

### The Event Object

Every event handler receives an **event object** with useful properties:

| Property | What It Contains |
|----------|-----------------|
| `event.target` | The actual element that triggered the event |
| `event.currentTarget` | The element the listener is attached to |
| `event.type` | The event type (`"click"`, `"submit"`, etc.) |
| `event.key` | The key pressed (keyboard events) |
| `event.clientX` / `clientY` | Mouse coordinates |

### Removing Event Listeners

```js
// You must keep a reference to the function to remove it later
const handleClick = () => console.log('Clicked!');

button.addEventListener('click', handleClick);
button.removeEventListener('click', handleClick);  // Must be the exact same function reference
```

---

## `preventDefault()` and `stopPropagation()`

### `event.preventDefault()`

Stops the browser's **default action** for that event:

```js
// Prevent a form from submitting (so we can validate first)
form.addEventListener('submit', (e) => {
  e.preventDefault();
  // ... validate and submit via JavaScript
});

// Prevent a link from navigating
link.addEventListener('click', (e) => {
  e.preventDefault();
  // ... handle with custom logic
});
```

### `event.stopPropagation()`

Stops the event from **bubbling up** to parent elements:

```js
// Without stopPropagation, clicking the button would also trigger the card's click handler
button.addEventListener('click', (e) => {
  e.stopPropagation();
  // Only this handler runs, parent listeners don't see this click
});
```

> [!NOTE]
> **Event bubbling** means that when you click a button inside a card inside a page, the click event fires on the button first, then "bubbles up" to the card, then to the page. This is actually useful — it enables event delegation.

---

## Event Delegation

**The problem:** When you dynamically add new elements (like todo items), they don't have event listeners attached to them.

**The solution:** Instead of attaching listeners to each child, attach **one listener to the parent** and use `event.target` (or `closest()`) to determine which child was clicked.

```js
const todoList = document.querySelector('#todo-list');

// ONE listener on the parent handles ALL children — including future ones
todoList.addEventListener('click', (e) => {
  // Check if a delete button was clicked
  const deleteBtn = e.target.closest('.delete-btn');
  if (deleteBtn) {
    deleteBtn.closest('.todo-item').remove();
    return;
  }
  
  // Check if a checkbox was clicked
  const checkbox = e.target.closest('.toggle-checkbox');
  if (checkbox) {
    checkbox.closest('.todo-item').classList.toggle('completed');
  }
});
```

### Why Use Delegation?

1. **Memory efficient** — One listener instead of hundreds
2. **Works with dynamic content** — New items automatically work without attaching new listeners
3. **Cleaner code** — Centralised event handling logic

> [!IMPORTANT]
> **Always use `closest()`** instead of just checking `e.target`. If a button contains an icon (`<button><i class="icon"></i> Delete</button>`), clicking the icon sets `e.target` to the `<i>`, not the `<button>`. `closest('.delete-btn')` searches up the tree and finds the button correctly.

---

## Common Events Reference

| Event | Fires When | Use On |
|-------|-----------|--------|
| `click` | Mouse click or touch tap | Buttons, links, any element |
| `dblclick` | Double click | Elements needing double-click actions |
| `submit` | Form submitted | `<form>` element (not the button!) |
| `input` | Value changes **live** (every keystroke) | `<input>`, `<textarea>`, `<select>` |
| `change` | Value changes and user leaves the field | `<input>`, `<select>` |
| `keydown` | A key is pressed (repeats while held) | `document` for global shortcuts |
| `keyup` | A key is released | Keyboard interactions |
| `focus` / `blur` | Element gains / loses focus | Form inputs |
| `scroll` | Page or element is scrolled | `window`, scrollable containers |
| `resize` | Browser window is resized | `window` |

### `input` vs `change`

- **`input`** fires on **every keystroke** — perfect for live counters, live search, real-time validation
- **`change`** fires **once** when the user finishes editing and leaves the field — for final validation

### Keyboard Shortcuts

```js
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
  if (e.ctrlKey && e.key === 's') {
    e.preventDefault();   // Prevent browser's "Save Page" dialog
    saveDocument();
  }
});
```

---

## 🧪 Practice Labs

### Lab 1 — Dynamic FAQ Accordion (40 min)

1. Create HTML with 5+ FAQ items, each containing a question header and an answer paragraph
2. CSS: answers are hidden by default (`.answer { display: none; }`, `.answer.open { display: block; }`)
3. Use **event delegation** — attach ONE click listener to the parent container
4. Clicking a question toggles the `open` class on that item's answer
5. **Enhancement:** Only one answer open at a time — close all others when opening a new one
6. Add a smooth transition using `max-height` instead of `display`:
   ```css
   .answer { max-height: 0; overflow: hidden; transition: max-height 0.3s ease; }
   .answer.open { max-height: 500px; }
   ```

### Lab 2 — Real-Time Character Counter (30 min)

1. Create a `<textarea>` with `maxlength="200"`
2. Below it, display a counter: `"0 / 200 characters used"`
3. Listen for the `input` event on the textarea
4. On each keystroke, update the counter text using `textContent`
5. Change the counter colour to red when fewer than 20 characters remain
6. Change to green when the field is empty (reset state)

### Lab 3 — Shopping Cart Total Updater (50 min)

1. Create a list of products, each with a name, price, quantity `<input type="number">`, and "Add to Cart" button
2. Maintain a `cart` array in JavaScript (array of `{ id, name, price, quantity }` objects)
3. Use **event delegation** on the product list and cart area
4. When "Add to Cart" is clicked, add the product to the `cart` array and re-render the cart display
5. The cart display shows each item's name, quantity, subtotal, and a "Remove" button
6. When quantity changes or an item is removed, recalculate and display the total
7. Use `data-*` attributes to store product IDs on DOM elements
8. **Bonus:** Persist the cart to `localStorage` so it survives page refresh

---

## 📝 Assignment — Interactive Task Manager

Build a full **Interactive Task Manager** with these features:

### Core Requirements

1. **Add tasks:** Input field + button to create a new task item in the list
2. **Delete tasks:** Each task has a delete button. Use event delegation.
3. **Edit tasks:** Double-click (or edit button) to inline-edit the task title — replace text with an input, save on Enter or blur
4. **Mark complete:** Checkbox to toggle a `completed` class (strikethrough text)
5. **Priority:** Assign High / Medium / Low priority via a dropdown, displayed as a coloured badge
6. **Persistence:** Save all tasks to `localStorage` as JSON — load them on page refresh
7. **Empty state:** Show a "No tasks yet — add one above!" message when the list is empty

### Technical Requirements

- Use event delegation for the task list
- All DOM updates via JavaScript (`createElement`, `classList`) — avoid `innerHTML` with dynamic content
- Separate your task data (array of objects) from your rendering logic
- Handle edge cases: empty input, duplicate task names

**Submission:** Single HTML file with embedded CSS and JavaScript.

### Optional Bonus Assignments

1. **Drag-and-Drop Reordering:** Use the HTML5 Drag and Drop API (`dragstart`, `dragover`, `drop` events) to let users reorder tasks by dragging. Update the underlying data array to match the new order.
2. **Filter & Search:** Add buttons to filter tasks (All / Active / Completed) and a search input that filters tasks by title in real time (using the `input` event).
3. **Keyboard Navigation:** Add keyboard shortcuts: `Enter` in the input adds a task, `Delete` key removes the selected task, `Escape` cancels an edit. Highlight the currently selected task.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [JavaScript.info — DOM Nodes](https://javascript.info/dom-nodes) | Clear explanation of the DOM tree structure with interactive diagrams. |
| [JavaScript.info — Introduction to Events](https://javascript.info/events) | Comprehensive guide to event handling, bubbling, and delegation. |
| [JavaScript.info — Event Delegation](https://javascript.info/event-delegation) | In-depth tutorial on the delegation pattern with practical examples. |
| [MDN — Manipulating Documents](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Client-side_web_APIs/Manipulating_documents) | Official guide to DOM manipulation with step-by-step examples. |
| [MDN — Web Storage API (localStorage)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API) | How to save and retrieve data in the browser using `localStorage`. |

---

## 📌 Key Takeaways

- The DOM is a **live tree** of objects that JavaScript can read and modify in real time
- Use `querySelector` / `querySelectorAll` with CSS selectors to find elements
- `textContent` is safe for user input; `innerHTML` is dangerous with untrusted data (XSS risk)
- `classList` (`add`, `remove`, `toggle`, `contains`) is the clean way to manage CSS classes
- **Event delegation** — attach ONE listener to the parent, handle all children. Use `closest()` for reliable targeting
- Always `preventDefault()` on form submissions when handling them with JavaScript
- `input` event fires on every keystroke (live feedback); `change` fires when the user finishes editing

---

*Next Lecture: [Lecture 12 — Advanced JavaScript: Scope, Closures & `this`](./12%20-%20Advanced%20JavaScript%20—%20Scope,%20Closures%20%26%20this.md)*