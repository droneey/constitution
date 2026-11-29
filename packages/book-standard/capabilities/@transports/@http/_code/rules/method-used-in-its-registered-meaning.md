---
level: must
fact-type: code-uses-value
about: {role: value, concept: http-method}
with: []
tightens: null
---

Every **HTTP method** is used in the meaning RFC 9110 and the IANA registry give it. A **request** by a safe **HTTP method**, such as `GET`, `HEAD` or `OPTIONS`, changes no **state**.

## Why

Callers, proxies and retrying libraries act on the method alone: they repeat a `PUT` or a `DELETE` on their own, and a link, a prefetch, a crawler or a cache sends a safe method's request without anyone meaning its effect, as a forged page does with the user's cookies — RFC 9110.

## Examples

```text title="Avoid"
GET /orders/42/cancel

HTTP/1.1 200 OK
Cache-Control: no-store
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```

```text title="Prefer"
POST /orders/42/cancellation

HTTP/1.1 201 Created
Location: /orders/42/cancellation
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```
