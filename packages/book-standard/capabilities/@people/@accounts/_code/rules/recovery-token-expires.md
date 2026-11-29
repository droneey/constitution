---
level: must
fact-type: value-has-measure
about: {role: value, concept: recovery-token}
with: []
tightens: null
---

Every **recovery token** expires within a short bound the project sets.

## Why

A recovery token that lives for ever is taken from a mailbox or a log long after it was sent, and opens the account then.

## Examples

```pseudo title="Avoid"
function issueRecoveryToken(accountId, context)
  let rawToken = randomSecret()

  call recoveryTokens.save({
    hash: sha256(rawToken),
    accountId: accountId
  }, context)

  return rawToken
```

```pseudo title="Prefer"
let RECOVERY_TOKEN_LIFETIME = 30 minutes

function issueRecoveryToken(accountId, context)
  let rawToken = randomSecret()

  call recoveryTokens.save({
    hash: sha256(rawToken),
    accountId: accountId,
    expiresAt: clock.readTime() + RECOVERY_TOKEN_LIFETIME
  }, context)

  return rawToken
```
