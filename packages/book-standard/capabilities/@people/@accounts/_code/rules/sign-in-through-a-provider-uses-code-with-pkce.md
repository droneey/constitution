---
level: must
fact-type: occurrence-has-quality
about:
  role: occurrence
  concept: sign-in
with: []
tightens: null
---

Every **sign-in** through an outside OAuth 2.0
or OpenID Connect provider uses the authorization code flow with PKCE.
It never uses the implicit flow,
nor a **password** the **user** hands to the **program** for the provider.

## Why

Without PKCE a code intercepted on its way back is redeemed by whoever caught it,
and the older flows hand a token or a password to places that keep it — RFC 9700.

## Examples

```pseudo title="Avoid"
let state = randomSecret()
let nonce = randomSecret()

call pendingSignIns.save({ state, nonce }, context)

redirect(provider.authorizeUrl, {
  response_type: "id_token token",
  client_id: clientId,
  redirect_uri: callbackUrl,
  scope: "openid email",
  state: state,
  nonce: nonce
})
```

```pseudo title="Prefer"
let state = randomSecret()
let nonce = randomSecret()
let verifier = randomSecret()

call pendingSignIns.save({ state, nonce, verifier }, context)

redirect(provider.authorizeUrl, {
  response_type: "code",
  client_id: clientId,
  redirect_uri: callbackUrl,
  scope: "openid email",
  state: state,
  nonce: nonce,
  code_challenge: base64url(sha256(verifier)),
  code_challenge_method: "S256"
})
```
