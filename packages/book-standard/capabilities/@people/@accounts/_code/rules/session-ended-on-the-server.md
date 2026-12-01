---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: changed
  concept: session
with: []
tightens: null
---

Every **session** ends on the server at its **sign-out** and at a change of its **account**'s **credentials** made outside it. Such a change is a **change to an account** that alters its **credentials**: a change of **password**, a reset, a recovery or a change or removal of a **factor**. The ended **session**'s **identifier** and **refresh tokens** are refused from then on, whatever copy a caller still holds.

## Why

A stolen copy outlives every end only the caller's side sees, and whoever signs out or changes a credential is often shutting out someone who holds a session, so a session that survives either keeps that someone in.

## Examples

```pseudo title="Avoid"
# accounts/presentation/bindings/commands/sign-out
function onSignOut(request, context)
  return ok().clearCookie("session")   # the server still accepts the old identifier
```

```pseudo title="Prefer"
# accounts/application/use-cases/commands/sign-out.use-case
function createSignOut({ sessionStore, refreshTokenStore })
  return function(input, context)
    let sessionId = context.actor.sessionId

    sessionStore.end(sessionId, context)
    refreshTokenStore.revokeBySession(sessionId, context)

# accounts/presentation/bindings/commands/sign-out
function onSignOut(request, signOut, context)
  call signOut({}, context)

  return ok().clearCookie("session")
```
