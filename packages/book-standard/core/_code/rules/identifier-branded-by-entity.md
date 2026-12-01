---
level: should
fact-type: value-has-type
about:
  role: value
  concept: identifier
with: []
tightens: null
---

Every **entity**'s **identifier** has a **type** of its own, its **entity**'s.

## Why

Two identifiers of one primitive type are swapped silently, while a distinct type is rejected where another's is expected.

## Examples

```pseudo title="Avoid"
type OrderId = String
type UserId = String

function cancelOrder(orderId: OrderId)
  ...

call cancelOrder(user.id)  # compiles
```

```pseudo title="Prefer"
type OrderId = Brand<String, "Order">
type UserId = Brand<String, "User">

function cancelOrder(orderId: OrderId)
  ...
```
