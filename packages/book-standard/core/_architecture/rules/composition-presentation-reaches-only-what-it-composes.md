---
level: should
fact-type: artefact-reaches-artefact
about: {role: reacher, concept: presentation}
with: []
tightens: null
---

Every **composition module**'s **presentation** calls and renders only the **operations** its **composition module** offers and the **units** of the **features** it composes.

## Why

A presentation that calls or renders past what it serves is tied to features it does not serve, and changes whenever they do.

## Examples

```pseudo title="Avoid"
# composition/checkout/presentation/bindings/queries/show-checkout
function showCheckout(request, { getCheckout, getShippingRates }, context)
  ...                      getShippingRates: features/shipping, which checkout does not compose
```

```pseudo title="Prefer"
# composition/checkout/presentation/bindings/queries/show-checkout
function showCheckout(request, { getCheckout }, context)
  return ok(getCheckout(parseGetCheckoutInput(request.params), context))
```
