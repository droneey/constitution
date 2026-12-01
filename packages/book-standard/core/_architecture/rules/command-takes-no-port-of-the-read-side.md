---
level: must
fact-type: code-receives-dependency
about:
  role: code
  concept: command
with: []
tightens: null
---

No **command**'s **use case** takes a **port of the read side**, a **port** of neither **side**, as a clock or the **fault reporter**, being none, other than a **port** the **command** declares for its **port callbacks** to read through and, in a composition **command**, the **queries** of the **features** it composes.

## Why

A command that reads through a port of the read side decides on data that may lag — command–query responsibility segregation.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/cancel-order.use-case
import getOrder from "../queries"

function createCancelOrder({ orderRepository })
  return function(input, context)
    let order = getOrder({ orderId: input.orderId }, context)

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
