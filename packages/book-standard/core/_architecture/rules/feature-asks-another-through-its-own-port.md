---
level: should
fact-type: artefact-reached-through-artefact
about:
  role: reacher
  concept: feature
with: []
tightens: null
---

Every **feature** asks another **feature** through an **asking port** of its own. That **port** speaks the asking **feature**'s own **words**, in its **parameters**, its results and the **failures** it acts on.

## Why

A feature that holds another's types or failures breaks whenever the other changes its model, and can no longer change apart from it — an anti-corruption layer.

## Examples

```pseudo title="Avoid"
# shipping/application/use-cases/commands/ship-order.use-case
import { getInvoice } from "features/billing"

function createShipOrder({ shipmentRepository })
  return function(input, context)
    let shipment = shipmentRepository.find(input.orderId, context)
    let invoice = getInvoice({ orderId: input.orderId }, context)

    call shipmentRepository.save(dispatch(shipment, invoice.status), context)
```

```pseudo title="Prefer"
# shipping/application/contracts/payment-check.port
type PaymentCheckPort = {
  checkIsPaid: function(OrderId, CallContext): Boolean
}

# shipping/application/use-cases/commands/ship-order.use-case
function createShipOrder({ shipmentRepository, paymentCheck })
  return function(input, context)
    let shipment = shipmentRepository.find(input.orderId, context)
    let isPaid = paymentCheck.checkIsPaid(input.orderId, context)

    call shipmentRepository.save(dispatch(shipment, isPaid), context)
```
