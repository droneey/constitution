---
level: must
fact-type: value-held-in-runtime-entity
about: {role: value, concept: state}
with: []
tightens: null
---

Every **saga**'s **state** outlives its **program's stop**, never kept in memory alone.

## Why

A saga whose state lives only in memory stops half done with its program, with no record of which steps landed or how to undo them — the saga pattern, and a process manager.

## Examples

```pseudo title="Avoid"
# composition/checkout/infrastructure/memory/checkout-saga-repository.adapter
let sagas = new Map()

function save(saga, events, context)
  sagas.set(saga.id, saga)
```

```pseudo title="Prefer"
# composition/checkout/infrastructure/database/checkout-saga-repository.adapter
function save(saga, events, context)
  call client.transaction(function(tx)
    call tx.upsert(CheckoutSagaSchema, convertToRow(saga))
    call tx.insertAll(OutboxSchema, events.map(convertToOutboxRow))
  , context)
```
