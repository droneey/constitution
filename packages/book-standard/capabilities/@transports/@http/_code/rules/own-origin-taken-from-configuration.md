---
level: must
fact-type: value-derived-from-value
about:
  role: derived
  concept: address
with: []
tightens: null
---

Every absolute **address** the **program** builds of itself takes its **origin** from
**configuration**, never from the **request**'s `Host` or `X-Forwarded-Host`.
Such **addresses** include a **link** to reset a **password**, a callback and a redirect.

## Why

A request's host is the sender's to choose,
so a reset link built from it sends the person's token to the attacker's server.

## Examples

```pseudo title="Avoid"
# accounts/infrastructure/mail/reset-link.adapter
function formatResetLink(token, request)
  return "https://" + request.headers["Host"] + "/reset?token=" + token
```

```pseudo title="Prefer"
# accounts/infrastructure/mail/reset-link.adapter
function createFormatResetLink({ publicOrigin })
  return function(token)
    return new Url("/reset?token=" + token, publicOrigin)
```
