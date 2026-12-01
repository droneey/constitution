---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: account
with: []
tightens: null
---

Every **account** disabled or deleted loses every **session**, **refresh token** and **issued key** at once. Each is refused on the server from then on.

## Why

A removed person who keeps a session or an issued key keeps the access their removal was meant to end.

## Examples

```pseudo title="Avoid"
# accounts/application/use-cases/commands/disable-account.use-case
function createDisableAccount({ accountRepository, clock })
  return function(input, context)
    let account = accountRepository.find(input.accountId, context)

    if account is <absent> then
      throw new AccountNotFoundError(input.accountId)

    accountRepository.save(disable(account, clock.readTime()), context)   # sessions and keys live until they expire
```

```pseudo title="Prefer"
# accounts/application/use-cases/commands/disable-account.use-case
function createDisableAccount({ accountRepository, sessionStore, refreshTokenStore, issuedKeyStore, clock })
  return function(input, context)
    let account = accountRepository.find(input.accountId, context)

    if account is <absent> then
      throw new AccountNotFoundError(input.accountId)

    accountRepository.save(disable(account, clock.readTime()), context)
    sessionStore.endAll(account.id, context)
    refreshTokenStore.revokeAll(account.id, context)
    issuedKeyStore.revokeAll(account.id, context)
```
