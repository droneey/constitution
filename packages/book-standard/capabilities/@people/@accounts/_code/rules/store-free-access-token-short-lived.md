---
level: must
fact-type: value-has-measure
about: {role: value, concept: access-token}
with: []
tightens: credential-short-lived
---

Every **access token** checked without the **store** lives no longer than a bound the project sets.

## Why

A right carried in a long-lived token outlasts its revocation by that token's life, which is the window an insider uses.

## Examples

```pseudo title="Avoid"
# root/tokens
let issueAccessToken = createAccessTokenIssuer({
  signingKey: signingKey,
  lifetime: 30 days
})
```

```pseudo title="Prefer"
# root/tokens
let issueAccessToken = createAccessTokenIssuer({
  signingKey: signingKey,
  # Why: checked without the store, so a revoked right lives on in it this long
  lifetime: 10 minutes
})
```
