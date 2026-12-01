---
level: must
fact-type: occurrence-precedes-occurrence
about:
  role: later
  concept: webhook
with: []
tightens: null
---

Every **webhook** is received by the inbox pattern. It is acknowledged only once it is verified and durably recorded. It is processed after its acknowledgement, never while its sender waits. Each delivery is acted on once, known by an **identifier** its **webhook signature** covers or its read-back returns, such as `webhook-id` in Standard **Webhooks**' **format**. Exempt: from the second and third sentences, a **webhook** whose sender waits for an **answer** decided from it, beyond its acknowledgement, such as a card authorization's approval.

## Why

A webhook acknowledged before it is recorded is lost, one processed while its sender waits is sent again, and a redelivery run for each copy repeats a payment — the idempotent receiver.

## Examples

```pseudo title="Avoid"
# payments/presentation/bindings/commands/on-provider-webhook
function onProviderWebhook(request, recordProviderEvent, context)
  let delivery = verifyWebhook(request.headers, request.rawBody, { secrets: webhookSecrets, window: webhookWindow, now: clock.readTime() })

  if delivery is Unverified then
    return unauthorized()

  runLater(function() recordProviderEvent(convertToInput(delivery), context))  # acknowledged before it is kept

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
```
