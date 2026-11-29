---
level: should
fact-type: name-conveys-meaning
about: {role: name, concept: name}
with: []
tightens: null
---

Every **name**'s grammatical number is the number of **values** it holds: a **collection**'s **name** is plural and an item's singular, destructured **names** included. Exempt: the **name** of a **type** whose **value** is a **collection**.

## Why

A name in the wrong number makes a reader take a list for one of its elements or the reverse.

## Examples

```pseudo title="Avoid"
let order = listOrders(customer)

for each orders in order
  shipOrder(orders)
```

```pseudo title="Prefer"
let orders = listOrders(customer)

for each order in orders
  shipOrder(order)
```
