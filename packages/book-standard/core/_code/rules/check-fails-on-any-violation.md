---
level: must
fact-type: run-reports-knowledge
about:
  role: run
  concept: check
with: []
tightens: null
---

The **check** fails on any violation a **tool** it runs reports.

## Why

A check that passes beside a reported violation tells whoever runs it
that the change keeps every rule, so the violation ships unread.

## Examples

```text title="Avoid"
$ check
lint: 3 violations
check passed
```

```text title="Prefer"
$ check
lint: 3 violations
check failed
```
