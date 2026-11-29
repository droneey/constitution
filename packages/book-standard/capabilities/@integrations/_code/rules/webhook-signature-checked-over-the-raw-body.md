---
level: must
fact-type: code-compares-value
about: {role: value, concept: webhook-signature}
with: []
tightens: null
---

Every **webhook signature** is checked over its **webhook**'s **raw body**, never over a form a **framework** parsed and wrote again.

## Why

A body parsed and written again differs from the bytes signed by a space or the order of its keys, so the genuine delivery fails its check.

## Examples

```pseudo title="Avoid"
# payments/presentation/bindings/commands/on-provider-webhook
let delivery = verifyWebhook(request.headers, stringify(request.json), { secrets: webhookSecrets, window: webhookWindow, now: clock.readTime() })  # bytes the framework wrote again
```

```pseudo title="Prefer"
# payments/presentation/bindings/commands/on-provider-webhook
let delivery = verifyWebhook(request.headers, request.rawBody, { secrets: webhookSecrets, window: webhookWindow, now: clock.readTime() })
```
