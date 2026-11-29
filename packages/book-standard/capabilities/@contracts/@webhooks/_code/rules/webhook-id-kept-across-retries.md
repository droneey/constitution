---
level: must
fact-type: call-carries-value
about: {role: call, concept: webhook}
with: []
tightens: null
---

Every **retry** of a **webhook** carries the `webhook-id` of its first **attempt**.

## Why

A receiver drops a repeat only by an identifier it has seen, so a retry with a new one is acted on a second time.

## Examples

```pseudo title="Avoid"
function deliver(webhook, endpoint)
  for attempt in 1..maxWebhookAttempts
    let headers = buildSignedHeaders(createWebhookId(), clock.readTime(), webhook.body, endpoint)
    if send(endpoint.url, webhook.body, headers).succeeded then
      return
    wait retryDelay(attempt)

  call holdAsFailed(webhook)
```

```pseudo title="Prefer"
function deliver(webhook, endpoint)
  for attempt in 1..maxWebhookAttempts
    let headers = buildSignedHeaders(webhook.id, clock.readTime(), webhook.body, endpoint)
    if send(endpoint.url, webhook.body, headers).succeeded then
      return
    wait retryDelay(attempt)

  call holdAsFailed(webhook)
```
