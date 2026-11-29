---
level: should
fact-type: call-carries-value
about: {role: call, concept: api-request}
with: []
tightens: null
---

Every **API request** refused for its rate says when to **retry**.

## Why

A caller not told when to come back retries at once, into the load that refused it.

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
