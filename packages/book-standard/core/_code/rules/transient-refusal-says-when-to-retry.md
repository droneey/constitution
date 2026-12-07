---
level: should
fact-type: value-holds-value
about:
  role: whole
  concept: answer
with: []
tightens: null
---

Every **answer** that refuses a **request** with a **transient failure** its caller may **retry**, such as one over a rate limit or for want of capacity, says when to **retry**.

## Why

A caller not told when to come back retries at once, or by a guess, into the load that refused it, and every refused caller doing so at the same moment keeps the program refusing.

## Examples

```text title="Avoid"
{
  "code": "request.rate-limited",
  "occurrenceId": "occ_2a8d5f1b93"
}
```

```text title="Prefer"
{
  "code": "request.rate-limited",
  "details": { "retryAfterSeconds": 30 },
  "occurrenceId": "occ_2a8d5f1b93"
}
```
