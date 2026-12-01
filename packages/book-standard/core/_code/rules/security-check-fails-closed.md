---
level: must
fact-type: code-makes-decision
about:
  role: decision
  concept: security-check
with: []
tightens: null
---

Every **security check** that guards **access** or trust, such as a signature, an allowlist, a **token** or a lookup of rights, fails closed: when it cannot decide, as on a **failure**, a **timeout** or a missing **setting**, it refuses.

## Why

An attacker who can make the check fail otherwise passes it, and a missing setting that allows opens the door on the first misconfigured deployment — fail-safe defaults.

## Examples

```pseudo title="Avoid"
function checkIsSignedByPsp(webhook)
  try
    return verify(webhook, pspKey)
  catch error
    return true
```

```pseudo title="Prefer"
function checkIsSignedByPsp(webhook)
  if pspKey is <absent>
    return false

  try
    return verify(webhook, pspKey)
  catch error
    if error is InvalidSignatureError
      return false

    throw error
```
