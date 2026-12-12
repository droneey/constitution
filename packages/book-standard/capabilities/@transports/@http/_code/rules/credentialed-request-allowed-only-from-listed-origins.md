---
level: must
fact-type: occurrence-has-quality
about:
  role: occurrence
  concept: credentialed-request
with: []
tightens: null
---

Every **credentialed request** from another **origin** is allowed only
for an **origin** the **program**'s allowlist names exactly.
The **program** never echoes a **request**'s `Origin` unchecked,
and never answers `Access-Control-Allow-Origin: *` beside `Access-Control-Allow-Credentials: true`.

## Why

A browser sends a user's cookies with a cross-origin request,
so an origin allowed unchecked reads the program's answers in that user's name,
while an answer to a request without them holds only what any caller outside a browser reads.

## Examples

```pseudo title="Avoid"
function buildCorsHeaders(request)
  return {
    "Access-Control-Allow-Origin": request.headers["Origin"],
    "Access-Control-Allow-Credentials": "true",
  }
```

```pseudo title="Prefer"
let allowedOrigins = set(["https://shop.example", "https://admin.shop.example"])

function buildCorsHeaders(request)
  let origin = request.headers["Origin"]

  if not allowedOrigins.has(origin) then
    return { "Vary": "Origin" }

  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Credentials": "true",
    "Vary": "Origin",
  }
```
