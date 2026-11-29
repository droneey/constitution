---
level: must
fact-type: value-has-measure
about: {role: value, concept: message}
with: []
tightens: null
---

Every **message** released after a **transient failure** waits a growing, randomly spread delay before its next delivery. The delay is set on the **message broker** or the **message consumer**, never left at the **message broker**'s default of redelivering at once.

## Why

A message broker often redelivers a released message at once, into the same outage, so every message consumer's retries land on the system that is down together.

## Examples

```pseudo title="Avoid"
if checkIsTransient(error) then
  return message.release()
```

```pseudo title="Prefer"
if checkIsTransient(error) then
  return message.release(after: computeJitteredBackoff(message.deliveryCount))
```
