---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: recovery-token
with: []
tightens: null
---

Every **recovery token** is used once. It expires within a short bound the project sets.

## Why

A recovery token is found later in a mailbox, a log or a browser's history, so one that can be used again, or that lives for ever, opens the account to whoever finds it long after it was sent.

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
