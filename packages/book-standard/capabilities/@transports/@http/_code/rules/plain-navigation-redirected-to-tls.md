---
level: must
fact-type: occurrence-has-quality
about: {role: occurrence, concept: request}
with: []
tightens: null
---

Every **request** a browser sends over plain HTTP to navigate to a **page**, and every certificate authority's `http-01` challenge **request** sent over plain HTTP, on a **connection** other than a **local connection**, is redirected to the same **address** over TLS.

## Why

A browser that opens the plain address of a page first, and a certificate authority that asks for its challenge there first, are brought to TLS only by the redirect — RFC 8555 asks the authority to follow it.

## Examples

```text title="Avoid"
GET http://shop.example/orders
Accept: text/html

HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
```

```text title="Prefer"
GET http://shop.example/orders
Accept: text/html

HTTP/1.1 308 Permanent Redirect
Location: https://shop.example/orders
```
