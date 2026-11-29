---
level: must
fact-type: occurrence-has-quality
about: {role: occurrence, concept: http-request}
with: [accounts]
tightens: null
---

Where an **operation** needs a verified identity, such as an **account**'s, every **HTTP request** it refuses for want of valid **credentials** is answered `401`. The **answer** carries a `WWW-Authenticate` challenge. Exempt: a **request** a browser sends to navigate to a **page**.

## Why

A caller tells a missing sign-in from a missing right by the status alone, and a `401` without its challenge leaves it no way to sign in.

## Examples

```text title="Avoid"
GET /api/orders
Authorization: Bearer expired...

HTTP/1.1 403 Forbidden
Cache-Control: no-store
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```

```text title="Prefer"
GET /api/orders
Authorization: Bearer expired...

HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer error="invalid_token"
Cache-Control: no-store
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```
