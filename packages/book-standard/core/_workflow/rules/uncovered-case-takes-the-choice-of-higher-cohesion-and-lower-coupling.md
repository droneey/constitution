---
level: should
fact-type: activity-follows-rule
about:
  role: activity
  concept: uncovered-case
with: []
tightens: null
---

When the nearest **active rule** leaves two choices open,
every **uncovered case** takes the one that raises cohesion and lowers coupling.
Exempt: an **uncovered case** opened by an **override** that turns a **rule** off.

## Why

A choice that spreads one reason to change over several places, or ties one place to many,
makes each later change of it touch more code and break more callers than its task needs.

## Examples

```text title="Avoid"
(the nearest rule places a migration
 beside its store's adapter; seeds
 may follow it in one file for the
 store, or one beside each feature's)

db/seed.ts: seeds orders, users and
            invoices
```

```text title="Prefer"
orders/adapters/store/seed.ts
users/adapters/store/seed.ts
invoices/adapters/store/seed.ts
```
