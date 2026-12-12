---
level: must
fact-type: failure-carried-by-value
about:
  role: failure
  concept: failure
with: []
tightens: null
---

Every REST **failure** is answered as an RFC 9457 **problem document**,
with the **status** its code or kind maps to.
Every **problem document** of an **expected failure** names the **failure**'s code in its `type`.
A **problem document** that names its **failure**'s **occurrence** names it in its `instance`.
Every **defect** is answered `500`.

## Why

A failure in a shape of the program's own is parsed by every client its own way,
while a problem document is read by every client and tool that knows the standard — RFC 9457.

## Examples

```text title="Avoid"
HTTP/1.1 422 Unprocessable Content
Content-Type: application/json
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{ "error": true, "msg": "Cart is empty" }
```

```text title="Prefer"
HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{
  "type": "https://api.shop.example.com/problems/cart.empty",
  "title": "The cart is empty",
  "status": 422,
  "detail": "Add a product to cart crt-4 before checking out.",
  "instance": "urn:occurrence:occ_2b81d0f4c7"
}
```
