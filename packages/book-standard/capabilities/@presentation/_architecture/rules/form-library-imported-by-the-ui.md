---
level: must
fact-type: artefact-imports-artefact
about: {role: imported, concept: library}
with: []
tightens: null
---

The **form** **library** has its home in the **interface**'s **presentation**. Outside the **edge**, that is the **components** and **widgets** of a **presentation**, where a **form** is built.

## Why

A form is presentation that holds its own state, and a form library imported anywhere else ties to it a binding unit or a layer below that needs nothing of it.

It builds on `layer-imports-dependencies-by-its-role`.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/place-order
import { createForm } from "form-library"

function onPlaceOrder(placeOrder, context)
  let form = createForm({ schema: PlaceOrderForm })

  return { form, submit: function() placeOrder(parsePlaceOrderInput(form.values), context) }
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/place-order
function onPlaceOrder(input, placeOrder, context)
  return placeOrder(parsePlaceOrderInput(input), context)

# orders/presentation/widgets/orders-checkout-widget
import { createForm } from "form-library"
import { onPlaceOrder } from "../../bindings/commands/place-order"

component OrdersCheckoutWidget()
  let form = createForm({ schema: PlaceOrderForm, onSubmit: onPlaceOrder })

  return CheckoutForm({ form })
```
