---
level: should
fact-type: code-holds-resource
about: {role: holder, concept: schema-migration}
with: []
tightens: null
---

Every **schema migration** of a **store** in use holds no **lock** that stops the **store**'s **writes** for longer than the bound stated for that **store**. Ways to meet it include a **lock** **timeout**, an index built without blocking **writes** where the **engine** can, and a backfill left to a **run** of its own in bounded batches.

## Why

A schema migration that waits for or holds a lock on a busy table stops every write behind it, and a backfill in the schema migration's transaction holds that lock for its whole length. How long a store's writes may stop differs from one store to another, so the bound is stated for each store.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/migrations/0013-index-orders-by-customer
function up(schema)
  schema.createIndex("orders", ["customer_id"])  # blocks every write until built
```

```pseudo title="Prefer"
# orders/infrastructure/database/migrations/0013-index-orders-by-customer
let lockTimeout = seconds(3)

function up(schema)
  schema.setLockTimeout(lockTimeout)
  schema.createIndex("orders", ["customer_id"], { blocksWrites: false })
```
