---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: session}
with: []
tightens: null
---

Every **session** its **person** signs out of ends on the server. Its **identifier** and its **refresh tokens** are refused from then on, whatever copy its caller still holds.

## Why

A stolen copy outlives every end only the caller's side sees, so a sign-out that clears only the caller's copy shuts out nobody who took one.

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
