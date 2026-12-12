---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: holder
  concept: message
with: []
tightens: null
---

No **message** carries a **secret**, one handed to its owner included.

## Why

A message broker keeps a message,
its copies in dead letters and its replays where no rotation or erasure reaches them,
and every message consumer reads them, so a secret a message carried leaks to all of them.

## Examples

```pseudo title="Avoid"
call broker.publish("accounts.send-welcome-email", {
  id: messageId,
  userId: user.id,
  temporaryPassword: <the password itself>,
}, context)
```

```pseudo title="Prefer"
call broker.publish("accounts.send-welcome-email", {
  id: messageId,
  userId: user.id,
}, context)
```
