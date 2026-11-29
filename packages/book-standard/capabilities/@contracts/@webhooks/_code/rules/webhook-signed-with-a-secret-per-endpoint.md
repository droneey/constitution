---
level: must
fact-type: call-carries-value
about: {role: call, concept: webhook}
with: []
tightens: null
---

Every **receiving endpoint**'s **webhooks** are signed with a **secret** or a signing key of that **endpoint**'s own.

## Why

A secret shared between receivers lets each of them forge webhooks to the others, and one leak of a secret or a signing key forces a rotation at every receiver.

## Examples

```pseudo title="Avoid"
function registerEndpoint(owner, url)
  return endpoints.add({ owner, url, secret: config.webhookSecret })
```

```pseudo title="Prefer"
function registerEndpoint(owner, url)
  return endpoints.add({ owner, url, secret: createWebhookSecret() })
```
