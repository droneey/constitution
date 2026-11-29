---
level: must
fact-type: occurrence-precedes-occurrence
about: {role: later, concept: publish}
with: []
tightens: null
---

Every **publish** is done only once the **message broker** confirms that it holds the **message** durably. The **confirmation** is such as a publisher confirm or an acknowledgement of every in-sync replica, and a **publish** not confirmed within its **timeout** fails, never passing as sent.

## Why

A message broker that accepted a message into a buffer can lose it on a crash, and a publish counted as done before the confirmation loses it without a trace.

## Examples

```pseudo title="Avoid"
function relay(entry, context)
  call producer.send(entry.message)
  call outbox.markPublished(entry.id, context)
```

```pseudo title="Prefer"
function relay(entry, context)
  let confirmed = producer.sendAndAwaitConfirm(entry.message, {
    timeout: 5 seconds,
  })

  if not confirmed then
    throw new PublishNotConfirmedError(entry.message.id)

  call outbox.markPublished(entry.id, context)
```
