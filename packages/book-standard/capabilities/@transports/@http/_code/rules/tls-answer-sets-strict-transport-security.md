---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: answer
with: []
tightens: null
---

Every **answer** to a **request** that came over TLS carries `Strict-Transport-Security`. That TLS, and the header, are the **program**'s own or those of a proxy its **host** runs for it.

## Why

Without the header a browser tries the plain address again on its next visit, where whoever sits on its path answers first — RFC 6797.

## Examples

```text title="Avoid"
GET https://shop.example/cart

HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Cache-Control: private, no-store
X-Content-Type-Options: nosniff
```

```text title="Prefer"
GET https://shop.example/cart

HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Cache-Control: private, no-store
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```
