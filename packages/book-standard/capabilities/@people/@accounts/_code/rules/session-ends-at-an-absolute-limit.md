---
level: must
fact-type: value-has-measure
about:
  role: value
  concept: session
with: []
tightens: null
---

Every **session** ends after a time since **sign-in** that the project sets, whatever its activity, and warns its **person** before it ends.

## Why

A session kept alive by its activity alone works for ever for whoever holds a stolen token and keeps using it.

## Examples

```pseudo title="Avoid"
# accounts/domain/session/transitions/session.transitions
function touch(session, policy, now)
  return { ...session, expiresAt: now + policy.idleTimeout }   # slides for ever while used
```

```pseudo title="Prefer"
# accounts/domain/session/transitions/session.transitions
function touch(session, policy, now)
  let expiresAt = min(
    now + policy.idleTimeout,
    session.signedInAt + policy.absoluteLimit)

  return { ...session, expiresAt: expiresAt }
```
