---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: store}
with: []
tightens: null
---

While the **program** owns a **store**, every change to the **store's schema** is made by a **schema migration**, never by hand nor by a sync from the **program**'s **code** at its start.

## Why

A change made by hand or by a sync exists in one store and in no history, so the next deployment environment differs and nobody can say how.

## Examples

```pseudo title="Avoid"
# root/orders
let client = new StoreClient(config.databaseUrl)

await client.syncSchema([OrderSchema, OrderLineSchema])  # alters the store as the program starts
```

```pseudo title="Prefer"
# orders/infrastructure/database/migrations/0007-add-order-note
function up(schema)
  schema.addColumn("orders", "note", text().nullable())
```
