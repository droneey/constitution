---
level: must
fact-type: activity-reports-quality
about:
  role: activity
  concept: version-control-commit
with: []
tightens: null
---

Every **version-control commit** of the **main line** passes the **check**.

## Why

A version-control commit of the main line that fails the check breaks every bisect and every revert
that lands on it.

## Examples

```text title="Avoid"
main:  a1 ok   b2 FAILED   c3 ok
               fix lands later in c3
```

```text title="Prefer"
feature branch:  b2 FAILED  b3 ok
main:            a1 ok   c3 ok (b2 and b3 joined)
```
