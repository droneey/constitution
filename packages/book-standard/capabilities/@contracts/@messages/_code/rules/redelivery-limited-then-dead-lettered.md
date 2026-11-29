---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: message}
with: []
tightens: null
---

Every released **message** goes to its **dead letters** once delivered as often as the project's limit allows. The **message broker** counts the deliveries, and whatever takes the **message** reads its count there, keeping no count of its own.

## Why

A message retried without a limit never leaves the queue, and a count the message consumer keeps on top of the message broker's multiplies the attempts the project meant to allow.

## Examples

```pseudo title="Avoid"
if checkIsTransient(error) then
  let attempts = retryCounts.increment(message.id)
  if attempts > maxDeliveries then
    return message.deadLetter(error)

  return message.release(after: computeJitteredBackoff(attempts))
```

```pseudo title="Prefer"
if checkIsTransient(error) then
  if message.deliveryCount >= maxDeliveries then
    return message.deadLetter(error)

  return message.release(after: computeJitteredBackoff(message.deliveryCount))
```
