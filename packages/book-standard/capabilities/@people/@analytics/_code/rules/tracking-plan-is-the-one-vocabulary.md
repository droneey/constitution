---
level: must
fact-type: value-written-in-artefact
about: {role: value, concept: analytics-event}
with: []
tightens: null
---

Every **analytics event** is declared in the **tracking plan** alone.

## Why

An event declared in two places drifts, so the plan and the code each count a different set — a single source of truth.

## Examples

```pseudo title="Avoid"
# tracking-plan
event order_placed { order_id: Identifier, payment_method: PaymentMethod }

# orders/presentation/bindings/commands/place-order
type OrderPlaced = { name: "order_placed", order_id: String, payment: String }  # a second declaration
```

```pseudo title="Prefer"
# tracking-plan
event order_placed { order_id: Identifier, payment_method: PaymentMethod }

# orders/presentation/bindings/commands/place-order
import orderPlaced from "tracking-plan"

function onPlaceOrder(request, { placeOrder, analytics }, context)
  let input = parsePlaceOrderInput(request.body)
  let orderId = placeOrder(input, context)

  call analytics.send(orderPlaced({ order_id: orderId, payment_method: input.paymentMethod }))

  return created(orderId)
```
