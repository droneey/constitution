---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: changed
  concept: receiving-endpoint
with: []
tightens: null
---

Every **receiving endpoint** the **program** disables has its owner told that it was disabled and why. Every **receiving endpoint** whose **webhooks** keep failing past a period the project sets is disabled.

## Why

A receiver disabled in silence stops getting webhooks with nobody aware, so its owner learns of it from the data that never arrived — Standard Webhooks.

## Examples

```pseudo title="Avoid"
function disableEndpoint(endpoint, reason)
  call endpoints.disable(endpoint.id, reason)
```

```pseudo title="Prefer"
function disableEndpoint(endpoint, reason)
  call endpoints.disable(endpoint.id, reason)
  call mailer.send(endpoint.owner.email, composeEndpointDisabledNotice(endpoint.url, reason))
```
