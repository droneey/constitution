---
level: must
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: receiver}
with: []
tightens: null
---

Every **receiver** keeps the keys it has seen for as long as their sender may repeat.

## Why

A receiver that forgets a key before its sender stops repeating lets a late repeat through — the idempotent receiver.

## Examples

```pseudo title="Avoid"
function receiveCharge(request)
  return chargeCard(request.card, request.amount)
```

```pseudo title="Prefer"
function receiveCharge(request)
  let seen = seenCharges.find(request.idempotencyKey)

  if seen is not <absent> then
    return seen

  let charge = chargeCard(request.card, request.amount)
  seenCharges.keep(request.idempotencyKey, charge, for: KEY_RETENTION)

  return charge
```
