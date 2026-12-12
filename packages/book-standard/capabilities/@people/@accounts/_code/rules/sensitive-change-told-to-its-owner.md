---
level: must
fact-type: occurrence-causes-occurrence
about:
  role: cause
  concept: change-to-an-account
with: []
tightens: null
---

Every **change to an account** that alters its email,
**password** or **factors** is told to its owner through the means they had before it.

## Why

The owner otherwise learns of a stolen account only when they are locked out,
and a notice sent to the new address reaches only the thief.

## Examples

```pseudo title="Avoid"
function changeEmail(input, context)
  call requireRecentSignIn(context.session)

  let account = accounts.find(context.caller.accountId, context)

  call accounts.save(replaceEmail(account, input.newEmail), context)
  call mailer.send(input.newEmail, EmailChangedNotice, context)
```

```pseudo title="Prefer"
function changeEmail(input, context)
  call requireRecentSignIn(context.session)

  let account = accounts.find(context.caller.accountId, context)

  call accounts.save(replaceEmail(account, input.newEmail), context)
  call mailer.send(account.email, EmailChangedNotice, context)
```
