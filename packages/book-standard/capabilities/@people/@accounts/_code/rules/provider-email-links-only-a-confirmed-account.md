---
level: must
fact-type: occurrence-precedes-occurrence
about:
  role: later
  concept: change-to-an-account
with: []
tightens: null
---

No **change to an account** links a provider's email identity to an existing **account** until the provider verified it and the owner confirmed by signing in. The email is one an **outside provider** gives, and the owner is the **account**'s.

## Why

An email the provider never verified is whatever its holder typed, so linking by it hands an existing account to anyone who claims its address.

## Examples

```pseudo title="Avoid"
function linkByEmail(claims, context)
  let account = accounts.findByEmail(claims.email, context)

  if account is <absent>
    return

  call accounts.link(account.id, getIdentity(claims), context)
```

```pseudo title="Prefer"
function offerLinkByEmail(claims, context)
  let account = accounts.findByEmail(claims.email, context)

  if account is <absent> or claims.email_verified is not true
    return

  call pendingLinks.open(account.id, getIdentity(claims), context)

function confirmLink(link, signedIn, context)
  if link.accountId is not signedIn.accountId
    throw new LinkRefusedError(link.id)

  call accounts.link(link.accountId, link.identity, context)
```
