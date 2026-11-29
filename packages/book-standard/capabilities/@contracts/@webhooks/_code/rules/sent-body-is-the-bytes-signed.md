---
level: must
fact-type: call-carries-value
about: {role: call, concept: webhook}
with: []
tightens: null
---

Every **webhook**'s body is sent as the very bytes its signature was computed over.

## Why

A body written again after it was signed, by a serialiser or a framework, fails verification over a single space or the order of its keys.

## Examples

```pseudo title="Avoid"
let signature = sign(endpoint, webhook.id, timestamp, toJson(webhook.payload))

call http.post(endpoint.url, {
  json: webhook.payload,
  headers: buildStandardHeaders(webhook.id, timestamp, signature),
})
```

```pseudo title="Prefer"
let body = toJson(webhook.payload)
let signature = sign(endpoint, webhook.id, timestamp, body)

call http.post(endpoint.url, {
  body: body,
  headers: buildStandardHeaders(webhook.id, timestamp, signature),
})
```
