---
level: must
fact-type: artefact-copies-artefact
about:
  role: copy
  concept: schema
with: []
tightens: null
---

Every **schema** over one of the **program**'s **types** derives its **values** from that **type** or is checked against the **type** it produces. That check holds it to the **type** exactly: the **schema**'s **output** and the **type** are each assignable to the other.

## Why

A schema stricter or looser than its type locks out, or lets in, what the program does not mean, and drifts from the type the first time one of them changes — a single source of truth.

## Examples

```pseudo title="Avoid"
# orders/domain/order/value-objects/order-status.value-object
enum OrderStatus { Draft, Paid, Shipped, Cancelled }

# orders/presentation/schemas/order-filter.schema
let orderFilterSchema = object({
  status: oneOf(["draft", "paid", "shipped"]),
})
```

```pseudo title="Prefer"
# orders/domain/order/value-objects/order-status.value-object
enum OrderStatus { Draft, Paid, Shipped, Cancelled }

# orders/presentation/schemas/order-filter.schema
let orderFilterSchema = object({
  status: oneOf(OrderStatus.members),
})
```
