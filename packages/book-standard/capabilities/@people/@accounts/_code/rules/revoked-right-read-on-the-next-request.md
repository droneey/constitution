---
level: must
fact-type: value-derived-from-value
about: {role: derived, concept: session}
with: []
tightens: null
---

Every **session** and **issued key** the server keeps reads a revoked right from the **store** on the next **request** that needs it. A message on an open connection is such a **request** too.

## Why

A right cached in a session otherwise outlasts its revocation by that session's life, which is the window an insider uses.

## Examples

```pseudo title="Avoid"
function startSession(account, sessionStore, context)
  return sessionStore.open({ accountId: account.id, rights: account.rights }, context)

function checkIsRefundPermitted(session, context)
  return session.rights.includes(RefundOrders)   # copied at sign-in
```

```pseudo title="Prefer"
function startSession(account, sessionStore, context)
  return sessionStore.open({ accountId: account.id }, context)

function checkIsRefundPermitted(session, rightStore, context)
  return rightStore.findRights(session.accountId, context).includes(RefundOrders)
```
