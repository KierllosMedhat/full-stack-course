# Lecture 2: HTML5 Forms, Tables & Multimedia

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Build HTML forms with a variety of input types
- Use HTML5's built-in form validation (no JavaScript needed)
- Create accessible forms with proper labels and ARIA attributes
- Structure data using HTML tables with proper semantic markup
- Embed audio, video, and external content in web pages

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Form architecture & essential elements
- Expanded input types (HTML5)
- Built-in validation techniques
- Accessibility best practices
- Table markup & responsive strategies
- Audio, video & embedding

### Part 2 — Practice / Lab (90–120 min)

- Build a job application form (10+ field types)
- Create a data comparison table with merged cells
- Style file uploads & range sliders

---

## Form Architecture

**What is a form?** A form is how users send data to your website — think login pages, search bars, contact forms, and checkout pages. Every time you type your email and password to log in, you're using a form.

The `<form>` element wraps all the input controls (text fields, buttons, dropdowns, etc.):

```html
<form action="/submit" method="post">
  <!-- form controls go here -->
</form>
```

The two key attributes on `<form>`:

| Attribute | What It Does | Example |
|-----------|-------------|---------|
| `action` | The URL where the form data is sent when submitted | `action="/submit"` |
| `method` | **How** the data is sent: `GET` (data visible in the URL) or `POST` (data hidden in the request body) | `method="post"` |

> [!NOTE]
> Use `POST` for sensitive data (passwords, personal info) and `GET` for non-sensitive data (search queries). `GET` puts the data in the URL (e.g., `google.com/search?q=cats`), while `POST` hides it in the request body.

### Core Form Elements

| Element | Purpose | Example |
|---------|---------|---------|
| `<label>` | A text caption for an input field — clicking the label focuses the input | `<label for="email">Email:</label>` |
| `<input>` | Collects a single value from the user | `<input type="text" id="name">` |
| `<select>` | A dropdown list of options | `<select><option>Choice</option></select>` |
| `<textarea>` | A multi-line text box (for longer text like messages or bios) | `<textarea rows="4"></textarea>` |
| `<button>` | A clickable button — can submit, reset, or trigger custom actions | `<button type="submit">Send</button>` |

### Connecting Labels to Inputs (Critical!)

Always connect every `<label>` to its `<input>` using the `for` and `id` attributes:

```html
<!-- Method 1: for/id pairing (recommended) -->
<label for="email">Email:</label>
<input type="email" id="email" name="email">

<!-- Method 2: Wrapping the input inside the label -->
<label>
  Email:
  <input type="email" name="email">
</label>
```

> [!WARNING]
> Forms without labels are a major **accessibility failure**. Screen readers (used by visually impaired users) need the `for`-`id` pairing to announce what each input field is for. We'll enforce this in all labs and assignments.

---

## HTML5 Input Types

HTML5 introduced specialised input types that automatically show the right keyboard on mobile devices and offer built-in validation — no JavaScript required!

| Type | What It Does | Mobile Benefit |
|------|-------------|----------------|
| `text` | Default single-line text input | Standard keyboard |
| `email` | Validates that the input looks like an email address | Shows `@` key on mobile keyboard |
| `password` | Masks the characters as dots (●●●●) | Standard keyboard |
| `number` | Only accepts numbers, shows +/- buttons | Numeric keyboard |
| `tel` | For phone numbers | Phone dial pad on mobile |
| `date` | Shows a native date picker | Calendar picker |
| `color` | Shows a native colour picker | Colour selection popup |
| `range` | A slider (e.g., volume control) | Draggable slider |
| `file` | Opens a file selection dialog | File browser |
| `url` | Validates that the input looks like a web address | Keyboard with `.com` key |

**In plain English:** Always use the most specific input type possible. If you're asking for an email, use `type="email"` instead of `type="text"`. The browser will automatically validate the format and show the right keyboard on phones.

---

## More Input Elements

### Dropdown Lists with `<select>`

```html
<label for="country">Country:</label>
<select id="country" name="country">
  <option value="">-- Please choose --</option>
  <option value="us">United States</option>
  <option value="uk">United Kingdom</option>
  <option value="eg">Egypt</option>
</select>
```

> [!TIP]
> Always include a default placeholder option (like "-- Please choose --") with an empty value. This guides users to make an active selection rather than accidentally submitting the first option.

### Multi-Line Text with `<textarea>`

```html
<label for="bio">Bio:</label>
<textarea id="bio" name="bio" rows="4" cols="50"></textarea>
```

- `rows` sets the visible height (number of text lines)
- `cols` sets the visible width (number of characters)

### Button Types

| Type | Behaviour |
|------|-----------|
| `type="submit"` | Triggers form submission (this is the **default** inside a `<form>`) |
| `type="reset"` | Clears all fields back to their default values (rarely used) |
| `type="button"` | Does nothing by default — used with JavaScript for custom actions |

---

## HTML5 Form Validation

One of the best features of HTML5 is **built-in form validation** — the browser checks the user's input automatically, with no JavaScript required!

### Validation Attributes

| Attribute | What It Does | Example |
|-----------|-------------|---------|
| `required` | Field must be filled in before the form can be submitted | `<input type="text" required>` |
| `pattern` | Must match a regular expression (a text pattern) | `<input pattern="[A-Za-z]{3}">` |
| `min` / `max` | Sets minimum and maximum values for numbers/dates | `<input type="number" min="0" max="120">` |
| `minlength` / `maxlength` | Sets minimum and maximum character count | `<input minlength="3" maxlength="20">` |

### Example: Validated Form Fields

```html
<!-- Username: required, 3-20 characters -->
<input type="text" name="username" required minlength="3" maxlength="20">

<!-- Age: must be between 0 and 120 -->
<input type="number" name="age" min="0" max="120">

<!-- ZIP Code: must be exactly 5 digits -->
<input type="text" name="zip" pattern="\d{5}" title="5-digit ZIP code">
```

The `title` attribute provides a hint message that appears when validation fails.

### CSS Pseudo-Classes for Validation Styling

You can style valid and invalid fields with CSS (we'll learn CSS in the next lecture):

- `:valid` — Matches inputs that pass validation
- `:invalid` — Matches inputs that fail validation
- `:required` — Matches inputs with the `required` attribute

> [!IMPORTANT]
> HTML5 validation is a great **first line of defence**, but never rely on it alone. Users can bypass client-side validation by disabling JavaScript or editing the HTML. Later in this course, we'll add **server-side validation** with ASP.NET to ensure data integrity.

---

## Accessible Forms

**What is accessibility (a11y)?** Accessibility means making your website usable by everyone, including people with disabilities — visual impairments, motor difficulties, hearing loss, etc. "a11y" is a common abbreviation (a + 11 letters + y).

### Grouping Related Fields with `<fieldset>` and `<legend>`

```html
<fieldset>
  <legend>Contact Information</legend>
  
  <label for="email">Email:</label>
  <input type="email" id="email" name="email">
  
  <label for="phone">Phone:</label>
  <input type="tel" id="phone" name="phone">
</fieldset>
```

The `<fieldset>` draws a border around the group, and `<legend>` gives it a title. Screen readers announce the legend before each field inside the group.

### ARIA Attributes

When visual labels aren't enough, ARIA (Accessible Rich Internet Applications) attributes provide extra information to screen readers:

| Attribute | Purpose | Example |
|-----------|---------|---------|
| `aria-label` | Provides an invisible label for an element | `<button aria-label="Close dialog">X</button>` |
| `aria-labelledby` | Points to another element that serves as the label | `<input aria-labelledby="title-heading">` |
| `aria-describedby` | Links to error or help text | `<input aria-describedby="email-error">` |

### Associating Error Messages

```html
<label for="email">Email:</label>
<input type="email" id="email" aria-describedby="email-error">
<span id="email-error" style="color: red;">Please enter a valid email address.</span>
```

> [!TIP]
> Screen readers will ignore purely visual error messages (like red text). Use `aria-describedby` to connect the error text to the input field — this ensures all users are informed of errors.

---

## HTML Tables

**What are tables for?** Tables display data in rows and columns — like a spreadsheet. They should **only** be used for tabular data (pricing charts, schedules, statistics), **never** for page layout.

```html
<table>
  <thead>
    <tr>
      <th>Name</th>
      <th>Price</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Apple</td>
      <td>$1.00</td>
    </tr>
    <tr>
      <td>Banana</td>
      <td>$0.50</td>
    </tr>
  </tbody>
  <tfoot>
    <tr>
      <td colspan="2">Total items: 2</td>
    </tr>
  </tfoot>
</table>
```

### Table Structure

| Element | Purpose |
|---------|---------|
| `<table>` | The table container |
| `<thead>` | Table header section — contains column titles |
| `<tbody>` | Table body — contains the data rows |
| `<tfoot>` | Table footer — contains summary/total rows |
| `<tr>` | Table row |
| `<th>` | Header cell — bold by default, use `scope="col"` or `scope="row"` for accessibility |
| `<td>` | Data cell |
| `colspan` | Merge cells across multiple columns (e.g., `colspan="2"` spans 2 columns) |
| `rowspan` | Merge cells across multiple rows |

> [!TIP]
> Always use `<th>` for header cells instead of `<td>`. The `scope` attribute helps screen readers interpret the table correctly — use `scope="col"` for column headers and `scope="row"` for row headers.

---

## Responsive Tables

Tables don't naturally adjust to small screens — a wide table on a phone will overflow off the screen. The simplest fix is a **horizontal scroll wrapper**:

```html
<div style="overflow-x: auto;">
  <table>
    <!-- your table content -->
  </table>
</div>
```

```css
/* Or using a CSS class (preferred) */
.table-container {
  overflow-x: auto;
}
```

This allows users to swipe horizontally to see all columns, while keeping the table structure intact.

---

## Multimedia — Audio & Video

HTML5 provides **native** audio and video playback — no plugins required (the old days of Flash are gone!).

### Audio

```html
<audio controls>
  <source src="sound.mp3" type="audio/mpeg">
  <source src="sound.ogg" type="audio/ogg">
  Your browser does not support the audio element.
</audio>
```

### Video

```html
<video controls width="640" poster="preview.jpg">
  <source src="movie.mp4" type="video/mp4">
  <source src="movie.webm" type="video/webm">
  <track src="subtitles.vtt" kind="subtitles" srclang="en" label="English">
</video>
```

### Key Attributes

| Attribute | What It Does |
|-----------|-------------|
| `controls` | Shows play/pause, volume, and progress controls |
| `autoplay` | Starts playing automatically (most browsers block this unless `muted` is also set) |
| `loop` | Repeats the media when it finishes |
| `muted` | Starts muted |
| `poster` | (Video only) Shows a preview image before the video plays |
| `<track>` | Adds subtitles/captions — an accessibility and legal requirement for public content |

> [!NOTE]
> Always provide multiple `<source>` formats for browser compatibility. Captions via `<track>` are not optional for public-facing content — they're an accessibility requirement and a legal obligation in many regions.

---

## Embedding External Content

The `<iframe>` element embeds another web page inside your page — commonly used for Google Maps, YouTube videos, and social media posts:

```html
<iframe 
  src="https://www.google.com/maps/embed?..." 
  width="600" 
  height="450" 
  style="border:0;" 
  allowfullscreen="" 
  loading="lazy">
</iframe>
```

| Attribute | Purpose |
|-----------|---------|
| `src` | The URL of the content to embed |
| `allowfullscreen` | Allows the embedded content to go fullscreen |
| `loading="lazy"` | Only loads the iframe when it scrolls into view (improves page speed) |
| `sandbox` | Restricts what the iframe can do — use for security when embedding unknown content |

> [!WARNING]
> Iframes can be a security risk. Always use the `sandbox` attribute when embedding content you don't fully control. For trusted sources like Google Maps or YouTube, just paste their provided embed code.

---

## 🧪 Practice Labs

### Lab 1 — Job Application Form (45 min)

Build a complete job application form with at least **15 fields** using **10+ different input types**:

1. Create a new file called `job-application.html`
2. Include these fields (use the specified input types):
   - Full Name (`text`), Email (`email`), Phone (`tel`)
   - Date of Birth (`date`), Password for account creation (`password`)
   - Position Applied For (`select` dropdown)
   - Cover Letter (`textarea`)
   - Expected Salary (`number`)
   - Availability in days per week (`range` with `min="1"` and `max="7"`)
   - Profile Photo (`file`)
   - Skills — at least 3 checkboxes (`checkbox`)
   - Experience Level — radio buttons (`radio`)
3. Group related fields using `<fieldset>` and `<legend>` (e.g., "Personal Info", "Job Details")
4. Add `required` to essential fields
5. Add a `pattern` attribute for the phone number field

### Lab 2 — Data Comparison Table (30 min)

Create a pricing or feature comparison table:

1. Create a table with **3 or more columns** comparing products/plans
2. Use `<thead>`, `<tbody>`, and `<tfoot>` properly
3. Use `colspan` to create category headers that span multiple columns
4. Add `scope="col"` to all column header `<th>` elements
5. Wrap the table in a scrollable container: `<div style="overflow-x: auto;">`

### Lab 3 — Custom File Upload & Range Styling (15 min)

1. Style the file input — hide the default button and create a custom-looking one with CSS (just the visual appearance — no JavaScript yet)
2. Customise the range slider using the CSS `accent-color` property:
   ```css
   input[type="range"] {
     accent-color: #3498db;
   }
   ```

> [!TIP]
> Lab 1 is the main exercise — really push yourself to use the full range of input types. For Lab 2, remember `colspan` for grouping columns under a shared category heading.

---

## 📝 Assignment — Event Registration Form

Build a complete **Event Registration** form page:

### Requirements

1. **Form fields:**
   - Name, email, phone (with appropriate input types)
   - Event date (`date`)
   - Number of tickets (`number` with `min="1"` and `max="10"`)
   - Meal preference (radio buttons: Vegetarian, Vegan, Standard)
   - Special requests (`textarea`)
   - Promo code (`text` with a `pattern` attribute for format validation)

2. **Validation:**
   - Use HTML5 built-in validation: `required`, `type`, `pattern`, `min`, `max`
   - Pair each invalid field with a visible error message using `aria-describedby`

3. **Pricing table:**
   - Add a responsive table showing ticket tiers: Basic, Premium, VIP
   - Include columns for: tier name, price, features included
   - Use `<thead>`, `<tbody>`, and `<tfoot>` correctly

4. **Final checks:**
   - Validate your HTML with the [W3C Validator](https://validator.w3.org/)
   - Ensure all labels are connected to their inputs via `for`/`id`

**Submission:** Single HTML file with embedded CSS (which we'll review in the next lecture).

### Optional Bonus Assignments

1. **Multimedia Page:** Create a page that embeds a YouTube video, a Google Maps location, and an audio player. Use `loading="lazy"` on the iframes and provide captions for the video.
2. **Survey Form:** Build a 10-question survey form using at least 7 different input types. Add a progress bar using `<progress>` or a custom solution.
3. **Accessible Form Audit:** Review your Event Registration form with your browser's accessibility inspector (in DevTools, look for the "Accessibility" tab). Fix any issues it reports and document what you changed.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [MDN Web Docs — HTML Forms](https://developer.mozilla.org/en-US/docs/Learn/Forms) | Comprehensive guide covering every form element and attribute. Start here for reference. |
| [HTML5 Pattern Library](https://html5pattern.com/) | A collection of ready-to-use `pattern` regex values for common validation needs (phone numbers, postal codes, etc.). |
| [W3C Markup Validator](https://validator.w3.org/) | Check your HTML for errors — validates both document structure and table markup. |
| [WebAIM — Creating Accessible Forms](https://webaim.org/techniques/forms/) | Practical guide to making forms usable by everyone, including screen reader users. |
| [MDN — `<video>` Element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/video) | Complete reference for embedding video, including all attributes and browser support. |

---

## 📌 Key Takeaways

- Always pair `<label>` with inputs using `for`/`id` — this is non-negotiable for accessibility
- Choose the most specific input `type` for better user experience (especially on mobile)
- HTML5 validation (`required`, `pattern`, `min/max`) is a great first line of defence — but always add server-side validation later
- Keep accessibility in mind from the start — use `<fieldset>`, `<legend>`, and ARIA attributes
- Tables are for **data**, not layout — always use `<thead>`, `<tbody>`, and `scope` on headers
- Multimedia needs multiple `<source>` formats and `<track>` captions for accessibility

---

*Next Lecture: [Lecture 3 — CSS3 Fundamentals & Selectors](./03%20-%20CSS3%20Fundamentals%20%26%20Selectors.md)*