---
level: must
fact-type: code-calls-code
about:
  role: caller
  concept: command
with: []
tightens: null
---

No **command**'s **use case** itself calls a **port of the read side** of its **feature**.

## Why

A command that reads through a port of the read side decides on data that may lag —
command–query responsibility segregation.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/cancel-order.use-case
import { OrderQueriesPort, OrderRepositoryPort } from "../../contracts"

function createCancelOrder({ orderQueries: OrderQueriesPort, orderRepository: OrderRepositoryPort })
  return function(input, context)
    let order = call orderQueries.findOrder(input.orderId, context)

    call orderRepository.save(cancel(order), context)
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/cancel-order.use-case
import OrderRepositoryPort from "../../contracts"

function createCancelOrder({ orderRepository: OrderRepositoryPort })
  return function(input, context)
    let order = orderRepository.find(input.orderId, context)

    if order is <absent> then
      throw new OrderNotFoundError(input.orderId)

    call orderRepository.save(cancel(order), context)
```
