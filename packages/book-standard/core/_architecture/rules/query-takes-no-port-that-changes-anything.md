---
level: must
fact-type: code-receives-dependency
about:
  role: code
  concept: query
with: []
tightens: null
---

No **query** takes a **port** that changes something, as a mailer, the **event port**, the **progress reporter** or a **port** that writes files does, which a clock and the **fault reporter** do not. Nor does it call a **command**: a **composition module**'s **query** calls only the **queries** of the **features** it composes and the **ports** of its **composition module**'s own **read side** through which it reads its own **saga**'s **state**.

## Why

A query that reaches a port that changes something can change what it only meant to read, and is no longer safe to run twice — command–query separation. A port of neither side that changes nothing, as a clock or the fault reporter, either side may take.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/queries/find-order.use-case
function createFindOrder({ orderQueries, auditLog })
  return function(input, context)
    call auditLog.append(OrderViewed({ orderId: input.orderId }), context)
    return call orderQueries.find(input.orderId, context)
```

```pseudo title="Prefer"
# orders/application/use-cases/queries/find-order.use-case
function createFindOrder({ orderQueries })
  return function(input, context)
    return call orderQueries.find(input.orderId, context)
```
