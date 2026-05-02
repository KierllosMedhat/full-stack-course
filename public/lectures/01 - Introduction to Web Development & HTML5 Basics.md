# Lecture 1: Introduction to Web Development & HTML5 Basics

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Understand how the internet works and what happens when you visit a website
- Distinguish between front-end, back-end, and full-stack development
- Set up your development environment (VS Code + browser DevTools)
- Write a complete HTML5 page using semantic elements
- Use basic HTML tags to structure content

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Internet & Web Fundamentals
- Front-end vs Back-end vs Full-stack vs DevOps
- Tooling: VS Code, Browsers, DevTools
- HTML5 Document Anatomy
- Semantic Elements
- Basic Tags

### Part 2 — Practice / Lab (90–120 min)

- Personal Profile Page (semantic HTML5)
- Inspect and Modify DOM with DevTools
- Simple Multi-section Resume Page

---

## How the Web Works — The Client-Server Model

Before we write any code, let's understand what actually happens when you type a website address into your browser and press Enter.

**In plain English:** Think of it like ordering food at a restaurant. You (the **client**) look at the menu and tell the waiter what you want. The waiter carries your order to the kitchen (the **server**), which prepares your food and sends it back through the waiter. In web development:

- **Client (Browser)** — Your web browser (Chrome, Firefox, Edge). It sends a request asking for a web page.
- **Server** — A computer somewhere in the world that stores the website's files. It receives your request and sends back the web page.
- **HTTP / HTTPS** — The "language" the client and server use to communicate. HTTP stands for **HyperText Transfer Protocol**. HTTPS is the secure (encrypted) version — look for the 🔒 icon in your browser's address bar.

### How a Request Works

1. You type `https://www.google.com` and press Enter
2. Your browser sends an **HTTP Request** to Google's server
3. The request includes:
   - **Method** — What action you want (e.g., `GET` means "give me this page")
   - **URL** — The address of what you want
   - **Headers** — Extra information (what browser you're using, what language you prefer, etc.)
4. Google's server processes the request and sends back an **HTTP Response** containing:
   - **Status code** — A number indicating success or failure (e.g., `200` = OK, `404` = Not Found)
   - **Headers** — Information about the response
   - **Body** — The actual content (HTML, CSS, JavaScript, images, etc.)

> [!TIP]
> Every website you visit follows this pattern. Later in this course, we'll build our own servers with ASP.NET Web API, and our own clients with Angular. For now, understanding this request/response cycle is the most important concept.

---

## Web Development Roles

Web development has different specialisations. Here's what each one focuses on:

| Role | Focus Area | What They Build |
|------|-----------|-----------------|
| **Front-End Developer** | HTML, CSS, JavaScript, UI frameworks | What users see and interact with |
| **Back-End Developer** | Server-side languages, databases, APIs | The behind-the-scenes logic and data storage |
| **Full-Stack Developer** | Both front and back end | Complete applications from start to finish |
| **DevOps Engineer** | Deployment, CI/CD, infrastructure | The systems that deliver code to users |

**This course prepares you as a Full-Stack Developer** — you'll learn how to build every layer of a web application.

> [!NOTE]
> A full-stack developer can build an entire application from scratch. By the end of this course, you'll be comfortable with each of these roles' tools and responsibilities.

---

## Essential Tools — Setting Up Your Environment

You only need three things to start building websites:

### 1. VS Code — Your Code Editor

**What is it?** A free, lightweight program where you write your code. Think of it like Microsoft Word, but for code.

- Download it from [https://code.visualstudio.com](https://code.visualstudio.com)
- Install the **Live Server** extension — this lets you see your web page update in real-time as you write code

**How to install Live Server:**
1. Open VS Code
2. Click the Extensions icon on the left sidebar (it looks like four squares)
3. Search for "Live Server" by Ritwick Dey
4. Click **Install**

### 2. A Modern Web Browser

Use **Google Chrome**, **Mozilla Firefox**, or **Microsoft Edge**. All of them include **Developer Tools** (DevTools) — a powerful set of tools built into the browser for inspecting and debugging web pages.

**How to open DevTools:** Press `F12` on any web page, or right-click anywhere and select "Inspect".

### 3. Git (Optional for Now)

Git is a **version control** system — it tracks changes to your code over time, like a "save history" for your project. We'll use it more later in the course.

> [!TIP]
> DevTools will be your best friend throughout this course. Get comfortable pressing `F12` and exploring — you can't break anything permanently. Any changes you make in DevTools are temporary and disappear when you refresh the page.

---

## HTML5 Document Structure

**What is HTML?** HTML stands for **HyperText Markup Language**. It's the standard language used to create the *structure* and *content* of web pages. HTML tells the browser **what** things are (headings, paragraphs, images, links), while CSS (which we'll learn next) tells the browser **how** things look.

Every HTML page follows the same basic skeleton:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document Title</title>
</head>
<body>
    <!-- Visible content goes here -->
</body>
</html>
```

Let's break down each part:

| Element | Purpose |
|---------|---------|
| `<!DOCTYPE html>` | Tells the browser "this is an HTML5 document" — always the first line |
| `<html lang="en">` | The root (outermost) element. The `lang` attribute tells screen readers and search engines the page is in English |
| `<head>` | Contains **metadata** — information *about* the page that users don't see directly (title, character encoding, links to CSS files) |
| `<meta charset="UTF-8">` | Sets the character encoding so the browser can display special characters correctly (like é, ñ, 中文) |
| `<meta name="viewport" ...>` | Makes the page display correctly on mobile devices |
| `<title>` | The text shown in the browser tab — also used by search engines |
| `<body>` | Everything the user actually sees on the page goes here |

> [!TIP]
> This is the skeleton of every web page you'll ever build. The `<title>` is important for two reasons: it shows up in the browser tab, and search engines use it to understand what your page is about (this is called **SEO** — Search Engine Optimisation).

---

## Semantic Elements in HTML5

**What does "semantic" mean?** A semantic element clearly describes its meaning to both the browser and the developer. Instead of using generic `<div>` tags for everything, HTML5 provides elements with meaningful names.

```html
<header>      <!-- Top section of a page (logo, navigation)     -->
<nav>         <!-- Navigation links                              -->
<main>        <!-- The primary content of the page               -->
<article>     <!-- A self-contained piece of content (blog post) -->
<section>     <!-- A thematic grouping of content                -->
<aside>       <!-- Sidebar or related content                    -->
<footer>      <!-- Bottom of the page (copyright, contact info)  -->
```

### Why Use Semantic Elements?

1. **Accessibility** — Screen readers (software used by visually impaired users) can understand the page structure and navigate it more easily
2. **SEO** — Search engines like Google can better understand what your page is about
3. **Maintainability** — Other developers (and future you) can read and understand your code more quickly

**Example — Non-semantic vs. Semantic:**

```html
<!-- ❌ Non-semantic: unclear what each section is for -->
<div>
    <div>Logo and Navigation</div>
    <div>Main content here</div>
    <div>Footer info</div>
</div>

<!-- ✅ Semantic: immediately clear what each section represents -->
<header>Logo and Navigation</header>
<main>Main content here</main>
<footer>Footer info</footer>
```

> [!NOTE]
> Whenever possible, replace generic `<div>` tags with semantic elements. In the lab, you'll build a profile page that uses all of these elements.

---

## Basic HTML Tags

These are your building blocks — the most common tags you'll use in every web page:

| Tag | Purpose | Example |
|-----|---------|---------|
| `<h1>` to `<h6>` | Headings (h1 is the largest, h6 is the smallest) | `<h1>Welcome</h1>` |
| `<p>` | Paragraph of text | `<p>This is a paragraph.</p>` |
| `<ul>`, `<ol>`, `<li>` | Lists — unordered (bullets) and ordered (numbers) | `<ul><li>Item</li></ul>` |
| `<a>` | Hyperlink — links to another page or section | `<a href="https://...">Click here</a>` |
| `<img>` | Image — displays a picture | `<img src="photo.jpg" alt="Description">` |
| `<div>` | Generic block container — used for grouping elements | `<div>Block content</div>` |
| `<span>` | Inline container — used for styling a piece of text | `<span>Highlighted text</span>` |

### Important Notes for Beginners

- **Always set the `alt` attribute on images.** This text describes the image for screen readers and appears if the image fails to load. It's an accessibility requirement.
- **Use only one `<h1>` per page.** Think of headings like a book outline: one title (`<h1>`), chapters (`<h2>`), sections within chapters (`<h3>`), and so on.
- **The `href` attribute in `<a>` tags** stands for "hypertext reference" — it's the URL the link points to.

> [!TIP]
> You don't need to memorise every HTML tag. Instead, learn how to look things up. **MDN Web Docs** (linked in the Resources section below) is the most reliable reference — bookmark it and use it often.

---

## 🧪 Practice Labs

### Lab 1 — Personal Profile Page (30 min)

Build a personal profile page using semantic HTML5 elements:

1. Create a new file called `profile.html` in VS Code
2. Start with the HTML5 skeleton (see "HTML5 Document Structure" above)
3. Use the following semantic elements:
   - `<header>` — Your name and a navigation bar
   - `<nav>` — Links to different sections of the page
   - `<main>` — Your main content
   - `<section>` — Separate sections for: photo & bio, skills list, contact links
   - `<footer>` — A copyright notice
4. Include: your name, a photo (use any image), a short bio paragraph, a skills list (`<ul>`), and contact links (`<a>`)
5. Open the file with Live Server and view it in your browser

### Lab 2 — Explore Browser DevTools (20 min)

1. Open your profile page in Chrome or Firefox
2. Press `F12` to open DevTools
3. In the **Elements** tab, try:
   - Click on any element to highlight it on the page
   - Double-click on text in the Elements panel to edit it live
   - Change the background colour by adding `style="background-color: yellow;"` to an element
4. Notice how your changes disappear when you refresh — DevTools changes are temporary

### Lab 3 — Multi-Section Resume Page (40 min)

Build a structured resume page with multiple sections:

1. Create a new file called `resume.html`
2. Include these sections using appropriate semantic elements and headings:
   - **Education** — Schools, degrees, graduation dates
   - **Experience** — Job titles, companies, descriptions
   - **Projects** — Project names and brief descriptions
3. Use headings (`<h2>`, `<h3>`), paragraphs (`<p>`), and lists (`<ul>` or `<ol>`)
4. Add internal links — link from a table of contents at the top to each section using anchor tags:
   ```html
   <!-- Table of contents link -->
   <a href="#education">Jump to Education</a>
   
   <!-- Target section -->
   <section id="education">
       <h2>Education</h2>
       <!-- content here -->
   </section>
   ```
5. **No CSS yet** — focus purely on clean, logical structure

> [!TIP]
> During Lab 2, experiment freely — you cannot break anything permanently. DevTools changes are temporary and reset when you refresh the page.

---

## 📝 Assignment — About Me Page

### Requirements

- Build a structured "About Me" page with **at least 5 semantic sections**
- Suggested sections: Header, Introduction, Skills, Hobbies, Contact
- Use appropriate heading hierarchy (`<h1>` for page title, `<h2>` for sections, `<h3>` for sub-sections)
- Include at least one image with an `alt` attribute
- Include at least one list (ordered or unordered)
- Include at least two links to external websites
- **Validate your HTML** using the [W3C Validator](https://validator.w3.org/) — fix all errors before submitting
- Submit the `index.html` file (plus any images) by next class

**Grading:** Structure, correct use of semantic tags, validation passes, and completeness.

### Optional Bonus Assignments

1. **Multi-Page Website:** Create a 3-page website (Home, About, Contact) with navigation links connecting all pages. Each page should use the same consistent structure.
2. **Accessibility Audit:** Use a screen reader (or the browser's built-in accessibility inspector in DevTools) to navigate your About Me page. Write down 3 things you would improve.
3. **Research & Write:** In your own words, write a short paragraph (3-5 sentences) explaining the difference between HTTP and HTTPS. Add it as a section to your About Me page.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [MDN Web Docs — HTML](https://developer.mozilla.org/en-US/docs/Web/HTML) | The most comprehensive and reliable HTML reference. Bookmark this — you'll use it throughout the entire course. |
| [W3C Markup Validation Service](https://validator.w3.org/) | Paste your HTML code here to check for syntax errors and fix them. |
| [freeCodeCamp — Responsive Web Design](https://www.freecodecamp.org/learn/2022/responsive-web-design/) | Free interactive lessons that reinforce the HTML concepts from this lecture. Complete the first 10 lessons. |
| [VS Code Download](https://code.visualstudio.com) | Download and install your code editor if you haven't already. |

---

## 📌 Key Takeaways

- The web is built on the **HTTP request-response cycle** — your browser sends a request, a server sends back a response
- **Front-end**, **back-end**, **full-stack**, and **DevOps** are the four main roles in web development
- Every HTML5 page has the same skeleton: `<!DOCTYPE html>`, `<html>`, `<head>`, `<body>`
- **Semantic elements** (`<header>`, `<nav>`, `<main>`, `<footer>`, etc.) make your code more accessible, SEO-friendly, and maintainable
- **DevTools** (press `F12`) are your debugging superpower — learn to use them early

---

*Next Lecture: [Lecture 2 — HTML5 Forms, Tables & Multimedia](./02%20-%20HTML5%20Forms,%20Tables%20%26%20Multimedia.md)*