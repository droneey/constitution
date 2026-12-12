---
level: must
fact-type: value-written-in-format
about:
  role: format
  concept: shared-format
with: []
tightens: null
---

Where a **shared format** has a **schema**,
everything the **program** writes in it carries only the fields the **schema** declares.
It never writes one of its objects serialised whole.
Exempt: what the **program** writes to a **store** only its own releases read.

## Why

An object sent whole sends every field later added to it to every reader.

## Examples

```pseudo title="Avoid"
function publishOrderPlaced(order, context)
  call broker.publish("order-placed", serialize(order), context)
```

```pseudo title="Prefer"
function publishOrderPlaced(order, context)
  call broker.publish("order-placed", {
    orderId: order.id,
    customerId: order.customerId,
    total: { amount: order.total.amount, currency: order.total.currency },
    placedAt: order.placedAt,
  }, context)
```
