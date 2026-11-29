---
level: must
fact-type: value-built-by-code
about: {role: value, concept: value}
with: []
tightens: null
---

Every **value** with an **invariant** and a **starting transition** is built only through that transition, its **rebuild from storage** and the **functions** that change it.

## Why

A value with a starting transition built around its transition, its rebuild and its changes can exist invalid, so every caller checks it again, and the one that forgets passes it on — parse, don't validate.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/import-orders.use-case
let order = Order({ id, status: Paid, lines: [] })
```

```pseudo title="Prefer"
# orders/domain/order/transitions/order.transitions
function place(customer, lines) -> Order | EmptyOrderError

# orders/infrastructure/database/sql-order-repository.adapter
let order = Order.restore(record)
```
