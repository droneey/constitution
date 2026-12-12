---
level: should
fact-type: code-lies-in-code
about:
  role: part
  concept: function
with: []
tightens: null
---

Every **parse** or **conversion** from an **outside system**'s own **shape** is held by the **code**
that reaches that system.
It holds for a response or a row, never for the **text** of one **value** such as an amount's.
Every rendering of a **value** for a **person**, such as its **text** in a **locale**,
is held by the **code** that shows it to that **person**.

## Why

A type that parses an outside system's shape, or renders itself for a person,
changes with that system or with every screen and locale that shows it,
while the code that reaches the system or shows the value already changes with them,
so the change stays in one place.

## Examples

```pseudo title="Avoid"
# orders/domain/order/entities/order.aggregate
type Order = { id: OrderId, total: Money }
  function convertFromRow(row) -> Order
```

```pseudo title="Prefer"
# orders/infrastructure/database/sql-order-repository.adapter
function convertToOrder(row) -> Order
```
