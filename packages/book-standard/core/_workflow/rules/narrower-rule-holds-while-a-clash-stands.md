---
level: must
fact-type: activity-follows-rule
about:
  role: activity
  concept: change
with: []
tightens: null
---

While a **clash of rules** stands, every **change** follows the one of its **active rules** that names the narrower case.

## Why

The rule naming the narrower case was written knowing that case, while the wider one was written for many and met this one by its words alone.

## Examples

```text title="Avoid"
(one rule: every program's errors go
 to stderr; another: a CLI's machine-
 readable errors go to stdout)

cli: prints its JSON error on stderr
```

```text title="Prefer"
cli: prints its JSON error on stdout
(the CLI rule names the narrower case)
```
