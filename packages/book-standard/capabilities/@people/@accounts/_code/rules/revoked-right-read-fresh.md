---
level: must
fact-type: value-derived-from-value
about:
  role: derived
  concept: session
with: []
tightens: null
---

Every revoked right is read fresh by each **session** and **issued key** on its next **request** and by each later **token**. Every **session** and **issued key** the server keeps reads it from the **store** on the next **request** that needs it, a message on an open connection being such a **request** too. Every **token** issued after the revocation leaves that right out. An **access token** checked without the **store** lives no longer than a bound the project sets.

## Why

A right cached in a session, or in the cache a token is minted from, outlasts its revocation by that session's or that token's whole life, which is the window an insider uses.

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
