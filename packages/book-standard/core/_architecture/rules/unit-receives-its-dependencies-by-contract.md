---
level: should
fact-type: code-receives-dependency
about: {role: code, concept: unit}
with: []
tightens: null
---

Every **unit** receives its **collaborators** typed by their **contracts**, and a **use case** by its own **type**.

## Why

A collaborator typed by its concrete implementation binds the unit to the choice the root exists to make, so a spec cannot hand it another — dependency injection.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/cancel-order.use-case
function createCancelOrder({ orderRepository }: { orderRepository: DatabaseOrderRepository })
  return function(input, context)
    ...
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/cancel-order.use-case
function createCancelOrder({ orderRepository }: { orderRepository: OrderRepositoryPort })
  return function(input, context)
    ...

# orders/presentation/bindings/commands/cancel-order
function createCancelOrderBinding({ cancelOrder }: { cancelOrder: CancelOrder })
  ...
```
