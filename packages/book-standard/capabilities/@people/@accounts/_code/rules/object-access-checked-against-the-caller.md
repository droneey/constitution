---
level: must
fact-type: occurrence-precedes-occurrence
about:
  role: later
  concept: access
with: []
tightens: null
---

Every **access** to an object a **request** names by its **identifier** is checked against the
caller on every **request**.
Such an object is an order or a patient's record, for one, and being signed in grants no object.

## Why

A caller who changes the identifier in a request otherwise reads or changes someone else's object —
the OWASP API Security Top 10.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/queries/get-order.use-case
function createGetOrder({ orderQueries })
  return function(input, context)
    let order = orderQueries.find(input.orderId, context)

    if order is <absent> then   # any signed-in customer reads any order
      throw new OrderNotFoundError(input.orderId)

    return order
```

```pseudo title="Prefer"
# orders/application/use-cases/queries/get-order.use-case
function createGetOrder({ orderQueries })
  return function(input, context)
    let order = orderQueries.find(input.orderId, context)

    if order is <absent> or order.customerId is not context.actor.customerId then
      throw new OrderNotFoundError(input.orderId)

    return order
```
