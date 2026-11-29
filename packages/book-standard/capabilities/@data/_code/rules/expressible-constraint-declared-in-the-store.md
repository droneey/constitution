---
level: must
fact-type: store-holds-invariant
about: {role: invariant, concept: invariant}
with: []
tightens: null
---

Every **invariant** over one **stored record** that the **store** can express as a constraint, such as a required **value** or a range, is also declared there, beside the check in the **code**.

## Why

A value written past the code's check, by a script, a fix by hand or a second program, lands unrefused where the store could have refused it, and corrupt data is found only when a later read fails on it.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/models/order-line.schema
let OrderLineSchema = table("order_lines", {
  orderId: text().notNull(),
  sku: text(),
  quantity: integer()
})
```

```pseudo title="Prefer"
# orders/infrastructure/database/models/order-line.schema
let OrderLineSchema = table("order_lines", {
  orderId: text().notNull(),
  sku: text().notNull(),
  quantity: integer().notNull().check(atLeast(minimumQuantity))
})
```
