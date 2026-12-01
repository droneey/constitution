---
level: should
fact-type: activity-changes-artefact
about:
  role: activity
  concept: change
with: []
tightens: null
---

When a **change** makes a **document** false, such as a **readme**, `PROJECT.md`, an **example** of the **environment variables**, a **comment** or a guide, it corrects that **document** in the same **change**.

## Why

A document corrected later is not corrected, and a reader trusts the stale one until it costs them.

## Examples

```text title="Avoid"
- DATABASE_URL
+ ORDERS_DATABASE_URL

M orders/config
```

```text title="Prefer"
- DATABASE_URL
+ ORDERS_DATABASE_URL

M orders/config
M .env.example
M README.md
```
