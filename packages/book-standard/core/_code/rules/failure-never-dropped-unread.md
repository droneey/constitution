---
level: must
fact-type: failure-handled-by-code
about:
  role: failure
  concept: failure
with: []
tightens: null
---

Every **failure** is read where it arrives, never dropped unread: no catch is empty and no returned **failure** is discarded. Exempt: a **failure** ignored on purpose, with a **suppression** that says why this **failure** is ignored.

## Why

A swallowed failure, caught or returned, turns into wrong data that shows up far from its cause.

## Examples

```pseudo title="Avoid"
try
  call mailer.send(composeReceipt(order), context)
catch error
  # nothing
```

```pseudo title="Prefer"
try
  call mailer.send(composeReceipt(order), context)
catch error
  if error.code is MailboxUnavailableError.code then
    return order with { receipt: Unsent }

  throw error
```
