---
level: must
fact-type: activity-follows-rule
about:
  role: activity
  concept: uncovered-case
with: []
tightens: null
---

Every **uncovered case** follows the nearest **active rule**. Exempt: an **uncovered case** opened by an **override** that turns a **rule** off.

## Why

A case decided afresh by whoever meets it is decided differently each time, while the nearest rule carries the reason the rules already gave for the cases beside it.

## Examples

```text title="Avoid"
(no rule places seed scripts; a rule
 places each migration beside its
 store's adapter)

scripts/misc/seed.ts
```

```text title="Prefer"
(no rule places seed scripts; a rule
 places each migration beside its
 store's adapter)

orders/adapters/store/seed.ts
```
