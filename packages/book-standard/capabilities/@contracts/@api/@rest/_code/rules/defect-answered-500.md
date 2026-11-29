---
level: must
fact-type: function-fails-with-failure
about: {role: failure, concept: defect}
with: []
tightens: defect-answered-as-an-internal-error
---

Every **defect** of a REST **request** is answered `500`.

## Why

A client, a proxy and a monitor tell a fault of the server from a failure of what it calls by the status alone, so a defect answered `502` or `503` is retried as a passing outage, or blamed on another system — RFC 9110.

## Examples

```text title="Avoid"
HTTP/1.1 503 Service Unavailable
Content-Type: application/problem+json
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{
  "type": "about:blank",
  "title": "Service Unavailable",
  "status": 503,
  "instance": "urn:occurrence:occ_7f3a9c2e41"
}
```

```text title="Prefer"
HTTP/1.1 500 Internal Server Error
Content-Type: application/problem+json
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{
  "type": "about:blank",
  "title": "Internal Server Error",
  "status": 500,
  "instance": "urn:occurrence:occ_7f3a9c2e41"
}
```
