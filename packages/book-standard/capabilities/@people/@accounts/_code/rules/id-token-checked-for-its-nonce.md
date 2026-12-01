---
level: must
fact-type: code-compares-value
about:
  role: value
  concept: id-token
with: []
tightens: null
---

Every **ID token** of an OpenID Connect **sign-in** is checked for the `nonce` its **request** sent.

## Why

An ID token whose nonce goes unchecked is replayed into another sign-in.

## Examples

```pseudo title="Avoid"
let tokens = provider.redeem(answer.code, pending.verifier, context)
let claims = verifyIdToken(tokens.idToken, provider.keys, {
  issuer: provider.issuer,
  audience: clientId
})

return claims
```

```pseudo title="Prefer"
let tokens = provider.redeem(answer.code, pending.verifier, context)
let claims = verifyIdToken(tokens.idToken, provider.keys, {
  issuer: provider.issuer,
  audience: clientId
})

if claims.nonce is not pending.nonce
  throw new NonceMismatchError()

return claims
```
