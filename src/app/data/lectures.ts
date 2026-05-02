export interface LectureMetadata {
  id: number;
  title: string;
  filename: string;
  module: string;
  moduleColor: string;
  moduleIcon: string;
  duration: string;
}

export interface ModuleInfo {
  name: string;
  color: string;
  icon: string;
  lectureRange: string;
  description: string;
}

export const MODULES: ModuleInfo[] = [
  { name: 'HTML5', color: 'orange', icon: '🌐', lectureRange: '1–2', description: 'Web fundamentals, semantic HTML5, forms, tables & multimedia' },
  { name: 'CSS3', color: 'blue', icon: '🎨', lectureRange: '3–8', description: 'Selectors, layout, Flexbox, Grid, responsive design & animations' },
  { name: 'JavaScript', color: 'yellow', icon: '⚡', lectureRange: '9–14', description: 'Core JS, DOM, async patterns, ES6+ features & tooling' },
  { name: 'Bootstrap & Tailwind', color: 'purple', icon: '🧩', lectureRange: '15–18', description: 'Component frameworks, utility-first CSS & advanced patterns' },
  { name: 'TypeScript', color: 'cyan', icon: '🔷', lectureRange: '19–22', description: 'Static typing, generics, modules, decorators & modern tooling' },
  { name: 'Angular', color: 'red', icon: '🅰️', lectureRange: '23–32', description: 'Components, routing, services, forms, HTTP, Material & testing' },
  { name: 'C# & .NET', color: 'green', icon: '💻', lectureRange: '33–38', description: 'OOP, LINQ, EF Core, async patterns & advanced C#' },
  { name: 'ASP.NET Core', color: 'indigo', icon: '🚀', lectureRange: '39–48', description: 'Web API, auth, real-time, CQRS, testing, DevOps & capstone' },
];

export const LECTURES: LectureMetadata[] = [
  // Module 1: HTML5 (Lectures 1–2)
  { id: 1, title: 'Introduction to Web Development & HTML5 Basics', filename: '01 - Introduction to Web Development & HTML5 Basics.md', module: 'HTML5', moduleColor: 'orange', moduleIcon: '🌐', duration: '3 hours' },
  { id: 2, title: 'HTML5 Forms, Tables & Multimedia', filename: '02 - HTML5 Forms, Tables & Multimedia.md', module: 'HTML5', moduleColor: 'orange', moduleIcon: '🌐', duration: '3 hours' },

  // Module 2: CSS3 (Lectures 3–8)
  { id: 3, title: 'CSS3 Fundamentals & Selectors', filename: '03 - CSS3 Fundamentals & Selectors.md', module: 'CSS3', moduleColor: 'blue', moduleIcon: '🎨', duration: '3 hours' },
  { id: 4, title: 'CSS Layout — Positioning, Floats & Display', filename: '04 - CSS Layout — Positioning, Floats & Display.md', module: 'CSS3', moduleColor: 'blue', moduleIcon: '🎨', duration: '3 hours' },
  { id: 5, title: 'Modern Layout — Flexbox', filename: '05 - Modern Layout — Flexbox.md', module: 'CSS3', moduleColor: 'blue', moduleIcon: '🎨', duration: '3 hours' },
  { id: 6, title: 'Modern Layout — CSS Grid', filename: '06 - Modern Layout — CSS Grid.md', module: 'CSS3', moduleColor: 'blue', moduleIcon: '🎨', duration: '3 hours' },
  { id: 7, title: 'Responsive Web Design & Media Queries', filename: '07 - Responsive Web Design & Media Queries.md', module: 'CSS3', moduleColor: 'blue', moduleIcon: '🎨', duration: '3 hours' },
  { id: 8, title: 'CSS Animations, Transitions & Advanced Effects', filename: '08 - CSS Animations, Transitions & Advanced Effects.md', module: 'CSS3', moduleColor: 'blue', moduleIcon: '🎨', duration: '3 hours' },

  // Module 3: JavaScript (Lectures 9–14)
  { id: 9, title: 'JavaScript Basics — Syntax, Types & Control Flow', filename: '09 - JavaScript Basics — Syntax, Types & Control Flow.md', module: 'JavaScript', moduleColor: 'yellow', moduleIcon: '⚡', duration: '3 hours' },
  { id: 10, title: 'Functions, Arrays & Objects', filename: '10 - Functions, Arrays & Objects.md', module: 'JavaScript', moduleColor: 'yellow', moduleIcon: '⚡', duration: '3 hours' },
  { id: 11, title: 'DOM Manipulation & Events', filename: '11 - DOM Manipulation & Events.md', module: 'JavaScript', moduleColor: 'yellow', moduleIcon: '⚡', duration: '3 hours' },
  { id: 12, title: 'Advanced JavaScript — Scope, Closures & this', filename: '12 - Advanced JavaScript — Scope, Closures & this.md', module: 'JavaScript', moduleColor: 'yellow', moduleIcon: '⚡', duration: '3 hours' },
  { id: 13, title: 'Asynchronous JavaScript — Callbacks, Promises & async-await', filename: '13 - Asynchronous JavaScript — Callbacks, Promises & async-await.md', module: 'JavaScript', moduleColor: 'yellow', moduleIcon: '⚡', duration: '3 hours' },
  { id: 14, title: 'ES6+ Modern Features & JavaScript Tooling', filename: '14 - ES6+ Modern Features & JavaScript Tooling.md', module: 'JavaScript', moduleColor: 'yellow', moduleIcon: '⚡', duration: '3 hours' },

  // Module 4: Bootstrap & Tailwind (Lectures 15–18)
  { id: 15, title: 'Bootstrap 5 — Grid System, Components & Utilities', filename: '15 - Bootstrap 5 — Grid System, Components & Utilities.md', module: 'Bootstrap & Tailwind', moduleColor: 'purple', moduleIcon: '🧩', duration: '3 hours' },
  { id: 16, title: 'Bootstrap 5 — Forms, Tables, Customization & JS Plugins', filename: '16 - Bootstrap 5 — Forms, Tables, Customization & JS Plugins.md', module: 'Bootstrap & Tailwind', moduleColor: 'purple', moduleIcon: '🧩', duration: '3 hours' },
  { id: 17, title: 'Tailwind CSS — Utility-First Fundamentals', filename: '17 - Tailwind CSS — Utility-First Fundamentals.md', module: 'Bootstrap & Tailwind', moduleColor: 'purple', moduleIcon: '🧩', duration: '3 hours' },
  { id: 18, title: 'Tailwind CSS — Advanced Patterns, Components & Plugins', filename: '18 - Tailwind CSS — Advanced Patterns, Components & Plugins.md', module: 'Bootstrap & Tailwind', moduleColor: 'purple', moduleIcon: '🧩', duration: '3 hours' },

  // Module 5: TypeScript (Lectures 19–22)
  { id: 19, title: 'TypeScript Fundamentals — Types, Interfaces & Compilation', filename: '19 - TypeScript Fundamentals — Types, Interfaces & Compilation.md', module: 'TypeScript', moduleColor: 'cyan', moduleIcon: '🔷', duration: '3 hours' },
  { id: 20, title: 'TypeScript Advanced — Functions, Classes & Generics', filename: '20 - TypeScript Advanced — Functions, Classes & Generics.md', module: 'TypeScript', moduleColor: 'cyan', moduleIcon: '🔷', duration: '3 hours' },
  { id: 21, title: 'TypeScript — Modules, Namespaces & Decorators', filename: '21 - TypeScript — Modules, Namespaces & Decorators.md', module: 'TypeScript', moduleColor: 'cyan', moduleIcon: '🔷', duration: '3 hours' },
  { id: 22, title: 'TypeScript with Modern Tooling & Testing', filename: '22 - TypeScript with Modern Tooling & Testing.md', module: 'TypeScript', moduleColor: 'cyan', moduleIcon: '🔷', duration: '3 hours' },

  // Module 6: Angular (Lectures 23–32)
  { id: 23, title: 'Angular Architecture & First Application', filename: '23 - Angular Architecture & First Application.md', module: 'Angular', moduleColor: 'red', moduleIcon: '🅰️', duration: '3 hours' },
  { id: 24, title: 'Components, Data Binding & Lifecycle Hooks', filename: '24 - Components, Data Binding & Lifecycle Hooks.md', module: 'Angular', moduleColor: 'red', moduleIcon: '🅰️', duration: '3 hours' },
  { id: 25, title: 'Angular Directives & Pipes', filename: '25 - Angular Directives & Pipes.md', module: 'Angular', moduleColor: 'red', moduleIcon: '🅰️', duration: '3 hours' },
  { id: 26, title: 'Angular Routing & Navigation', filename: '26 - Angular Routing & Navigation.md', module: 'Angular', moduleColor: 'red', moduleIcon: '🅰️', duration: '3 hours' },
  { id: 27, title: 'Angular Services & Dependency Injection', filename: '27 - Angular Services & Dependency Injection.md', module: 'Angular', moduleColor: 'red', moduleIcon: '🅰️', duration: '3 hours' },
  { id: 28, title: 'Angular Forms — Template-Driven & Reactive', filename: '28 - Angular Forms — Template-Driven & Reactive.md', module: 'Angular', moduleColor: 'red', moduleIcon: '🅰️', duration: '3 hours' },
  { id: 29, title: 'HTTP Client & API Integration', filename: '29 - HTTP Client & API Integration.md', module: 'Angular', moduleColor: 'red', moduleIcon: '🅰️', duration: '3 hours' },
  { id: 30, title: 'Angular Material & Component Libraries', filename: '30 - Angular Material & Component Libraries.md', module: 'Angular', moduleColor: 'red', moduleIcon: '🅰️', duration: '3 hours' },
  { id: 31, title: 'State Management with RxJS & Services', filename: '31 - State Management with RxJS & Services.md', module: 'Angular', moduleColor: 'red', moduleIcon: '🅰️', duration: '3 hours' },
  { id: 32, title: 'Angular Testing, Performance & Deployment', filename: '32 - Angular Testing, Performance & Deployment.md', module: 'Angular', moduleColor: 'red', moduleIcon: '🅰️', duration: '3 hours' },

  // Module 7: C# & .NET (Lectures 33–38)
  { id: 33, title: 'C# Basics — Syntax, Types & Control Structures', filename: '33 - C# Basics — Syntax, Types & Control Structures.md', module: 'C# & .NET', moduleColor: 'green', moduleIcon: '💻', duration: '3 hours' },
  { id: 34, title: 'Object Oriented Programming in C#', filename: '34 - Object Oriented Programming in C#.md', module: 'C# & .NET', moduleColor: 'green', moduleIcon: '💻', duration: '3 hours' },
  { id: 35, title: 'Collections, Generics & LINQ', filename: '35 - Collections, Generics & LINQ.md', module: 'C# & .NET', moduleColor: 'green', moduleIcon: '💻', duration: '3 hours' },
  { id: 36, title: 'Error Handling, File IO & Asynchronous C#', filename: '36 - Error Handling, File IO & Asynchronous C#.md', module: 'C# & .NET', moduleColor: 'green', moduleIcon: '💻', duration: '3 hours' },
  { id: 37, title: 'Entity Framework Core — Database Access', filename: '37 - Entity Framework Core — Database Access.md', module: 'C# & .NET', moduleColor: 'green', moduleIcon: '💻', duration: '3 hours' },
  { id: 38, title: 'Advanced C# — Delegates, Events, Reflection & Patterns', filename: '38 - Advanced C# — Delegates, Events, Reflection & Patterns.md', module: 'C# & .NET', moduleColor: 'green', moduleIcon: '💻', duration: '3 hours' },

  // Module 8: ASP.NET Core (Lectures 39–48)
  { id: 39, title: 'ASP.NET Core Fundamentals & Middleware', filename: '39 - ASP.NET Core Fundamentals & Middleware.md', module: 'ASP.NET Core', moduleColor: 'indigo', moduleIcon: '🚀', duration: '3 hours' },
  { id: 40, title: 'Controllers, Routing & Model Binding', filename: '40 - Controllers, Routing & Model Binding.md', module: 'ASP.NET Core', moduleColor: 'indigo', moduleIcon: '🚀', duration: '3 hours' },
  { id: 41, title: 'Entity Framework Core with Web API', filename: '41 - Entity Framework Core with Web API.md', module: 'ASP.NET Core', moduleColor: 'indigo', moduleIcon: '🚀', duration: '3 hours' },
  { id: 42, title: 'Authentication & Authorization in ASP.NET Core 10', filename: '42 - Authentication & Authorization in ASP.NET Core 10.md', module: 'ASP.NET Core', moduleColor: 'indigo', moduleIcon: '🚀', duration: '3 hours' },
  { id: 43, title: 'Global Error Handling, Logging & API Versioning', filename: '43 - Global Error Handling, Logging & API Versioning.md', module: 'ASP.NET Core', moduleColor: 'indigo', moduleIcon: '🚀', duration: '3 hours' },
  { id: 44, title: 'Real-Time Communication & Background Jobs', filename: '44 - Real-Time Communication & Background Jobs.md', module: 'ASP.NET Core', moduleColor: 'indigo', moduleIcon: '🚀', duration: '3 hours' },
  { id: 45, title: 'Advanced API Patterns — CQRS, MediatR & Caching', filename: '45 - Advanced API Patterns — CQRS, MediatR & Caching.md', module: 'ASP.NET Core', moduleColor: 'indigo', moduleIcon: '🚀', duration: '3 hours' },
  { id: 46, title: 'Testing, CI CD & Cloud Deployment', filename: '46 - Testing, CI CD & Cloud Deployment.md', module: 'ASP.NET Core', moduleColor: 'indigo', moduleIcon: '🚀', duration: '3 hours' },
  { id: 47, title: 'Full-Stack Integration — Angular + ASP.NET Web API', filename: '47 - Full-Stack Integration — Angular + ASP.NET Web API.md', module: 'ASP.NET Core', moduleColor: 'indigo', moduleIcon: '🚀', duration: '3 hours' },
  { id: 48, title: 'Capstone Project, DevOps & Career Preparation', filename: '48 - Capstone Project, DevOps & Career Preparation.md', module: 'ASP.NET Core', moduleColor: 'indigo', moduleIcon: '🚀', duration: '3 hours' },
];
