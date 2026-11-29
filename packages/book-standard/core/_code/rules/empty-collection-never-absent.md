---
level: must
fact-type: value-written-in-format
about: {role: value, concept: collection}
with: []
tightens: null
---

Every empty **collection** is empty, never absent. Exempt: an empty **collection** whose spelling an **outside format**, or an API the **code** calls, imposes.

## Why

An empty collection spelled as absent is a second spelling of absence, so every caller checks twice before it can loop over nothing.

## Examples

```pseudo title="Avoid"
function listOpenOrders(customer) -> List<Order> | <absent>
  if customer.orders is empty then
    return <absent>

  return customer.orders.filter(checkIsOpen)
```

```pseudo title="Prefer"
function listOpenOrders(customer) -> List<Order>
  return customer.orders.filter(checkIsOpen)
```
