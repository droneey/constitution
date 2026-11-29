---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: code}
with: []
tightens: null
---

Every caller that imports from a **surface** offering both **sides**, which belongs to neither, a **binding unit** included, takes from it only its own **side**. Exempt: a **command**'s **import** of a **port** it declares for its **port callbacks** to read through; a composition **command**'s **import** of the **queries** of the **features** it composes.

## Why

A caller that takes the other side from a surface offering both changes whenever that side does, a command that reads through it decides on data that may lag, and a query that reaches the write side can change data — command–query responsibility segregation.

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
