---
level: must
fact-type: participant-holds-capability
about:
  role: participant
  concept: person
with: []
tightens: null
---

Every **person**'s **sessions** can be ended by that **person** and by an administrator.
The **person** ends any one or all of them.

## Why

A person who lost a device or sees a sign-in they never made can otherwise only wait
for the session to expire, and one who can neither reach
nor recover their account has no one else who can shut out the session that holds it.

## Examples

```pseudo title="Avoid"
# accounts/application/use-cases/commands/sign-out.use-case
function createSignOut({ sessionStore })
  return function(input, context)
    sessionStore.end(context.session.id, context)   # only the session in hand
```

```pseudo title="Prefer"
# accounts/application/use-cases/commands/end-own-session.use-case
function createEndOwnSession({ sessionStore })
  return function(input, context)
    let session = sessionStore.find(input.sessionId, context)

    if session is <absent> or session.accountId is not context.actor.accountId then
      throw new SessionNotFoundError(input.sessionId)

    sessionStore.end(session.id, context)
```
