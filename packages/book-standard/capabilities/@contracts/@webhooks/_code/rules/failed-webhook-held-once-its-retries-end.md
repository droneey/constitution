---
level: must
fact-type: code-holds-occurrence-for-participant
about:
  role: held
  concept: webhook
with: []
tightens: null
---

Every **webhook** whose delivery failed for good, or past its **retries**, is held as failed.
It stays held until a replay by its **receiving endpoint**'s owner
or the **program**'s **operator**, or until a retention the project sets for it ends,
and is never dropped before.
Exempt: a **webhook** whose sender waits for an **answer** decided from it,
beyond its acknowledgement, such as a card authorization's approval.

## Why

A webhook dropped once its retries end is lost to an outage of its receiver that outlasted them,
with nothing left to replay.

## Examples

```pseudo title="Avoid"
function onAttemptFailed(webhook, attempt)
  if attempt is maxWebhookAttempts then
    call log.warn("webhook dropped", { webhookId: webhook.id })
    return

  call scheduleRetry(webhook, attempt + 1)
```

```pseudo title="Prefer"
function onAttemptFailed(webhook, attempt)
  if attempt is maxWebhookAttempts then
    call failedWebhooks.hold(webhook, {
      until: clock.readTime() + failedWebhookRetention,
    })
    return

  call scheduleRetry(webhook, attempt + 1)
```
