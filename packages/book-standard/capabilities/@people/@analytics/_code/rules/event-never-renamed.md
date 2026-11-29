---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: analytics-event}
with: []
tightens: null
---

No **analytics event**, once sent, is renamed.

## Why

A renamed event breaks every report that spans the change.

## Examples

```pseudo title="Avoid"
# tracking-plan
event order_submitted { order_id: Identifier }  # sent until today as order_placed
  meaning: "a person submitted an order"
```

```pseudo title="Prefer"
# tracking-plan
event order_placed { order_id: Identifier }
  meaning: "a person submitted an order"
```
