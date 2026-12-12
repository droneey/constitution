---
level: should
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: operation
with: []
tightens: null
---

Every **operation** a **feature** offers has its **use case** in the **application layer**,
however thin, a **query**'s that only calls the **port** it reads through included.

## Why

An operation with no use case is reached by each interface its own way,
so a step it gains later lands in one interface and is missed by the others —
the service layer pattern.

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
