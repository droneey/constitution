---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: analytics-event}
with: []
tightens: null
---

Every change of an **analytics event**'s meaning makes a new **event**, and the old one is retired. That holds for a change that leaves its **name** and **parameters** as they are.

## Why

An event redefined under its old name breaks every report that spans the change, which goes on adding two meanings as one.

## Examples

```pseudo title="Avoid"
# tracking-plan
event order_placed { order_id: Identifier }
  meaning: "a person's payment for an order was captured"  # until today: "submitted"
```

```pseudo title="Prefer"
# tracking-plan
event order_placed { order_id: Identifier }
  meaning: "a person submitted an order"
  retired: 2026-11-08

event order_paid { order_id: Identifier }
  meaning: "a person's payment for an order was captured"
```

## Sending
