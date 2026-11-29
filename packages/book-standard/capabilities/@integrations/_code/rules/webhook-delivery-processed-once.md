---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: webhook}
with: []
tightens: null
---

Every **webhook** delivery is acted on once, known by an **identifier** its **webhook signature** covers or its read-back returns. Such **identifiers** include `webhook-id` in Standard **Webhooks**' **format**, an **event**'s **identifier** in the signed **raw body**, the **webhook signature** itself where the sender signs no timestamp, and what the read-back of an unsigned **webhook** returns.

## Why

A sender redelivers whatever it did not see acknowledged, and an effect run for each copy repeats a payment or a message — the idempotent receiver.

## Examples

```pseudo title="Avoid"
# payments/application/use-cases/commands/record-provider-event.use-case
function createRecordProviderEvent({ providerInbox })
  return function(input, context)
    await providerInbox.add(input.event, context)  # each redelivery processed again
```

```pseudo title="Prefer"
# payments/application/use-cases/commands/record-provider-event.use-case
function createRecordProviderEvent({ providerInbox })
  return function(input, context)
    await providerInbox.addOnce(input.deliveryId, input.event, context)
```
