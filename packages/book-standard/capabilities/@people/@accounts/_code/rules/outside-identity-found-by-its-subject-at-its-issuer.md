---
level: must
fact-type: value-compared-by-value
about:
  role: value
  concept: account
with: []
tightens: null
---

Every **account** is found from an outside identity by that identity's issuer and its subject.

## Why

An email or a name the provider gives changes and is reused, so an account found by it is handed to whoever holds that value next.

## Examples

```pseudo title="Avoid"
function findAccountForIdentity(claims, context)
  return accounts.findByEmail(claims.email, context)
```

```pseudo title="Prefer"
function findAccountForIdentity(claims, context)
  return accounts.findByOutsideIdentity({
    issuer: claims.iss,
    subject: claims.sub
  }, context)
```
