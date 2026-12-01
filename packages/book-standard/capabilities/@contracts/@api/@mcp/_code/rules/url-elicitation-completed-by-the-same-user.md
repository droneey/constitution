---
level: must
fact-type: code-holds-occurrence-for-participant
about:
  role: held
  concept: url-elicitation
with:
- accounts
tightens: null
---

Every **URL elicitation** is carried out only by the **user** it was issued for. The server checks this by its own **sign-in** before it keeps what the flow yields.

## Why

An attacker forwards the link to a victim and otherwise receives the victim's tokens.

## Examples

```pseudo title="Avoid"
function completeConnect(request)
  let elicitation = elicitations.find(request.query.elicitationId)

  call connections.keep(elicitation.userId, exchangeCode(request.query.code))
```

```pseudo title="Prefer"
function completeConnect(request)
  let elicitation = elicitations.find(request.query.elicitationId)
  let user = sessions.findSignedInUser(request)

  if user is <absent> then
    return redirectToSignIn(request)

  if user.id is not elicitation.userId then
    throw new ElicitationUserMismatchError(elicitation.id)

  call connections.keep(user.id, exchangeCode(request.query.code))
```
