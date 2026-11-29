---
level: should
fact-type: value-holds-value
about: {role: whole, concept: answer}
with: []
tightens: null
---

Every **answer** to a `GET` states its `Cache-Control`.

## Why

With no directive each cache decides on its own how long to keep the answer, so a caller is served a stale one, or a fresh one is fetched again on every request.

## Examples

```text title="Avoid"
GET /catalogue/products/42

HTTP/1.1 200 OK
Content-Type: application/json
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```

```text title="Prefer"
GET /catalogue/products/42

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: public, max-age=60
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```
