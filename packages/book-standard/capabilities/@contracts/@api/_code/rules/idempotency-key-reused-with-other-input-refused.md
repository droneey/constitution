---
level: must
fact-type: call-carries-value
about: {role: call, concept: api-request}
with: []
tightens: null
---

Every **API request** that carries an **idempotency key** already seen with other input is refused as a reused key. It is never run and never given the first **answer**. Exempt: an **API request** whose **idempotency key** is a creation's own **identifier**, sent to an **operation** that also replaces what it names, which the other input replaces.

## Why

A key reused with another body is its caller's bug, and the first answer given to it tells that caller its new write took effect when nothing was done.

## Examples

```pseudo title="Avoid"
let seen = idempotencyKeys.find(context.actor.clientId, request.idempotencyKey)

if seen is not <absent> then
  return seen.answer
```

```pseudo title="Prefer"
let seen = idempotencyKeys.find(context.actor.clientId, request.idempotencyKey)

if seen is not <absent> then
  if seen.inputHash is not hash(request.input) then
    throw new IdempotencyKeyReusedError(request.idempotencyKey)

  return seen.answer
```
