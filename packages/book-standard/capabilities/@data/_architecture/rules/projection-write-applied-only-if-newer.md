---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: write}
with: []
tightens: null
---

Every **write** to a **projection** takes effect only when its **aggregate version** is newer than the one the **projection** holds of that **aggregate**. A **write** at that version or an older one does nothing.

## Why

An event is handed on at least once, so one handed on again after its write landed, as after a lost acknowledgement, writes its change a second time, and a total it feeds counts it twice — the idempotent receiver.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/order-summary-projection.adapter
write: function(summary, context)
  await client.upsert(OrderSummarySchema, convertToSummaryRow(summary),
    { signal: context.signal })  # an older or repeated write lands again
```

```pseudo title="Prefer"
# orders/infrastructure/database/order-summary-projection.adapter
write: function(summary, context)
  await client.upsert(OrderSummarySchema, convertToSummaryRow(summary), {
    onlyWhere: matchStoredVersionBelow(summary.version),
    signal: context.signal
  })
```
