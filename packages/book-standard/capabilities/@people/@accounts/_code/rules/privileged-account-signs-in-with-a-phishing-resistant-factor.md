---
level: must
fact-type: account-signs-in-with-factor
about:
  role: account
  concept: privileged-account
with: []
tightens: null
---

Every **privileged account** signs in only with a **phishing-resistant factor**. Where **sign-in** goes through an **outside provider**, the **program** reads that **factor** from the **assertion** the provider makes of it, such as an OpenID Connect **ID token**'s `acr` of `phr` or `phrh`, the **values** OpenID Connect EAP ACR Values defines, and asks for one of its own where the provider asserts none.

## Why

An administrator's account is the one an attacker phishes first, and one taken gives everything at once, while a program that trusts `amr` admits a factor that does not resist phishing — CISA's guidance on phishing-resistant MFA; NIST SP 800-63B-4 asks such a factor only at AAL3.

## Examples

```pseudo title="Avoid"
function admitProviderSignIn(account, claims, context)
  if not claims.amr.includes("mfa")
    return askSecondFactor(account.id, context)

  return sessions.open(account.id, context)
```

```pseudo title="Prefer"
let PHISHING_RESISTANT_ACRS = { "phr", "phrh" }

function admitProviderSignIn(account, claims, context)
  if account.isPrivileged
      and claims.acr is not in PHISHING_RESISTANT_ACRS
    return askPasskey(account.id, context)

  if not claims.amr.includes("mfa")
    return askSecondFactor(account.id, context)

  return sessions.open(account.id, context)
```
