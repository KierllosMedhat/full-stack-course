# Lecture 28: Angular Forms — Template-Driven & Reactive

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Build template-driven forms with `ngModel`, `ngForm`, and validation directives
- Build reactive forms with `FormControl`, `FormGroup`, `FormArray`, and `FormBuilder`
- Apply built-in validators and write custom validator functions
- Implement cross-field validation (e.g., password confirmation)
- Use `FormArray` for dynamic, variable-length form sections
- React to form changes with `valueChanges` and `statusChanges`
- Understand Signal Forms (experimental v21 preview)

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- Three form approaches: Template-Driven, Reactive, Signal Forms
- Template-driven: `ngModel`, `ngForm`, HTML validation attributes
- Reactive: `FormControl`, `FormGroup`, `FormArray`, `FormBuilder`
- Built-in validators and custom validators
- Form state: pristine, dirty, touched, valid, pending
- Dynamic forms with `FormArray`
- `valueChanges` and `statusChanges` streams
- Signal Forms preview (experimental)

### Part 2 — Practice / Lab (90–120 min)

- Build a login form both ways (template-driven and reactive)
- Create a dynamic survey builder with `FormArray`
- Implement async validation (username availability)

---

## Three Form Approaches

| Feature | Template-Driven | Reactive | Signal Forms (Exp.) |
|---------|----------------|----------|-------------------|
| Source of truth | Template (implicit) | Component class (explicit) | Writable signal |
| Validation | HTML attributes | Validator functions | Schema function |
| Testing | Requires DOM | Pure logic, no DOM | Signal assertions |
| Dynamic controls | Limited | `FormArray` | Nested signals |
| Setup | `FormsModule` | `ReactiveFormsModule` | `@angular/forms/signals` |
| Best for | Simple forms (login) | Complex, large forms | Signal-based apps |
| Status | Stable | Stable | Experimental (v21+) |

> [!NOTE]
> **Reactive Forms** are the industry standard for any form more complex than 2–3 fields. Template-driven forms are fine for simple cases. Signal Forms are the future but still experimental.

---

## Template-Driven Forms

Template-driven forms use directives in the template — the form model is created implicitly:

### Setup

```ts
import { FormsModule } from '@angular/forms';

@Component({
  imports: [FormsModule],
  // ...
})
export class LoginComponent {
  model = { email: '', password: '' };
}
```

### Template

```html
<form #loginForm="ngForm" (ngSubmit)="onSubmit(loginForm)">
  <div>
    <label for="email">Email</label>
    <input type="email" id="email" name="email"
           [(ngModel)]="model.email" required email #emailRef="ngModel">
    @if (emailRef.invalid && (emailRef.dirty || emailRef.touched)) {
      <div class="error">
        @if (emailRef.hasError('required')) { <span>Email is required.</span> }
        @if (emailRef.hasError('email')) { <span>Enter a valid email.</span> }
      </div>
    }
  </div>

  <div>
    <label for="password">Password</label>
    <input type="password" id="password" name="password"
           [(ngModel)]="model.password" required minlength="6" #pwRef="ngModel">
    @if (pwRef.invalid && (pwRef.dirty || pwRef.touched)) {
      <div class="error">
        @if (pwRef.hasError('required')) { <span>Password is required.</span> }
        @if (pwRef.hasError('minlength')) { <span>At least 6 characters.</span> }
      </div>
    }
  </div>

  <button type="submit" [disabled]="loginForm.invalid">Log In</button>
</form>
```

### Key Points

- `#loginForm="ngForm"` exports the form's `NgForm` instance
- `#emailRef="ngModel"` exports an individual control's state
- `[(ngModel)]` enables two-way binding
- `required`, `email`, `minlength` are HTML validation attributes that Angular interprets
- Check `dirty` or `touched` before showing errors to avoid premature feedback

---

## Reactive Forms

Reactive forms build the form model **programmatically** in the component class:

### Setup

```ts
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

@Component({
  imports: [ReactiveFormsModule],
  // ...
})
export class LoginComponent {
  private fb = inject(FormBuilder);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  onSubmit(): void {
    if (this.form.valid) {
      console.log('Submitting:', this.form.value);
    }
  }
}
```

### Template

```html
<form [formGroup]="form" (ngSubmit)="onSubmit()">
  <div>
    <label for="email">Email</label>
    <input id="email" type="email" formControlName="email">
    @if (form.get('email')?.invalid && form.get('email')?.touched) {
      <div class="error">
        @if (form.get('email')?.hasError('required')) { <span>Email is required.</span> }
        @if (form.get('email')?.hasError('email')) { <span>Invalid email.</span> }
      </div>
    }
  </div>

  <button type="submit" [disabled]="form.invalid">Log In</button>
</form>
```

### Without FormBuilder (Explicit)

```ts
form = new FormGroup({
  email: new FormControl('', [Validators.required, Validators.email]),
  password: new FormControl('', [Validators.required, Validators.minLength(6)]),
});
```

---

## Built-in Validators

| Validator | Purpose | Example |
|-----------|---------|---------|
| `Validators.required` | Non-empty value | `['', Validators.required]` |
| `Validators.requiredTrue` | Checkbox must be checked | `[false, Validators.requiredTrue]` |
| `Validators.email` | Valid email pattern | `['', Validators.email]` |
| `Validators.minLength(n)` | Minimum string length | `['', Validators.minLength(8)]` |
| `Validators.maxLength(n)` | Maximum string length | `['', Validators.maxLength(100)]` |
| `Validators.pattern(regex)` | Regex match | `['', Validators.pattern('[a-zA-Z]*')]` |
| `Validators.min(n)` | Minimum number | `[0, Validators.min(18)]` |
| `Validators.max(n)` | Maximum number | `[0, Validators.max(120)]` |

---

## Custom Validators

A validator is a function that returns `null` if valid, or an error object if invalid:

### Simple Custom Validator

```ts
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function forbiddenNameValidator(nameRe: RegExp): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const forbidden = nameRe.test(control.value);
    return forbidden ? { forbiddenName: { value: control.value } } : null;
  };
}

// Usage:
username: ['', [Validators.required, forbiddenNameValidator(/admin/i)]]
```

### Cross-Field Validator (Applied to FormGroup)

```ts
export function passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return password === confirm ? null : { passwordMismatch: true };
}

// Usage:
form = this.fb.group({
  password: ['', Validators.required],
  confirmPassword: ['', Validators.required],
}, { validators: passwordMatchValidator });
```

```html
@if (form.hasError('passwordMismatch')) {
  <span>Passwords do not match.</span>
}
```

---

## Form State

Every control tracks its interaction state:

| State | Meaning | Initial |
|-------|---------|---------|
| `pristine` | Value hasn't been changed | `true` |
| `dirty` | Value has been changed | `false` |
| `touched` | User has focused then blurred | `false` |
| `untouched` | User hasn't blurred yet | `true` |
| `valid` | All validators pass | Depends |
| `invalid` | At least one validator fails | Depends |
| `pending` | Async validation in progress | `false` |

### CSS Classes Angular Adds Automatically

- `.ng-valid` / `.ng-invalid`
- `.ng-pristine` / `.ng-dirty`
- `.ng-touched` / `.ng-untouched`

> [!TIP]
> Always check `dirty || touched` before showing errors — otherwise the form shows validation errors on first load before the user has interacted.

---

## `valueChanges` & `statusChanges`

Reactive streams for responding to form changes:

```ts
// React to email changes
this.form.get('email')?.valueChanges.pipe(
  debounceTime(300),
  takeUntilDestroyed()
).subscribe(value => console.log('Email:', value));

// React to overall form validity
this.form.statusChanges.pipe(
  takeUntilDestroyed()
).subscribe(status => console.log('Status:', status));
```

### Practical Use Cases

- **Auto-save:** Debounce `valueChanges` → save to `localStorage`
- **Dependent dropdowns:** Country changes → reload states/provinces
- **Live search:** Debounce + `switchMap` for API calls

> [!IMPORTANT]
> `valueChanges` and `statusChanges` **do not auto-complete**. Always use `takeUntilDestroyed()` or the `async` pipe to prevent memory leaks.

---

## Dynamic Forms with `FormArray`

`FormArray` manages a **variable-length** list of controls — essential for education entries, phone numbers, invoice lines:

### Setup

```ts
form = this.fb.group({
  name: ['', Validators.required],
  phones: this.fb.array([this.createPhoneGroup()])
});

get phones(): FormArray {
  return this.form.get('phones') as FormArray;
}

createPhoneGroup() {
  return this.fb.group({ number: ['', Validators.required], type: ['mobile'] });
}

addPhone() { this.phones.push(this.createPhoneGroup()); }
removePhone(i: number) { this.phones.removeAt(i); }
```

### Template

```html
<div formArrayName="phones">
  @for (phone of phones.controls; track $index; let i = $index) {
    <div [formGroupName]="i">
      <input formControlName="number" placeholder="Phone number">
      <select formControlName="type">
        <option value="mobile">Mobile</option>
        <option value="home">Home</option>
      </select>
      <button type="button" (click)="removePhone(i)">Remove</button>
    </div>
  }
</div>
<button type="button" (click)="addPhone()">Add Phone</button>
```

---

## Async Validators

Check a control against an external source (API, database):

```ts
export function uniqueUsernameValidator(userService: UserService): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    if (!control.value) return of(null);
    return timer(300).pipe(
      switchMap(() => userService.checkUsername(control.value)),
      map(exists => exists ? { usernameTaken: true } : null),
      catchError(() => of(null))
    );
  };
}
```

```html
@if (form.get('username')?.pending) {
  <span>Checking availability...</span>
}
@if (form.get('username')?.hasError('usernameTaken')) {
  <span>Username is already taken.</span>
}
```

---

## Signal Forms Preview (Experimental v21)

Signal Forms reimagine forms through Angular signals:

```ts
import { signal } from '@angular/core';
import { form, required, email, minLength, FormField } from '@angular/forms/signals';

@Component({
  imports: [FormField],
  // ...
})
export class LoginComponent {
  loginModel = signal({ email: '', password: '' });

  loginForm = form(this.loginModel, (path) => {
    required(path.email, { message: 'Email is required' });
    email(path.email, { message: 'Enter a valid email' });
    required(path.password, { message: 'Password is required' });
    minLength(path.password, 8, { message: 'At least 8 characters' });
  });
}
```

```html
<input type="email" [formField]="loginForm.email" />
@if (loginForm.email().touched() && loginForm.email().invalid()) {
  <span>{{ loginForm.email().errors()[0].message }}</span>
}
```

> [!WARNING]
> Signal Forms are **experimental** — the API may change before stabilising (likely Angular v22+). Use Reactive Forms for production code today. Learn Signal Forms to stay ahead.

---

## 🧪 Practice Labs

### Lab 1 — Login Form Both Ways (45 min)

1. **Template-driven:** Build with `[(ngModel)]`, `required`, `email`, `minlength`
2. **Reactive:** Build the same form with `FormBuilder` and `Validators`
3. Both: Show errors only when dirty/touched, disable submit when invalid
4. Compare: Which was easier? Which would you choose for a 20-field form?

### Lab 2 — Dynamic Survey Builder with FormArray (45 min)

1. `FormGroup` with `title` field and `questions` `FormArray`
2. Each question: `questionText`, `type` (`'text' | 'multiple-choice' | 'rating'`)
3. Multiple-choice: nested `FormArray` of options
4. Add/remove questions and options dynamically
5. Validation: all question texts required, all option texts required

### Lab 3 — Async Validation: Username Availability (30 min)

1. Mock `UserService`: returns `true` for 'admin', 'root', 'test' after delay
2. Build `uniqueUsernameValidator` with debounce
3. Show `pending` state (spinner) and error message
4. Handle edge cases: empty field, API failure

---

## 📝 Assignment — Job Application Form

Build a **Job Application Form** with reactive forms:

### Sections

1. **Personal Info:** fullName (required), email (required, email), phone (required, pattern), dateOfBirth (required, minimum age 18 via custom validator)
2. **Education History** (FormArray): institution, degree, field, graduationYear per entry
3. **Skills Selector:** Multi-checkbox group as FormArray — at least one required (custom validator)
4. **Cover Letter:** textarea, optional, maxLength 2000
5. **Password:** password + confirmPassword with cross-field match validator and strength rules (uppercase, lowercase, digit, min 8)

### Requirements

- Errors show only after dirty/touched interaction
- Submit disabled until form is valid
- Error summary at top on invalid submission
- Async validator on email (block `example.com` domain)
- `inject(FormBuilder)`, `takeUntilDestroyed()`, OnPush, zero `any` types

**Submission:** Angular project folder with README and screenshot.

### Optional Bonus Assignments

1. **Save Draft:** Persist form state to `localStorage` using `valueChanges.pipe(debounceTime(1000))`. Restore on page load.
2. **Multi-Step Wizard:** Split the form into 3 steps with a stepper UI. Validate each step before allowing progression.
3. **Signal Forms Migration:** Rewrite the personal info section using Signal Forms. Compare the code volume and developer experience.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Angular — Forms Overview](https://angular.dev/guide/forms) | Entry point for all form documentation. |
| [Angular — Reactive Forms](https://angular.dev/guide/forms/reactive-forms) | Complete guide to `FormGroup`, `FormControl`, `FormArray`. |
| [Angular — Template-Driven Forms](https://angular.dev/guide/forms/template-driven-forms) | Guide to `ngModel` and template-based validation. |
| [Angular — Form Validation](https://angular.dev/guide/forms/form-validation) | Built-in and custom validators, async validation. |
| [Angular — Dynamic Forms](https://angular.dev/guide/forms/dynamic-forms) | Building forms dynamically with `FormArray`. |
| [Angular — Signal Forms Overview](https://angular.dev/guide/forms/signals/overview) | Experimental Signal Forms API documentation. |
| [Angular — FormBuilder API](https://angular.dev/api/forms/FormBuilder) | API reference for the form builder utility. |

---

## 📌 Key Takeaways

- **Template-driven forms** are quick for simple scenarios; **reactive forms** are the standard for complex forms
- Use **`FormBuilder`** for cleaner reactive form construction
- Built-in validators cover most needs; write **custom validators** as pure functions
- **Cross-field validators** apply at the `FormGroup` level
- **`FormArray`** enables dynamic add/remove of form sections at runtime
- **`valueChanges`** and **`statusChanges`** are reactive streams — always use `takeUntilDestroyed()`
- Check **`dirty || touched`** before showing errors for good UX
- **Async validators** run after sync validators pass — debounce to avoid API spam
- **Signal Forms** (experimental) are the future — learn the concepts now

---

*Next Lecture: [Lecture 29 — HTTP Client & API Integration](./29%20-%20HTTP%20Client%20%26%20API%20Integration.md)*