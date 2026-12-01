---
level: should
fact-type: artefact-conveys-meaning
about:
  role: artefact
  concept: rest-api
with: []
tightens: null
---

Every quota a **REST API** publishes is stated in `RateLimit-Policy` and `RateLimit`, the fields of the IETF's RateLimit header draft.

## Why

Quotas stated in headers of the API's own are read by no standard client, so each caller learns its limit only by hitting it — the IETF's RateLimit header draft.

## Examples

```text title="Avoid"
HTTP/1.1 200 OK
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 42
X-RateLimit-Reset: 1762617630
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```

```text title="Prefer"
HTTP/1.1 200 OK
RateLimit-Policy: "default";q=100;w=60
RateLimit: "default";r=42;t=30
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```
