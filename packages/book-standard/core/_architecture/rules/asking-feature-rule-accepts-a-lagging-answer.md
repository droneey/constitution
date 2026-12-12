---
level: must
fact-type: code-makes-decision
about:
  role: decision
  concept: business-rule
with: []
tightens: null
---

No **rule of the business** that has to hold at the moment of a change is decided on the **answer**
of an **asking port**.

## Why

The adapter of an asking port may answer from data that lags behind the other feature,
so a rule that has to hold at the moment of a change, decided on that answer,
lets through what the other feature would refuse — an anti-corruption layer.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/place-order.use-case
function createPlaceOrder({ orderRepository, stockCheck: StockCheckPort })
  return function(input, context)
    let available = call stockCheck.findAvailable(input.sku, context)

    if available < input.quantity then
      throw new OutOfStockError({ sku: input.sku })

    call orderRepository.save(place(input), context)
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/place-order.use-case
function createPlaceOrder({ orderRepository, stockCheck: StockCheckPort })
  return function(input, context)
    let available = call stockCheck.findAvailable(input.sku, context)

    call orderRepository.save(place(input, { backordered: available < input.quantity }), context)

# inventory/domain/stock/transitions/stock.transitions
function reserve(stock, { reservationId, quantity })
  if stock.available < quantity then
    throw new OutOfStockError({ sku: stock.sku })
  ...
```
