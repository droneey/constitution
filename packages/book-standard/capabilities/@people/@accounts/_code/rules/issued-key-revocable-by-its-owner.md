---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: changed
  concept: issued-key
with: []
tightens: null
---

Every **issued key** can be revoked by its owner.
It expires within a bound the project sets.

## Why

A leaked key its owner cannot revoke works for its thief until it expires.

## Examples

```pseudo title="Avoid"
# accounts/application/use-cases/commands/revoke-key.use-case
function createRevokeKey({ issuedKeyStore, accessPolicy, clock })
  return function(input, context)
    accessPolicy.require(context.actor, ManageAllKeys)   # only an administrator revokes

    let key = issuedKeyStore.find(input.keyId, context)

    if key is <absent> then
      throw new IssuedKeyNotFoundError(input.keyId)

    issuedKeyStore.save(revoke(key, clock.readTime()), context)
```

```pseudo title="Prefer"
# accounts/application/use-cases/commands/revoke-key.use-case
function createRevokeKey({ issuedKeyStore, clock })
  return function(input, context)
    let key = issuedKeyStore.find(input.keyId, context)

    if key is <absent> or key.ownerId is not context.actor.accountId then
      throw new IssuedKeyNotFoundError(input.keyId)

    issuedKeyStore.save(revoke(key, clock.readTime()), context)
```
