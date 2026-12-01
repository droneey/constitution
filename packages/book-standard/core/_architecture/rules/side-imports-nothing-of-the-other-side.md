---
level: must
fact-type: artefact-imports-artefact
about:
  role: importer
  concept: side
with: []
tightens: null
---

No **side**, read or write, imports the other **side**'s **code**. Exempt: a **command**'s **import** of a **port** it declares for its **port callbacks** to read through; a composition **command**'s **import** of the **queries** of the **features** it composes.

## Why

A side that imports the other changes whenever it does — command–query responsibility segregation.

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
