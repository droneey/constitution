---
level: must
fact-type: name-opens-with-word
about:
  role: name
  concept: function-name
with: []
tightens: null
---

The **function name** of every **rebuild from storage** opens with `${parameter.rebuild-word}`.

## Why

A rebuild named like any other function reads as one more way to make a new value,
and the check that keeps rebuilds out of use cases, which knows them by their names, passes it.

## Examples

```pseudo title="Avoid"
# orders/domain/order/entities/order.aggregate
function toOrder(stored) -> Order
```

```pseudo title="Prefer"
# orders/domain/order/entities/order.aggregate
function restoreOrder(stored) -> Order
```
