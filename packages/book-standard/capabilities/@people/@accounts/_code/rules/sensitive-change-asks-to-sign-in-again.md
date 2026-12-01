---
level: must
fact-type: occurrence-precedes-occurrence
about:
  role: later
  concept: change-to-an-account
with: []
tightens: null
---

Every **change to an account** that alters its email, **password** or **factors** asks its **person** to prove their identity again.

## Why

A stolen session otherwise becomes a stolen account.

## Examples

```pseudo title="Avoid"
function changeEmail(input, context)
  let account = accounts.find(context.caller.accountId, context)

  call accounts.save(replaceEmail(account, input.newEmail), context)
  call mailer.send(account.email, EmailChangedNotice, context)
```

```pseudo title="Prefer"
let REAUTHENTICATION_WINDOW = 5 minutes

function changeEmail(input, context)
  let provenAt = context.session.authenticatedAt

  if clock.readTime() - provenAt > REAUTHENTICATION_WINDOW
    throw new ReauthenticationRequiredError()

  let account = accounts.find(context.caller.accountId, context)

  call accounts.save(replaceEmail(account, input.newEmail), context)
  call mailer.send(account.email, EmailChangedNotice, context)
```
