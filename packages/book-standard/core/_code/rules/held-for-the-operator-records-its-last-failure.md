---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: value
with: []
tightens: null
---

Everything the **program** holds for its **operator** to hand on again or give up,
such as a spent step, a held **event**, a failed **webhook** or a message past its **retries**,
records the cause of its last **failure** and its count of **attempts**.

## Why

An operator shown only that something is held cannot tell a fault fixed since from one
that will fail again, so it revives what fails at once or gives up what would now succeed.

## Examples

```pseudo title="Avoid"
function holdForOperator(event, failure, heldEvents)
  heldEvents.add({ event })
```

```pseudo title="Prefer"
function holdForOperator(event, failure, attempts, heldEvents)
  heldEvents.add({
    event,
    lastFailure: describeFailure(failure),
    attempts,
  })
```
