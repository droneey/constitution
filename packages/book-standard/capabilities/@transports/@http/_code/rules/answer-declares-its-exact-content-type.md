---
level: must
fact-type: value-holds-value
about: {role: whole, concept: answer}
with: []
tightens: null
---

Every **answer** with a **message body** carries its exact `Content-Type`.

## Why

A caller that knows the type parses the body as it was meant, while one left to guess it may take text another caller stored for a page and run it.

## Examples

```text title="Avoid"
GET /invoices/42

HTTP/1.1 200 OK
Cache-Control: private, no-cache
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{"id": 42, "total": "120.00"}
```

```text title="Prefer"
GET /invoices/42

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: private, no-cache
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{"id": 42, "total": "120.00"}
```
