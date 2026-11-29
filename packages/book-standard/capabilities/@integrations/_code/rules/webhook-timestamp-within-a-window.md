---
level: must
fact-type: occurrence-has-measure
about: {role: occurrence, concept: webhook}
with: []
tightens: null
---

Where its sender signs a timestamp, every **webhook** is accepted only while that timestamp lies within a window the project sets. The window is checked as the **webhook** is received, so a **webhook** recorded in time is processed later all the same.

## Why

A delivery whose timestamp the signature does not cover, or whose age no window bounds, is replayed by whoever captured it.

## Examples

```pseudo title="Avoid"
# libs/standard-webhooks/verify-webhook
function verifyWebhook(headers, rawBody, { secrets })
  if not matchesSignature(headers, rawBody, secrets) then
    return Unverified

  return Verified({ id: headers["webhook-id"], body: rawBody })  # a captured delivery replays for ever
```

```pseudo title="Prefer"
# libs/standard-webhooks/verify-webhook
function verifyWebhook(headers, rawBody, { secrets, window, now })
  if not matchesSignature(headers, rawBody, secrets) then
    return Unverified

  if computeDistance(parseInstant(headers["webhook-timestamp"]), now) > window then
    return Unverified

  return Verified({ id: headers["webhook-id"], body: rawBody })
```
