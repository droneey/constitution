---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: audit-record
with: []
tightens: null
---

Every security event is recorded in an **audit record**. Security events include a **sign-in**, a failed **sign-in**, a **sign-out**, a **change to an account** that alters its email, **password**, **factors** or **issued keys**, a grant or revocation of rights and a refused **access**.

## Why

An attack shows itself only in the events it leaves, and an event nobody recorded cannot be investigated.

## Examples

```pseudo title="Avoid"
# accounts/application/use-cases/commands/revoke-role.use-case
function createRevokeRole({ accountRepository })
  return function(input, context)
    let account = accountRepository.find(input.accountId, context)

    call accountRepository.save(revoke(account, input.role), context)
```

```pseudo title="Prefer"
# accounts/application/use-cases/commands/revoke-role.use-case
function createRevokeRole({ accountRepository, auditRecords, clock })
  return function(input, context)
    let account = accountRepository.find(input.accountId, context)

    call accountRepository.save(revoke(account, input.role), context)
    call auditRecords.append({
      kind: RoleRevoked,
      accountId: account.id,
      role: input.role,
      by: context.caller.accountId,
      at: clock.readTime()
    }, context)
```
