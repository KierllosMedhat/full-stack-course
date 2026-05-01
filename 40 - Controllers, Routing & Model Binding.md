# Lecture 40: Controllers, Routing & Model Binding

> **Course:** Full-Stack Web Development  
> **Instructor:** Kyrillos Medhat  
> **Duration:** 3 hours (Theory + Lab)

---

## 🎯 Learning Objectives

By the end of this lecture, you will be able to:

- Create API controllers with `[ApiController]` and `ControllerBase`
- Define RESTful routes with `[HttpGet]`, `[HttpPost]`, `[HttpPut]`, `[HttpDelete]`
- Apply route constraints (`{id:int:min(1)}`) for URL-level validation
- Bind data from route, query, body, and headers with `[From*]` attributes
- Validate models with DataAnnotations and automatic 400 responses
- Return appropriate HTTP status codes with `ActionResult<T>`
- Understand content negotiation and ProblemDetails error format

---

## 📋 Agenda

### Part 1 — Theory (90 min)

- MVC pattern: controllers as request handlers
- Attribute routing: `[Route]`, HTTP verb attributes, route tokens
- Route constraints and parameter validation
- Model binding: `[FromRoute]`, `[FromQuery]`, `[FromBody]`, `[FromHeader]`
- Validation: DataAnnotations, `ModelState`, automatic 400 responses
- Action results: `Ok`, `CreatedAtAction`, `NotFound`, `BadRequest`
- Content negotiation and ProblemDetails (RFC 9457)

### Part 2 — Practice / Lab (90–120 min)

- Build CRUD controller with attribute routing
- Complex model binding with nested objects
- Content negotiation and custom ProblemDetails

---

## Controllers — The Request Handlers

```csharp
[ApiController]
[Route("api/[controller]")]          // → "api/products"
public class ProductsController : ControllerBase
{
    [HttpGet]
    public ActionResult<IEnumerable<Product>> GetAll() { /* ... */ }

    [HttpGet("{id:int}")]
    public ActionResult<Product> GetById(int id) { /* ... */ }
}
```

| Helper | HTTP Status | Use Case |
|--------|-------------|----------|
| `Ok(obj)` | 200 | Successful GET |
| `CreatedAtAction(...)` | 201 | Successful POST |
| `NoContent()` | 204 | Successful DELETE/PUT |
| `BadRequest(obj)` | 400 | Invalid input |
| `NotFound()` | 404 | Resource not found |

> [!TIP]
> Use `ControllerBase` (not `Controller`) for pure APIs — `Controller` adds View support you don't need.

---

## Attribute Routing

```csharp
[HttpGet]                    // GET /api/products
[HttpGet("{id:int}")]        // GET /api/products/42
[HttpPost]                   // POST /api/products
[HttpPut("{id:int}")]        // PUT /api/products/42
[HttpDelete("{id:int}")]     // DELETE /api/products/42
```

The `[controller]` token automatically replaces with the class name minus "Controller" suffix.

---

## Route Constraints

```csharp
[HttpGet("{id:int}")]                    // integer only
[HttpGet("{id:int:min(1)}")]             // integer ≥ 1
[HttpGet("{id:int:range(1,1000)}")]      // integer 1–1000
[HttpGet("{name:alpha:minlength(2)}")]   // alphabetic, 2+ chars
[HttpGet("{id:guid}")]                   // valid GUID
```

Failing a route constraint returns **404** (URL doesn't match), not 400.

---

## Model Binding

Model binding automatically maps HTTP request data to action parameters:

| Attribute | Source | Use Case |
|-----------|--------|----------|
| `[FromRoute]` | URL path | Entity IDs |
| `[FromQuery]` | Query string | Filters, pagination |
| `[FromBody]` | Request body (JSON) | POST/PUT payloads |
| `[FromHeader]` | HTTP headers | API keys, correlation IDs |
| `[FromForm]` | Form data | File uploads |

### `[ApiController]` Inference

With `[ApiController]`, binding sources are inferred automatically:
- Complex types → `[FromBody]`
- Route template matches → `[FromRoute]`
- Everything else → `[FromQuery]`

### Complex Filter Binding

```csharp
public record ProductFilter(
    string? Category = null,
    decimal? MinPrice = null,
    decimal? MaxPrice = null,
    int Page = 1,
    int PageSize = 10
);

[HttpGet]
public ActionResult<List<Product>> Search([FromQuery] ProductFilter filter) { /* ... */ }
// Request: /api/products?category=electronics&minPrice=50&maxPrice=500
```

---

## Validation — DataAnnotations

```csharp
public record CreateProductRequest
{
    [Required(ErrorMessage = "Name is required")]
    [StringLength(100, MinimumLength = 3)]
    public string Name { get; init; } = string.Empty;

    [Required]
    [Range(0.01, 999999.99)]
    public decimal Price { get; init; }

    [RegularExpression(@"^[A-Z]{3,5}$", ErrorMessage = "SKU: 3-5 uppercase letters")]
    public string Sku { get; init; } = string.Empty;

    [EmailAddress]
    public string? ContactEmail { get; init; }
}
```

### Automatic 400 Response

With `[ApiController]`, invalid models automatically return **400 Bad Request** with `ValidationProblemDetails`:

```json
{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
  "title": "One or more validation errors occurred.",
  "status": 400,
  "errors": {
    "Name": ["Name is required"],
    "Price": ["Price must be between 0.01 and 999,999.99"]
  }
}
```

> [!IMPORTANT]
> Server-side validation is **non-negotiable**. Client-side validation (Angular forms) improves UX but is trivially bypassed. Always validate at the API boundary.

---

## Action Results

```csharp
[HttpPost]
[ProducesResponseType(StatusCodes.Status201Created)]
[ProducesResponseType(StatusCodes.Status400BadRequest)]
public ActionResult<Product> Create(Product product)
{
    _store.Add(product);
    return CreatedAtAction(nameof(GetById), new { id = product.Id }, product);
}
```

Use `ActionResult<T>` — it provides strong typing for Swagger AND flexibility for multiple status codes.

---

## 🧪 Practice Labs

### Lab 1 — CRUD Controller (45 min)

1. `dotnet new webapi -n ProductApi --use-controllers`
2. Product record: Id, Name, Price, Category, InStock
3. All 5 CRUD endpoints with route constraints `{id:int:min(1)}`
4. In-memory `List<Product>` data store
5. Test with .http file or curl

### Lab 2 — Complex Validation (45 min)

1. `CreateProductRequest` with nested `Dimensions` record
2. `[Required]`, `[Range]`, `[RegularExpression]` on all fields
3. `ProductFilter` with `[FromQuery]` for search endpoint
4. Test: valid → 201, missing fields → 400, invalid price → 400

### Lab 3 — Content Negotiation (30 min)

1. Add XML formatters: `.AddXmlDataContractSerializerFormatters()`
2. Test `Accept: application/json` vs `application/xml`
3. Customize `InvalidModelStateResponseFactory` to add `traceId`

---

## 📝 Assignment — Product Catalog API

Build a **Product Catalog API** with full CRUD, filtering, and pagination:

### Requirements

1. **Product** record with Id, Name, Description, Price, Category, StockQuantity, Tags, CreatedAt
2. **Request DTOs:** `CreateProductRequest`, `UpdateProductRequest`, `ProductSearchFilter` (category, price range, search term, sort, pagination)
3. **Endpoints:** GET (search/filter/paginate), GET by ID, POST, PUT, PATCH, DELETE
4. **Validation:** DataAnnotations + `IValidatableObject` for cross-property rules
5. **Pagination:** `X-Total-Count` and `X-Page` response headers
6. Thread-safe in-memory store, `ActionResult<T>` return types

### Optional Bonus Assignments

1. **Categories Endpoint:** `GET /api/products/categories` with distinct counts
2. **HEAD Support:** Return headers only for GET endpoints
3. **Custom Validation Attribute:** `[AllowedCategories]` restricting to a predefined list

**Submission:** Project folder with README documenting all endpoints with example requests/responses.

---

## 🔗 Resources

| Resource | Description |
|----------|-------------|
| [Create Web APIs](https://learn.microsoft.com/en-us/aspnet/core/web-api/?view=aspnetcore-10.0) | Official Web API guide. |
| [Routing](https://learn.microsoft.com/en-us/aspnet/core/mvc/controllers/routing?view=aspnetcore-10.0) | Attribute routing reference. |
| [Model Binding](https://learn.microsoft.com/en-us/aspnet/core/mvc/models/model-binding?view=aspnetcore-10.0) | Binding sources and complex types. |
| [Validation](https://learn.microsoft.com/en-us/aspnet/core/mvc/models/validation?view=aspnetcore-10.0) | DataAnnotations and ModelState. |
| [Action Return Types](https://learn.microsoft.com/en-us/aspnet/core/web-api/action-return-types?view=aspnetcore-10.0) | ActionResult vs IActionResult. |

---

## 📌 Key Takeaways

- **`[ApiController]`** enables automatic validation, binding inference, and ProblemDetails
- **Attribute routing** with HTTP verb attributes is the standard for Web APIs
- **Route constraints** validate parameters at the URL level (404 on failure)
- **Model binding** automatically maps route/query/body/header data to C# parameters
- **DataAnnotations** provide declarative validation — `[ApiController]` returns 400 automatically
- Use **`ActionResult<T>`** for strong typing + flexibility in return codes
- **ProblemDetails** (RFC 9457) standardises error responses across your API

---

*Next Lecture: [Lecture 41 — Entity Framework Core with Web API](./41%20-%20Entity%20Framework%20Core%20with%20Web%20API.md)*