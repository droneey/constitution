---
level: should
fact-type: code-receives-dependency
about: {role: code, concept: unit}
with: []
tightens: null
---

Every **unit** is handed its **collaborators**, as **parameters** or, in a delivery or **binding unit**, from a typed provider the root fills, and never looks one up in a service locator. A **port of a binding unit's own concern** is handed in to it by the root, as its **use cases** are.

## Why

A collaborator handed in is one a spec replaces by handing in another, while one a unit looks up hides from its signature what it needs — dependency injection.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/cancel-order.use-case
function cancelOrder(input, context)
  let orderRepository = serviceLocator.get(OrderRepositoryPort)
  let order = call orderRepository.find(input.orderId, context)
  ...
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/cancel-order.use-case
function createCancelOrder({ orderRepository }: { orderRepository: OrderRepositoryPort })
  return function(input, context)
    let order = call orderRepository.find(input.orderId, context)
    ...
```
