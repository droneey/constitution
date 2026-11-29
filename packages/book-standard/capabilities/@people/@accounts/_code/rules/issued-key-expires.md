---
level: must
fact-type: value-has-measure
about: {role: value, concept: issued-key}
with: []
tightens: credential-short-lived
---

Every **issued key** expires within a bound the project sets.

## Why

A key that lives for ever is a breach waiting for one leak, however long ago its holder stopped using it.

## Examples

```pseudo title="Avoid"
function issueKey(ownerId, issuedKeyStore, random, now)
  let key = random.generateIssuedKey()

  issuedKeyStore.save({
    ownerId: ownerId,
    keyHash: sha256(key),
    expiresAt: <absent>   # works for ever
  })

  return key
```

```pseudo title="Prefer"
function issueKey(ownerId, lifetime, issuedKeyStore, random, now)
  let key = random.generateIssuedKey()

  issuedKeyStore.save({
    ownerId: ownerId,
    keyHash: sha256(key),
    expiresAt: now + min(lifetime, maxIssuedKeyLifetime)
  })

  return key
```
