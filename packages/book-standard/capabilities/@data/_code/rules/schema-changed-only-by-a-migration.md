---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: changed
  concept: store
with: []
tightens: null
---

While the **program** owns a **store**, every change to the **store's schema** is made by a versioned **schema migration**. None is made by hand, nor by a sync from the **program**'s **code** at its start. Every **schema migration** of a **store** several instances share is applied by one **run**, never by each instance as it boots. A **schema migration** drops, renames or changes the meaning of a part of the **store's schema** only once no running release of any **program** that reads or writes the **store** still uses it, an older **release of the program** during a rolling deploy included. No **schema migration** applied to a **store** several instances share is ever edited or removed, and a correction is a new **schema migration**. Every **schema migration** of such a **store** is applied before the **release of the program** that needs it starts. Every **schema migration** of a **store** in use stops the **store**'s **writes** for no longer than the bound stated for that **store**. Every **schema migration** is proven on the **store**'s real **engine** by a **check** that applies it, with the others since the last **release of the program**, to that release's **schema**. Exempt: from the fourth sentence, a **store** whose every reader and writer stops while it runs, such as an embedded database's that its one **program** applies as it opens it.

## Why

A schema changed outside its migrations differs by deployment environment with no history, an instance that migrates as it boots needs the right to alter the schema in its everyday credential, and a migration that drops what the release still running beside it reads fails every request it serves — the expand–contract pattern.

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
