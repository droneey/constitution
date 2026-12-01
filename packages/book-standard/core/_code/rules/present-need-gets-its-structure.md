---
level: should
fact-type: artefact-justified-by-need
about:
  role: need
  concept: present-need
with: []
tightens: null
---

Every **present need** has the **structure** it demands for as long as the need stands, never a **concept** or a **decision** left as a plain **string**, a flag or a repeated **branch**. A **present need** that a known pattern answers takes that pattern, never one invented for it.

## Why

A need with no structure of its own is handled again wherever it is met, and each copy of the handling drifts from the others.

## Examples

```pseudo title="Avoid"
if order.status == "shipped" or order.status == "delivered" then
  return CannotCancelError({ orderId: order.id })

if order.status == "shipped" or order.status == "delivered" then
  return formatLabel("in transit")
```

```pseudo title="Prefer"
enum OrderStatus { Placed, Paid, Shipped, Delivered }

function checkHasLeftTheWarehouse(status)
  return status in [OrderStatus.Shipped, OrderStatus.Delivered]

if checkHasLeftTheWarehouse(order.status) then
  return CannotCancelError({ orderId: order.id })
```
