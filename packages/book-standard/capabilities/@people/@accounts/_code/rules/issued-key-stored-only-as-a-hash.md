---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: issued-key
with: []
tightens: null
---

Every **issued key** is kept by the **program** only as a hash.

## Why

A key kept in clear is handed to whoever reads the store, one leak away from every call it allows.

## Examples

```pseudo title="Avoid"
function issueKey(ownerId, issuedKeyStore, random)
  let key = random.generateIssuedKey()

  issuedKeyStore.save({ ownerId: ownerId, key: key })   # every key in clear in the store

  return key
```

```pseudo title="Prefer"
function issueKey(ownerId, issuedKeyStore, random)
  let key = random.generateIssuedKey()

  issuedKeyStore.save({ ownerId: ownerId, keyHash: sha256(key) })

  return key
```
