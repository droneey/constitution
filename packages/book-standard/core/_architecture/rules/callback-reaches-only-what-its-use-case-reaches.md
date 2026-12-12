---
level: must
fact-type: artefact-reaches-artefact
about:
  role: reacher
  concept: port-callback
with: []
tightens: null
---

Every **port callback** reaches only what the **use case** that hands it may reach,
keeping to that **use case**'s **side**.
One an **outside system** calls reaches another **feature**'s data only through an **asking port**
of its own **feature**.

## Why

A port callback that reaches past what its use case may reach opens, to whatever calls it,
a door past the use case's side and the features' surfaces that no rule of the program guards,
as a tool handed to a language model or a check a solver runs on each candidate would —
ports and adapters.

## Examples

```pseudo title="Avoid"
# support/application/use-cases/commands/answer-question/callbacks/order-status
import orderRepository from "features/orders/infrastructure/database"

function readOrderStatus({ orderId }, context)
  return call orderRepository.find(orderId, context).status
```

```pseudo title="Prefer"
# support/application/use-cases/commands/answer-question/callbacks/order-status
function createReadOrderStatus({ orderLookup })
  return function({ orderId }, context)
    return call orderLookup.readStatus(orderId, context)
```
