---
level: must
fact-type: participant-holds-capability
about: {role: participant, concept: person}
with: []
tightens: null
---

Every **person** can end any or all of their own **sessions**, after proving a **factor** again.

## Why

A person who lost a device or sees a sign-in they never made can otherwise only wait for the session to expire.

## Examples

```pseudo title="Avoid"
# accounts/application/use-cases/commands/end-own-session.use-case
function createEndOwnSession({ sessionStore })
  return function(input, context)
    let session = sessionStore.find(input.sessionId, context)

    if session is <absent> or session.accountId is not context.actor.accountId then
      throw new SessionNotFoundError(input.sessionId)

    sessionStore.end(session.id, context)   # no factor proven again
```

```pseudo title="Prefer"
# accounts/application/use-cases/commands/end-own-session.use-case
function createEndOwnSession({ sessionStore, factorVerifier })
  return function(input, context)
    factorVerifier.verify(context.actor.accountId, input.proof, context)

    let session = sessionStore.find(input.sessionId, context)

    if session is <absent> or session.accountId is not context.actor.accountId then
      throw new SessionNotFoundError(input.sessionId)

    sessionStore.end(session.id, context)
```
