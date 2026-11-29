---
level: must
fact-type: occurrence-has-quality
about: {role: occurrence, concept: http-request}
with: [accounts]
tightens: null
---

Every **HTTP request** whose valid **credentials**, such as an **access token**, lack the right is answered `403`. Exempt: an **HTTP request** naming an object the **program** answers to that caller as not found, and a refusal that a protocol carried over HTTP answers inside its own **answer**, such as a JSON-RPC result or **error**.

## Why

A `401` sent to a signed-in caller only sends it to sign in again, where the right it lacks is still missing.

## Examples

```text title="Avoid"
POST /api/refunds
Authorization: Bearer valid-clerk...

HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```

```text title="Prefer"
POST /api/refunds
Authorization: Bearer valid-clerk...

HTTP/1.1 403 Forbidden
Content-Type: application/problem+json
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{"type": "/problems/missing-right", "title": "Refunds need the refunds:write right"}
```
