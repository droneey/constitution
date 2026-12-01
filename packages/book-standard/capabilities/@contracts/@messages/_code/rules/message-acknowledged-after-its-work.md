---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: changed
  concept: message
with: []
tightens: null
---

Every **message** is acknowledged only once its handling has committed, as at-least-once delivery to competing **message consumers** requires. Its **handler of last resort** settles each failure by its kind: a **message** that can never succeed, failing its **parse**, of a **message type** or version its **message consumer** does not know, or meeting a **defect**, goes to its **dead letters** at once; one a **rule of the business** refuses is acknowledged as handled, with its refusal recorded or published; one that failed transiently, as one naming what has not arrived yet, is released. A released **message** goes to its **dead letters** once delivered as often as the project's limit allows, by the **message broker**'s own count. It waits a growing, randomly spread delay before its next delivery, set on the **message broker** or the **message consumer**, never left at the **message broker**'s default of redelivering at once. Its lease outlasts its **handler**, which runs under a shorter **timeout** or extends it, and it returns for a later delivery once the lease expires unsettled, a queue kept in the **program**'s own **store** included. Such a queue claims each **message** in one conditional **write** committed before the **work** begins. Every **message consumer** holds at most a set number of **messages**, its prefetch, batch and concurrency each set explicitly, and settles each **message** of a batch on its own and every one it holds before it stops. Exempt: from the second sentence's refusal, a **message** that hands the **program**'s own **event** to what reacts to it within the **program**.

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
