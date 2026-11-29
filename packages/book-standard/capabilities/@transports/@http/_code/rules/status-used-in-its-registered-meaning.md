---
level: must
fact-type: code-uses-value
about: {role: value, concept: status}
with: []
tightens: null
---

Every **status** is used in the meaning RFC 9110 and the IANA registry give it. No **failure** travels under a success **status**, nor a success under a **failure**'s. Exempt: a success **status** on an **answer** inside which a protocol carried over HTTP reports a **failure**, such as a JSON-RPC result or **error**.

## Why

Callers, caches and monitors act on the status alone, so a failure sent as `200` is cached, counted as a success and never retried — RFC 9110 and the IANA registry.

## Examples

```text title="Avoid"
POST /orders

HTTP/1.1 200 OK
Content-Type: application/json
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{"ok": false, "error": "Cart is empty"}
```

```text title="Prefer"
POST /orders

HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{"type": "/problems/cart-empty", "title": "Cart is empty"}
```
