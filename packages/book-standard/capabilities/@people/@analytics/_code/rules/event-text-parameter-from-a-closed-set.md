---
level: must
fact-type: value-has-type
about: {role: value, concept: analytics-event-parameter}
with: []
tightens: null
---

Every **text** **parameter of an analytics event** that is no **identifier** takes its **value** from a **set** the **tracking plan** declares. It never takes a free **value**.

## Why

A free value splits one answer into many rows, so no report can count it as one.

## Examples

```pseudo title="Avoid"
# tracking-plan
event checkout_abandoned {
  cart_id: Identifier,
  reason: String  # whatever the person typed
}
```

```pseudo title="Prefer"
# tracking-plan
type AbandonReason = "price" | "shipping_cost" | "payment_refused" | "other"

event checkout_abandoned {
  cart_id: Identifier,
  reason: AbandonReason
}
```

## Names
