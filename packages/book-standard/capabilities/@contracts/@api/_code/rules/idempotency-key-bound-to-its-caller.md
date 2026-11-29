---
level: must
fact-type: value-held-in-runtime-entity
about: {role: value, concept: idempotency-key}
with: []
tightens: null
---

Every **idempotency key** the server keeps is bound to the caller that sent it. A repeat from another caller never gets its stored **answer**.

## Why

A key shared across callers hands one caller's stored answer, with whatever it holds, to another who guessed or reused the key.

## Examples

```pseudo title="Avoid"
function capturePayment(request, context)
  let seen = idempotencyKeys.find(request.idempotencyKey)

  if seen is not <absent> then
    return seen.answer
  ...
```

```pseudo title="Prefer"
function capturePayment(request, context)
  let seen = idempotencyKeys.find(context.actor.clientId, request.idempotencyKey)

  if seen is not <absent> then
    return seen.answer
  ...
```
