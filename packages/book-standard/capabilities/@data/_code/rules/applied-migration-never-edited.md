---
level: must
fact-type: activity-changes-artefact
about: {role: artefact, concept: schema-migration}
with: []
tightens: null
---

No **schema migration** applied to a shared **store** is ever edited or removed. A correction is a new **schema migration**.

## Why

The stores that already ran it keep its old version, and the schema then differs by deployment environment with no schema migration to tell.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/migrations/0007-add-order-note
function up(schema)
  schema.addColumn("orders", "note", text({ maxLength: 500 }).nullable())  # was 200 when production ran it
```

```pseudo title="Prefer"
# orders/infrastructure/database/migrations/0007-add-order-note
function up(schema)
  schema.addColumn("orders", "note", text({ maxLength: 200 }).nullable())

# orders/infrastructure/database/migrations/0008-widen-order-note
function up(schema)
  schema.alterColumn("orders", "note", text({ maxLength: 500 }).nullable())
```
