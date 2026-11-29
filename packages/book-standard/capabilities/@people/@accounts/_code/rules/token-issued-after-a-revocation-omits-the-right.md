---
level: must
fact-type: value-holds-value
about: {role: whole, concept: token}
with: []
tightens: null
---

Every **token** issued after a right is revoked leaves that right out.

## Why

A token minted from a cache of rights that predates the revocation hands the revoked right back for that token's whole life.

## Examples

```pseudo title="Avoid"
function refreshAccessToken(refreshToken, now)
  return signToken({
    sub: refreshToken.accountId,
    scope: refreshToken.scope,   # the rights held at sign-in
    expiresAt: now + accessTokenLifetime
  })
```

```pseudo title="Prefer"
function refreshAccessToken(refreshToken, rightStore, now)
  let rights = rightStore.findRights(refreshToken.accountId)

  return signToken({
    sub: refreshToken.accountId,
    scope: intersect(refreshToken.scope, rights),
    expiresAt: now + accessTokenLifetime
  })
```
