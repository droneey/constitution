---
level: should
fact-type: artefact-lies-beside-artefact
about:
  role: artefact
  concept: type
with: []
tightens: null
---

Every **type** is declared beside the **signature** that introduces it, or in the **folder** a layout **rule** gives its kind.

## Why

A type declared away from the signature that introduces it, or from its kind's folder, is not found where its reader looks, and is soon declared again beside the first.

## Examples

```pseudo title="Avoid"
# shared/types
type CancelOrderInput = { orderId: OrderId, reason: Text }

# orders/application/use-cases/commands/cancel-order.use-case
function cancelOrder(input: CancelOrderInput, context)
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/cancel-order.use-case
type CancelOrderInput = { orderId: OrderId, reason: Text }

function cancelOrder(input: CancelOrderInput, context)
```
