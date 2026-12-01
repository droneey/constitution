---
level: should
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: generic-feature
with: []
tightens: null
---

No **generic feature** holds a **term** of the **core domain**.

## Why

A generic feature that carries the core domain's terms can no longer be replaced by what others built, and changes whenever the core domain does — the distillation of the core domain.

## Examples

```pseudo title="Avoid"
# notifications/application/contracts/message-sender.port
type MessageSenderPort = {
  sendFareDrop: function(passenger: Passenger, fare: DynamicFare, context)
}
```

```pseudo title="Prefer"
# notifications/application/contracts/message-sender.port
type MessageSenderPort = {
  send: function(recipient: Recipient, message: Message, context)
}
```
