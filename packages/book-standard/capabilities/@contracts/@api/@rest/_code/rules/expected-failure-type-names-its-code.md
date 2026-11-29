---
level: must
fact-type: failure-carried-by-value
about: {role: failure, concept: expected-failure}
with: []
tightens: failure-answered-by-its-code
---

Every **problem document** of an **expected failure** names the **failure**'s code in its `type`.

## Why

A failure in a shape of the program's own is parsed by every client its own way, while a problem document is read by every client and tool that knows the standard — RFC 9457.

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
