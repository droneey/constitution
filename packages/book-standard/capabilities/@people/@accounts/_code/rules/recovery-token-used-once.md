---
level: must
fact-type: code-uses-value
about: {role: value, concept: recovery-token}
with: []
tightens: null
---

Every **recovery token** is used once.

## Why

A recovery token used again opens the account to whoever finds it later in a mailbox, a log or a browser's history.

## Examples

```pseudo title="Avoid"
function redeemRecoveryToken(rawToken, context)
  let token = recoveryTokens.find(sha256(rawToken), context)

  if token is <absent> or token.expiresAt <= clock.readTime()
    throw new RecoveryTokenRefusedError()

  return token.accountId
```

```pseudo title="Prefer"
function redeemRecoveryToken(rawToken, context)
  # Why: take removes the token as it reads it, so no
  # second use, even a concurrent one, finds it.
  let token = recoveryTokens.take(sha256(rawToken), context)

  if token is <absent> or token.expiresAt <= clock.readTime()
    throw new RecoveryTokenRefusedError()

  return token.accountId
```
