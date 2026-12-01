---
level: must
fact-type: name-ends-with-word
about:
  role: word
  concept: role-word
with: []
tightens: role-word-ends-the-name
---

Every **store schema file**'s **role word**, `Schema`, ends each spelling of its **name**: the **file**'s **mark**, as in `order.schema`, and the **name** of the **type** it declares, as in `OrderSchema`. Exempt: the **role word** in an **imposed name**.

## Why

A store schema file named off its mark is missed by the tool that finds the store's schema by its name, so the schema migration that tool generates drops what the file declares, and a type of the store's schema named as the thing of the domain it stores, such as `Order`, is taken for the domain's own type where both are imported.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/models/order
let Order = table("orders", {
  id: text().primaryKey(),
  customerId: text(),
  totalCents: integer()
})
```

```pseudo title="Prefer"
# orders/infrastructure/database/models/order.schema
let OrderSchema = table("orders", {
  id: text().primaryKey(),
  customerId: text(),
  totalCents: integer()
})
```
