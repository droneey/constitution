---
level: should
fact-type: occurrence-precedes-occurrence
about: {role: later, concept: webhook}
with: []
tightens: null
---

Every **webhook** is processed after its acknowledgement, never while its sender waits. Exempt: a **webhook** whose sender waits for an **answer** decided from it, beyond its acknowledgement, such as a card authorization's approval.

## Why

A sender gives up within seconds and sends again, so processing before the answer turns every slow delivery into a storm of repeats.

## Examples

```pseudo title="Avoid"
# payments/presentation/bindings/commands/on-provider-webhook
function onProviderWebhook(request, settleCharge, context)
  let delivery = verifyWebhook(request.headers, request.rawBody, { secrets: webhookSecrets, window: webhookWindow, now: clock.readTime() })

  if delivery is Unverified then
    return unauthorized()

  await settleCharge(convertToInput(delivery), context)  # the sender waits for the whole settlement

  return noContent()
```

```pseudo title="Prefer"
# payments/presentation/bindings/commands/on-provider-webhook
function onProviderWebhook(request, recordProviderEvent, context)
  let delivery = verifyWebhook(request.headers, request.rawBody, { secrets: webhookSecrets, window: webhookWindow, now: clock.readTime() })

  if delivery is Unverified then
    return unauthorized()

  await recordProviderEvent(convertToInput(delivery), context)

  return noContent()

# payments/presentation/jobs/settle-recorded-charges
schedule("settle-recorded-charges", { every: seconds(10), missed: skip, overlapping: skip },
  function(tick, context)
    await settleRecordedCharges({}, context))
```
