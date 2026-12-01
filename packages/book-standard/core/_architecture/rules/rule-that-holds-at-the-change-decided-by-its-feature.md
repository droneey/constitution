---
level: must
fact-type: code-makes-decision
about:
  role: decision
  concept: business-rule
with: []
tightens: null
---

Every **rule of the business** that has to hold at the moment of a change is decided by the **command** of the **feature** making the change, never by a composition **command** on the lagging **queries** it read.

## Why

A rule decided on a lagging read across features lets a change through that the feature making it would refuse — command–query responsibility segregation.

## Examples

```pseudo title="Avoid"
# composition/checkout/application/use-cases/commands/reserve-for-order.use-case
let stock = call findStock({ sku: input.sku }, context)

if stock.available < input.quantity then
  throw new OutOfStockError({ sku: input.sku })

call reserveStock({ reservationId: input.reservationId, sku: input.sku, quantity: input.quantity }, context)
```

```pseudo title="Prefer"
# composition/checkout/application/use-cases/commands/reserve-for-order.use-case
call reserveStock({ reservationId: input.reservationId, sku: input.sku, quantity: input.quantity }, context)

# inventory/domain/stock/transitions/stock.transitions
function reserve(stock, { reservationId, quantity })
  if stock.available < quantity then
    throw new OutOfStockError({ sku: stock.sku })
  ...
```
