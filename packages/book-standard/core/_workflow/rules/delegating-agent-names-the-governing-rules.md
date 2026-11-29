---
level: should
fact-type: participant-tells-participant
about: {role: teller, concept: delegating-agent}
with: []
tightens: null
---

Every **delegating agent** names to its **sub-agent** the **rules** and **files** that govern the **task**.

## Why

A sub-agent sees only what it is given, so one briefed without the rules breaks them.

## Examples

```text title="Avoid"
To the sub-agent:
  Fix the failing refund tests.
```

```text title="Prefer"
To the sub-agent:
  Fix the failing refund tests.
  Rules: core's tests and errors.
  Files: orders/application/use-cases/
         commands/refund-order.use-case
```
