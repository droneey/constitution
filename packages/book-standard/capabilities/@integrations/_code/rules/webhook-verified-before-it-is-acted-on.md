---
level: must
fact-type: occurrence-causes-occurrence
about: {role: cause, concept: webhook}
with: []
tightens: null
---

Every **webhook** from a sender that signs is acted on only once one of its **webhook signatures** verifies. It verifies with the sender's **secret** or public key, and in Standard **Webhooks**' **format** the signed content is `webhook-id`, `webhook-timestamp` and the **raw body** joined by full stops, checked against each **webhook signature** `webhook-signature` lists.

## Why

Anyone who finds the address can post to it, and a sender rotating its secret signs with both for a while, so a check against only one signature refuses genuine deliveries.

## Examples

```pseudo title="Avoid"
# payments/presentation/bindings/commands/on-provider-webhook
function onProviderWebhook(request, recordProviderEvent, context)
  let event = parseProviderEvent(request.rawBody)  # anyone who finds the address is believed

  await recordProviderEvent({ deliveryId: request.headers["webhook-id"], event }, context)

  return noContent()
```

```pseudo title="Prefer"
# payments/presentation/bindings/commands/on-provider-webhook
function onProviderWebhook(request, recordProviderEvent, context)
  let delivery = verifyWebhook(request.headers, request.rawBody, { secrets: webhookSecrets, window: webhookWindow, now: clock.readTime() })

  if delivery is Unverified then
    return unauthorized()

  await recordProviderEvent({ deliveryId: delivery.id, event: parseProviderEvent(delivery.body) }, context)

  return noContent()
```
