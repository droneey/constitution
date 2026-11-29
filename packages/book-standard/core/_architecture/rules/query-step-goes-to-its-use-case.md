---
level: should
fact-type: code-lies-in-artefact
about: {role: code, concept: use-case}
with: []
tightens: null
---

Every step a **query** of a **feature** gains later goes to its **use case**.

## Why

An operation with no use case is reached by each interface its own way, so a step it gains later lands in one interface and is missed by the others — the service layer pattern.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/queries/show-order
function showOrder(request, orderQueries)
  return orderQueries.find(request.params.orderId)
```

```pseudo title="Prefer"
# orders/application/use-cases/queries/get-order.use-case
function createGetOrder({ orderQueries })
  return function(input, context)
    return orderQueries.find(input.orderId, context)

# orders/presentation/bindings/queries/show-order
function showOrder(request, getOrder, context)
  let input = parseGetOrderInput(request.params)

  return ok(getOrder(input, context))
```
