---
level: must
fact-type: artefact-imports-artefact
about: {role: imported, concept: domain-concept}
with: []
tightens: null
---

Every **concept of a domain layer** made one **unit** of its **language**'s encapsulation, with its transitions as its root's **methods**, is kept from the **presentation** and the **adapters** by the **language**'s visibility or a check of **imports**.

## Why

A concept whose transitions are its root's methods offers them to whoever holds the root, so only the language's visibility or a check of imports keeps the presentation and the adapters from moving it past its use cases.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/cancel-order
function onCancel(request, { orders }, context)
  let order = orders.find(request.params.orderId)

  order.cancel()            # a transition, reached past the use case
```

```pseudo title="Prefer"
# orders/domain/order
class Order
  internal cancel()         # visible to the feature's application alone
```
