---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: aggregate
with: []
tightens: null
---

Every **aggregate** holds another only by its **identifier**, never as a copy of its **state** or a reference to it.

## Why

A copy of another aggregate goes stale at the other's next change and tempts a change of both at once where no invariant asks it, while an identifier keeps each its own boundary of consistency — reference other aggregates by identity. A rule that needs both is decided by a transition handed the values it needs of the other, or by a domain service.

## Examples

```pseudo title="Avoid"
# sales/domain/order/entities/order.aggregate
type Order = {
  id: OrderId,
  customer: Customer,
  lines: OrderLine[]
}
```

```pseudo title="Prefer"
# sales/domain/order/entities/order.aggregate
type Order = {
  id: OrderId,
  customerId: CustomerId,
  lines: OrderLine[]
}

# sales/domain/order/transitions/order.transitions
function place(orderId, lines, { customerId, isCustomerBlocked })
  if isCustomerBlocked then
    throw new CustomerBlockedError(customerId)

  return { id: orderId, customerId, lines }
```
