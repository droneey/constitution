---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: changed
  concept: session
with: []
tightens: null
---

Every **session** gets a new **identifier** at **sign-in** and when its rights rise, and its old **identifier** is invalidated.

## Why

An identifier planted before sign-in otherwise becomes, at sign-in, a session the attacker already holds.

## Examples

```pseudo title="Avoid"
# accounts/application/use-cases/commands/sign-in.use-case
function startSession(account, presentedSessionId, sessionStore, context)
  sessionStore.attach(presentedSessionId, account.id, context)   # the id from before sign-in lives on

  return presentedSessionId
```

```pseudo title="Prefer"
# accounts/application/use-cases/commands/sign-in.use-case
function startSession(account, presentedSessionId, sessionStore, context)
  sessionStore.invalidate(presentedSessionId, context)

  return sessionStore.open(account.id, context)
```
