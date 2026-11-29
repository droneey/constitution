---
level: should
fact-type: function-returns-value
about: {role: function, concept: operation}
with: []
tightens: null
---

Every REST **operation** being retired answers with a `Link` of `rel="deprecation"` to its notice.

## Why

A caller whose monitoring finds the headers learns no reason, replacement or plan without the notice they point to — RFC 9745.

## Examples

```text title="Avoid"
HTTP/1.1 200 OK
Deprecation: @1777593600
Sunset: Tue, 01 Jun 2027 00:00:00 GMT
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```

```text title="Prefer"
HTTP/1.1 200 OK
Deprecation: @1777593600
Sunset: Tue, 01 Jun 2027 00:00:00 GMT
Link: <https://api.shop.example.com/notices/orders-v1>; rel="deprecation"; type="text/html"
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```
