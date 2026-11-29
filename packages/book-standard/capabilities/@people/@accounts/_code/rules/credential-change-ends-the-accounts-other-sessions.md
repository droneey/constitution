---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: change-to-an-account}
with: []
tightens: null
---

Every **change to an account** that alters its **credentials** ends the **account**'s other **sessions** on the server. Such a **change to an account** is a change of **password**, a reset, a recovery or a change or removal of a **factor**, and the ended **sessions**' **identifiers** and **refresh tokens** are refused from then on, whatever copy a caller still holds.

## Why

Whoever changes a credential is often shutting out someone who holds a session, and a session that survives the change keeps that someone in.

## Examples

```pseudo title="Avoid"
# accounts/application/use-cases/commands/change-password.use-case
function createChangePassword({ accountRepository, passwordHasher })
  return function(input, context)
    let account = accountRepository.find(context.actor.accountId, context)
    let hash = passwordHasher.hash(input.newPassword)

    accountRepository.save(changePassword(account, hash), context)   # other sessions stay signed in
```

```pseudo title="Prefer"
# accounts/application/use-cases/commands/change-password.use-case
function createChangePassword({ accountRepository, passwordHasher, sessionStore, refreshTokenStore })
  return function(input, context)
    let account = accountRepository.find(context.actor.accountId, context)
    let hash = passwordHasher.hash(input.newPassword)
    let current = context.actor.sessionId

    accountRepository.save(changePassword(account, hash), context)
    sessionStore.endAllExcept(account.id, current, context)
    refreshTokenStore.revokeAllExcept(account.id, current, context)
```
