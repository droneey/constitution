---
level: must
fact-type: occurrence-has-quality
about:
  role: occurrence
  concept: request
with: []
tightens: null
---

No **request** its caller sent over plain HTTP, on a **connection** other than a **local connection**, is served. A **request** a browser sends so to navigate to a **page**, and a certificate authority's `http-01` challenge **request** sent so, is redirected to the same **address** over TLS. Every other such **request** is refused, never redirected, by the **program** itself or by a proxy its **host** runs for it.

## Why

A credential or a body sent in a plain request has already crossed in clear, so a redirect teaches its caller that the plain address works, while a browser that opens the plain address of a page first, and a certificate authority that asks for its challenge there first, are brought to TLS only by the redirect — RFC 8555 asks the authority to follow it.

## Examples

```text title="Avoid"
POST http://api.shop.example/orders
Authorization: Bearer 6f1c...

HTTP/1.1 301 Moved Permanently
Location: https://api.shop.example/orders
X-Content-Type-Options: nosniff
```

```text title="Prefer"
POST http://api.shop.example/orders
Authorization: Bearer 6f1c...

HTTP/1.1 403 Forbidden
Content-Type: application/problem+json
X-Content-Type-Options: nosniff

{"title": "Use https://api.shop.example"}
```
