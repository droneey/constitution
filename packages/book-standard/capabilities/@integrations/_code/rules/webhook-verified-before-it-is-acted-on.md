---
level: must
fact-type: occurrence-causes-occurrence
about:
  role: cause
  concept: webhook
with: []
tightens: null
---

Every **webhook** is acted on only once its sender's word is verified, by a **webhook signature** or by a read-back. One from a sender that signs is acted on only once one of its **webhook signatures** verifies, with the sender's **secret** or public key, over its **raw body**, never over a form a **framework** parsed and wrote again. In Standard **Webhooks**' **format** the signed content is `webhook-id`, `webhook-timestamp` and the **raw body** joined by full stops, checked against each **webhook signature** `webhook-signature` lists. Where its sender signs a timestamp, it is accepted only while that timestamp lies within a window the project sets, checked as it is received. One from a sender that signs nothing is acted on only through what the **program** reads back from the sender, never by its own content.

## Why

Anyone who finds the address can post to it, a body parsed and written again differs from the bytes signed, and a delivery whose age no window bounds is replayed by whoever captured it — Standard Webhooks.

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
