---
level: must
fact-type: call-carries-value
about:
  role: call
  concept: call
with: []
tightens: null
---

Every **call** made with an **issued key** is attributed to that key.

## Why

Only attribution says what a leaked key did.

## Examples

```pseudo title="Avoid"
function findActorByKey(presented, issuedKeyStore, now)
  let key = issuedKeyStore.findUsable(sha256(presented), now)

  if key is <absent> then
    throw new InvalidIssuedKeyError()

  return { accountId: key.ownerId }   # every key of the account looks alike
```

```pseudo title="Prefer"
function findActorByKey(presented, issuedKeyStore, now)
  let key = issuedKeyStore.findUsable(sha256(presented), now)

  if key is <absent> then
    throw new InvalidIssuedKeyError()

  return { accountId: key.ownerId, issuedKeyId: key.id }
```
