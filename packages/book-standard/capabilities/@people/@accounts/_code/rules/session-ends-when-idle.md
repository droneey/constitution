---
level: must
fact-type: value-has-measure
about:
  role: value
  concept: session
with: []
tightens: null
---

Every **session** ends after a time without activity that the project sets.

## Why

A session with no idle end works for whoever finds an unlocked device long after its person left it.

## Examples

```pseudo title="Avoid"
# accounts/domain/session/entities/session.aggregate
function checkIsLive(session, policy, now)
  return now < session.signedInAt + policy.absoluteLimit
```

```pseudo title="Prefer"
# accounts/domain/session/entities/session.aggregate
function checkIsLive(session, policy, now)
  return now < session.signedInAt + policy.absoluteLimit
    and now < session.lastActiveAt + policy.idleTimeout
```
