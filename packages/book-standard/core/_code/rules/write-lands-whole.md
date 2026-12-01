---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: occurrence
  concept: write
with: []
tightens: null
---

Every **write** that changes several things lands whole or not at all. It goes through one **transaction** or a **temporary file** renamed into place once whole. A **write** that can go through neither, such as a **write** to systems outside, is idempotent, so a rerun completes what a stop left half done. Exempt: from the first two sentences, a **write** that can go through neither one **transaction** nor a **temporary file** renamed into place.

## Why

A write that stops halfway leaves data no rule of the program expects, and nothing later can tell which half took effect.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/sql/order-repository.adapter
function save(order, events, context)
  let transaction = context.transaction

  await transaction.orders.upsert(convertToRow(order))
  await bus.publish(events)
```

```pseudo title="Prefer"
# orders/infrastructure/sql/order-repository.adapter
function save(order, events, context)
  let transaction = context.transaction

  await transaction.orders.upsert(convertToRow(order))
  await transaction.outbox.insert(events)

# root/orders
let placeOrder = createTransactional({
  database,
  useCase: createPlaceOrder({ cartRepository, orderRepository }),
})
```
