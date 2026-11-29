---
level: should
fact-type: value-derived-from-value
about: {role: origin, concept: duration}
with: []
tightens: null
---

Every **duration** a **metric** records is read by its percentiles, such as p50, p95 and p99, never by its average alone.

## Why

An average hides the slow tail, and an alert on it stays silent while one user in a hundred waits.

## Examples

```text title="Avoid"
check-out duration
  average   180 ms
```

```text title="Prefer"
check-out duration
  p50       120 ms
  p95       290 ms
  p99       1.8 s
```
