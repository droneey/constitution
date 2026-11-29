---
level: should
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: status-resource}
with: []
tightens: null
---

Every **status resource** of a long REST **operation** carries `Retry-After` while the **operation** runs.

## Why

A status resource that sends no `Retry-After` is polled as fast as each client likes.

## Examples

```text title="Avoid"
GET /v1/order-exports/exp_4kq9 HTTP/1.1

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: private, no-store
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{ "state": "running" }
```

```text title="Prefer"
GET /v1/order-exports/exp_4kq9 HTTP/1.1

HTTP/1.1 200 OK
Content-Type: application/json
Retry-After: 5
Cache-Control: private, no-store
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{ "state": "running" }
```
