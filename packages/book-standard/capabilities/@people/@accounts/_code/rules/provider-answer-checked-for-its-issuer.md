---
level: must
fact-type: code-compares-value
about:
  role: value
  concept: value
with: []
tightens: null
---

While the **program** trusts several **outside providers**,
every **sign-in** answer's `iss` **value** is checked against the provider it asked.

## Why

An answer from another provider mixes up whose code it is,
so an attacker's provider redeems a code meant for an honest one — RFC 9207.

## Examples

```pseudo title="Avoid"
function onProviderCallback(answer, context)
  let pending = pendingSignIns.take(answer.state, context)

  if pending is <absent>
    throw new UnknownSignInError(answer.state)

  let provider = providers.get(pending.providerId)

  return provider.redeem(answer.code, pending.verifier, context)
```

```pseudo title="Prefer"
function onProviderCallback(answer, context)
  let pending = pendingSignIns.take(answer.state, context)

  if pending is <absent>
    throw new UnknownSignInError(answer.state)

  let provider = providers.get(pending.providerId)

  if answer.iss is not provider.issuer
    throw new IssuerMismatchError(answer.iss)

  return provider.redeem(answer.code, pending.verifier, context)
```
