---
level: should
fact-type: code-retries-occurrence
about: {role: retried, concept: retry}
with: []
tightens: null
---

Every **remote-data cache** a **spec** builds has its **retries** off.

## Why

A failed answer retried hides behind the retries' delay instead of failing the case at once, so a spec of a failure passes slowly or times out for a reason it does not name.

## Examples

```pseudo title="Avoid"
# __tests__/support/test-cache
function createTestCache()
  return createCache()  # retries three times with backoff
```

```pseudo title="Prefer"
# __tests__/support/test-cache
function createTestCache()
  return createCache({ retries: 0 })
```
