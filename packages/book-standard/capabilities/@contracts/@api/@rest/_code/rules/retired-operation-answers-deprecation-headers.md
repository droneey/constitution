---
level: must
fact-type: function-returns-value
about: {role: function, concept: operation}
with: []
tightens: null
---

Every REST **operation** being retired answers with `Deprecation` (RFC 9745) and `Sunset` (RFC 8594), its sunset no earlier than its deprecation.

## Why

A retirement announced only in documents is missed by a caller's monitoring, which first learns of it from the removal that breaks it — RFC 9745 and RFC 8594.

## Examples

```text title="Avoid"
GET /v1/orders/ord-7 HTTP/1.1

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: private, no-cache
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```

```text title="Prefer"
GET /v1/orders/ord-7 HTTP/1.1

HTTP/1.1 200 OK
Content-Type: application/json
Deprecation: @1777593600
Sunset: Tue, 01 Jun 2027 00:00:00 GMT
Link: <https://api.shop.example.com/notices/orders-v1>; rel="deprecation"; type="text/html"
Cache-Control: private, no-cache
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```
