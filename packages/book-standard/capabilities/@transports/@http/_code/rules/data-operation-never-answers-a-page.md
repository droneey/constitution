---
level: must
fact-type: function-returns-value
about:
  role: function
  concept: operation
with: []
tightens: null
---

Every **operation** that answers data never answers `text/html`, its **failures** and the **framework**'s default **answers** included.

## Why

A page an API answers, the framework's own error page among them, runs in the program's origin with whatever text of a caller it holds.

## Examples

```text title="Avoid"
GET /api/orders/abc

HTTP/1.1 500 Internal Server Error
Content-Type: text/html
Cache-Control: no-store
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

<h1>Error</h1><pre>Cannot parse "abc"</pre>
```

```text title="Prefer"
GET /api/orders/abc

HTTP/1.1 400 Bad Request
Content-Type: application/problem+json
Cache-Control: no-store
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{"type": "/problems/invalid-order-id", "title": "Invalid order id"}
```
