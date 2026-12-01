---
level: must
fact-type: occurrence-has-quality
about:
  role: occurrence
  concept: sign-in
with:
- http
tightens: null
---

Every **request** that signs a **person** in with what they typed, as a **sign-in** does, is refused from an **origin** the **program** does not trust. It is refused by the same **security check** as a **credentialed request** that changes **state**. Exempt: the answer of an **outside provider**, which PKCE and, with OpenID Connect, its `nonce` guard.

## Why

A sign-in posted from another site signs the person into the attacker's account, while the provider's answer comes from another site by design.

It builds on `state-changing-request-refused-from-other-origins`.

## Examples

```pseudo title="Avoid"
# root/routes
let originCheck = refuseUntrustedOrigins({
  trusted: [AppOrigin],
  except: ["/sign-in"]   # no session yet, so taken as nothing to forge
})
```

```pseudo title="Prefer"
# root/routes
let originCheck = refuseUntrustedOrigins({
  trusted: [AppOrigin],
  # Why: the provider answers from its own origin; PKCE and the nonce guard it
  except: ["/sign-in/provider/callback"]
})
```
