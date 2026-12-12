---
level: should
fact-type: code-receives-dependency
about:
  role: code
  concept: domain-service
with: []
tightens: null
---

No **domain service** takes a **port**.
It decides only on the **values** it is handed.

## Why

A service that asks a port mixes the decision with the effect,
so its decision is proven only through a fake of the port,
while one handed what it decides on is proven on plain values — the domain service pattern,
in its stricter form that takes no port, and a functional core in an imperative shell.

## Examples

```pseudo title="Avoid"
# orders/domain/allocation/services/order-allocation.service
function allocate(order, stockRepository, context)
  let stock = call stockRepository.findForSkus(Order.listSkus(order), context)
  return pickWarehouse(order, stock)
```

```pseudo title="Prefer"
# orders/domain/allocation/services/order-allocation.service
function allocate(order, stock)
  return pickWarehouse(order, stock)

# orders/application/use-cases/commands/allocate-order.use-case
let stock = call stockRepository.findForSkus(Order.listSkus(order), context)
let allocation = allocate(order, stock)
```
