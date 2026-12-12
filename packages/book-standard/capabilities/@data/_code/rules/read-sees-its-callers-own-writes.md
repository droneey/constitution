---
level: must
fact-type: function-returns-value
about:
  role: function
  concept: read
with: []
tightens: null
---

While a **store** may lag behind the **writes**,
every **read** of what that **store** keeps sees each **write** its caller made before it:
it reads from a **store** that does not lag behind that **write**,
or waits until the **store** it reads has caught up with that **write**.

## Why

A read of its caller's own write from a store that lags shows the user a change they just made
as not made — read-your-writes consistency.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/order-queries.adapter
listForCustomer: function(customerId, context)
  return replica.findAll(OrderSchema, { customerId }, { signal: context.signal })  # may not hold the order just placed
```

```pseudo title="Prefer"
# orders/infrastructure/database/order-queries.adapter
listForCustomer: function(customerId, context)
  await replica.waitUntilApplied(context.lastWritePosition, { signal: context.signal })

  return replica.findAll(OrderSchema, { customerId }, { signal: context.signal })
```
