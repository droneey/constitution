---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: changed
  concept: message
with: []
tightens: null
---

Every **message** is acknowledged only once its handling has committed. Its **handler of last resort** settles each failure by its kind: a **message** that can never succeed, failing its **parse**, of a **message type** or version its **message consumer** does not know, or meeting a **defect**, goes to its **dead letters** at once; one a **rule of the business** refuses is acknowledged as handled, with its refusal recorded or published; one that failed transiently is released. A released **message** goes to its **dead letters** once delivered as often as the project's limit allows, by the **message broker**'s own count. Its lease outlasts its **handler**, and it returns for a later delivery once the lease expires unsettled, a queue kept in the **program**'s own **store** included. Every **message consumer** settles each **message** of a batch on its own, and every one it holds before it stops. Exempt: from the second sentence's refusal, a **message** that hands the **program**'s own **event** to what reacts to it within the **program**.

## Why

A queue delivers at least once and hides an outage behind its backlog, so a message acknowledged before its work, settled whole with its batch, retried for ever or held past its lease is lost, repeated or stuck behind the others — competing consumers and the dead letter channel.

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
