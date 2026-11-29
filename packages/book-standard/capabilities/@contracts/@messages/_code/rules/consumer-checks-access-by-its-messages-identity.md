---
level: must
fact-type: code-makes-decision
about: {role: code, concept: message-consumer}
with: [accounts]
tightens: null
---

Every **message consumer** checks **access** by the identity its **message** carries, such as an **account**'s. It never acts by the wider rights of its own service identity alone.

## Why

The message consumer's own identity holds every right its work may need, so a check made by it alone passes work the person who caused it had no right to — least privilege.

## Examples

```pseudo title="Avoid"
function onIssueRefund(message, context)
  call access.require(serviceIdentity, "orders.refund", message.orderId)
  ...
```

```pseudo title="Prefer"
function onIssueRefund(message, context)
  call access.require(message.actor, "orders.refund", message.orderId)
  ...
```
