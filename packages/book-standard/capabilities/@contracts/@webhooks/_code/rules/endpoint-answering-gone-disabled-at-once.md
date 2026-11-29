---
level: should
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: receiving-endpoint}
with: []
tightens: null
---

Every **receiving endpoint** that answers a **webhook** `410 Gone` is disabled at once, with no **retry**.

## Why

A `410` is the receiver saying it wants no more webhooks from this sender, which Standard Webhooks says a sender should honour, so a retry after one sends what the receiver refused and keeps calling an endpoint that asked to be dropped — Standard Webhooks.

## Examples

```pseudo title="Avoid"
when response.status
  is 2xx then call markDelivered(webhook)
  else call scheduleRetry(webhook, attempt + 1)
```

```pseudo title="Prefer"
when response.status
  is 2xx then call markDelivered(webhook)
  is 410 then
    call disableEndpoint(endpoint, DisableReason.Gone)
    call holdAsFailed(webhook)
  else call scheduleRetry(webhook, attempt + 1)
```
