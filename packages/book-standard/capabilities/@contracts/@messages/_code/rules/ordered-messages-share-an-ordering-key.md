---
level: must
fact-type: value-holds-value
about: {role: whole, concept: message}
with: []
tightens: null
---

All **messages** that change one object carry that object's **identifier** as their **ordering key**.

## Why

A message broker keeps order only within a key, and competing message consumers otherwise apply a later change before an earlier one.

## Examples

```pseudo title="Avoid"
call broker.publish("orders.order-changed", message, {
  orderingKey: message.id,
}, context)
```

```pseudo title="Prefer"
call broker.publish("orders.order-changed", message, {
  orderingKey: message.orderId,
}, context)
```
