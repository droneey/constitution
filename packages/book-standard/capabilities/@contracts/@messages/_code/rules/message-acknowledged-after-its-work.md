---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: message}
with: []
tightens: null
---

Every **message** is acknowledged only once its handling has committed, never on receipt or ahead of it. Its handling has committed once the **work** it asks for has, or, for a **message** refused by a **rule of the business**, once its outcome is recorded or published. Acknowledging it is whatever its **message broker** takes as done, such as an acknowledgement its protocol defines, a deletion or a committed offset.

## Why

A message acknowledged before its work is lost when the message consumer stops midway, and at-least-once delivery holds only while the acknowledgement comes last.

## Examples

```pseudo title="Avoid"
function receive(message, context)
  call message.ack()
  call onOrderPaid(parseOrderPaid(message), context)
```

```pseudo title="Prefer"
function receive(message, context)
  call onOrderPaid(parseOrderPaid(message), context)
  call message.ack()
```
