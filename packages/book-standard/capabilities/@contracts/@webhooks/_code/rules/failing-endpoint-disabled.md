---
level: should
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: receiving-endpoint}
with: []
tightens: null
---

Every **receiving endpoint** whose **webhooks** keep failing past a period the project sets is disabled.

## Why

A receiver gone for good is otherwise called for ever, spending the sender's retries and holding back nothing but its own queue, a cost to the sender alone, which is why the specification only recommends disabling it — Standard Webhooks.

## Examples

```pseudo title="Avoid"
function onDeliveryFailed(endpoint, webhook, attempt)
  call scheduleRetry(webhook, attempt + 1)
```

```pseudo title="Prefer"
let failingPeriodBeforeDisable = 5 days

function onDeliveryFailed(endpoint, webhook, attempt)
  if clock.readTime() - endpoint.failingSince > failingPeriodBeforeDisable then
    call disableEndpoint(endpoint, DisableReason.KeptFailing)
    call holdAsFailed(webhook)
    return

  call scheduleRetry(webhook, attempt + 1)
```
