---
level: should
fact-type: call-carries-value
about: {role: call, concept: api-request}
with: []
tightens: rate-refusal-says-when-to-retry
---

Every REST **API request** refused for its rate answers with `Retry-After`.

## Why

A client not told in the standard header when to come back guesses, and retries at once into the load that refused it — RFC 9110.

## Examples

```text title="Avoid"
HTTP/1.1 429 Too Many Requests
Content-Type: application/problem+json
X-Retry-In: 30
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```

```text title="Prefer"
HTTP/1.1 429 Too Many Requests
Content-Type: application/problem+json
Retry-After: 30
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```
