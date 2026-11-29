---
level: should
fact-type: code-lies-in-code
about: {role: part, concept: function}
with: []
tightens: null
---

Every **parse** or **conversion** from an **outside system**'s own **shape**, such as a response or a row but never the **text** of one **value** such as an amount's, is held by the **code** that reaches that system.

## Why

A type that parses or converts an outside system's shape changes with that system, while the code that reaches the system already changes with it, so the change stays in one place.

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
