---
level: should
fact-type: artefact-reaches-artefact
about: {role: reacher, concept: presentation}
with: []
tightens: null
---

Every **feature**'s **presentation** calls and renders only the **operations** and **units** its own **feature** offers. Exempt: a **composition module**'s **presentation**.

## Why

A presentation that calls or renders past what it serves is tied to features it does not serve, and changes whenever they do.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/queries/show-order
function showOrder(request, { getOrder, getInvoice }, context)
  let order = getOrder(parseGetOrderInput(request.params), context)
  let invoice = getInvoice(parseGetInvoiceInput({ orderId: order.id }), context)

  return ok({ order, invoice })
```

```pseudo title="Prefer"
# orders/presentation/bindings/queries/show-order
function showOrder(request, { getOrder }, context)
  return ok(getOrder(parseGetOrderInput(request.params), context))

# presentation/screens/order-screen
function showOrderScreen(request, { getOrder, getInvoice }, context)
  let order = getOrder(parseGetOrderInput(request.params), context)
  let invoice = getInvoice(parseGetInvoiceInput({ orderId: order.id }), context)

  return page({ order, invoice })
```
