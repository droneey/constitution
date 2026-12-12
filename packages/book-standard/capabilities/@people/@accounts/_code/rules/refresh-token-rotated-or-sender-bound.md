---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: changed
  concept: refresh-token
with: []
tightens: null
---

Every **refresh token** issued to an OAuth public client, one that can keep no **secret**,
is rotated or bound to its sender.
It is rotated on every use, a reused one revoking every **token** of its family,
or bound to its holder by DPoP or mutual TLS.

## Why

A refresh token lives long, so one stolen and neither rotated nor bound works for its thief as long
as for its owner — RFC 9700.

## Examples

```pseudo title="Avoid"
function refresh(presented, refreshTokenStore, now)
  let token = refreshTokenStore.findByHash(hash(presented))

  if token is <absent> or token.expiresAt < now then
    throw new InvalidRefreshTokenError()

  return {
    accessToken: issueAccessToken(token.accountId, now),
    refreshToken: presented   # the same token, for its whole life
  }
```

```pseudo title="Prefer"
function refresh(presented, refreshTokenStore, now)
  let token = refreshTokenStore.findByHash(hash(presented))

  if token is <absent> or token.expiresAt < now then
    throw new InvalidRefreshTokenError()

  if token.usedAt is not <absent> then
    refreshTokenStore.revokeFamily(token.familyId)
    throw new InvalidRefreshTokenError()

  refreshTokenStore.markUsed(token.id, now)

  return {
    accessToken: issueAccessToken(token.accountId, now),
    refreshToken: refreshTokenStore.issue(token.familyId, token.accountId, now)
  }
```
