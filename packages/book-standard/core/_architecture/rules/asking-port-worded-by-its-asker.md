---
level: should
fact-type: artefact-conveys-meaning
about: {role: artefact, concept: asking-port}
with: []
tightens: null
---

Every **asking port** is worded in its asking **feature**'s own **terms**, in its **parameters**, its results and the **failures** the asker acts on.

## Why

Worded so, the port hands the asker an input built for it. A feature that holds another's types or failures breaks whenever the other changes its model, and can no longer change apart from it — an anti-corruption layer.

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
