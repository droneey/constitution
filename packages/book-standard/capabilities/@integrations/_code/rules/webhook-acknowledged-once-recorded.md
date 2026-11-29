---
level: must
fact-type: occurrence-precedes-occurrence
about: {role: later, concept: webhook}
with: []
tightens: null
---

Every **webhook** is acknowledged only once it is verified and durably recorded. Exempt: a **webhook** whose sender waits for an **answer** decided from it, beyond its acknowledgement, such as a card authorization's approval.

## Why

A webhook acknowledged before it is recorded is lost when the program stops in between, and its sender, which saw the acknowledgement, never sends it again.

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
