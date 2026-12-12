---
level: should
fact-type: value-built-by-code
about:
  role: builder
  concept: composition-root
with: []
tightens: null
---

Only the **composition root** assembles the **program**.
It chooses every concrete **implementation**, builds every **adapter**,
**use case** and stateful **resource** — a **client**, a pool of connections, a cache —,
wraps each **implementation** of a **contract** in the **behaviour** added around it
and connects them, in its own **files** or
where the **chapter** of the **program**'s **framework** names.

## Why

A concrete choice made outside the root is hidden in the unit that makes it,
so the program's shape cannot be read in one place nor the choice replaced —
the composition root pattern.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/cancel-order.use-case
function createCancelOrder()
  let orderRepository = createOrderRepository(createDatabaseClient(env.DATABASE_URL))

  return function(input, context)
    ...
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/cancel-order.use-case
function createCancelOrder({ orderRepository })
  return function(input, context)
    let order = orderRepository.find(input.orderId, context)

    if order is <absent> then
      throw new OrderNotFoundError(input.orderId)

    call orderRepository.save(cancel(order), context)

# root/orders
let database = createDatabaseClient(config.databaseUrl)
stop.release(database)

let cancelOrder = createCancelOrder({
  orderRepository: createOrderRepository(database),
})
```
