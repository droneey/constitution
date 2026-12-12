---
level: must
fact-type: code-performs-effect
about:
  role: effect
  concept: effect
with: []
tightens: null
---

Every REST **API write** whose **effect** its caller cannot yet read answers `202`.
It never answers a success that says it is done, such as `200`, `201` or `204`.

## Why

A success that says the write is done tells its caller that what it wrote is there to read,
so a caller that reads a write the program's reads have not caught up with gets a `404`
and retries a write that took effect.

## Examples

```text title="Avoid"
PUT /v1/reviews/rev-31 HTTP/1.1

HTTP/1.1 201 Created
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

the review appears once moderation has read it
```

```text title="Prefer"
PUT /v1/reviews/rev-31 HTTP/1.1

HTTP/1.1 202 Accepted
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```
