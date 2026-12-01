---
level: must
fact-type: function-decides-on-value
about:
  role: value
  concept: token
with: []
tightens: null
---

Every **token** a caller presents is trusted only after it is checked. A self-contained **token** is checked by its signature, by the algorithm the **program** expects, and by its type, issuer, audience and expiry, and one that names another algorithm or none is refused; an opaque **token** is checked with its issuer, which reports it active, and by the audience and expiry the issuer reports for it.

## Why

A token whose claims go unchecked is accepted from another issuer, for another service or after it expired, an ID token is passed off as an access token where the audiences match, and one that chooses its own algorithm signs itself; an opaque token says nothing by itself, so only its issuer knows whether it was revoked and for whom it was issued.

## Examples

```pseudo title="Avoid"
function verifyActor(token, signingKeys)
  let claims = verifySignature(token, signingKeys)   # any algorithm, issuer, audience or age

  return { accountId: claims.sub }
```

```pseudo title="Prefer"
let ACCESS_TOKEN_TYPE = "at+jwt"
let TRUSTED_ISSUER = "https://id.example.com"
let OWN_AUDIENCE = "https://api.example.com"

function verifyActor(token, signingKeys, now)
  let claims = verifySignedToken(token, {
    keys: signingKeys,
    algorithms: [ES256],
    type: ACCESS_TOKEN_TYPE,
    issuer: TRUSTED_ISSUER,
    audience: OWN_AUDIENCE,
    now: now
  })

  return { accountId: claims.sub }
```
