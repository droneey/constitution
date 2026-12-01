---
level: must
fact-type: occurrence-precedes-occurrence
about:
  role: later
  concept: announcement
with: []
tightens: null
---

Only an urgent **announcement**, such as one of an **error** that stops the **person**'s task, interrupts what is being read. Every other waits its turn.

## Why

An announcement that interrupts for every change cuts off what the person was hearing, until they can follow neither.

## Examples

```pseudo title="Avoid"
LiveRegion({ politeness: Assertive }, results.count + " results")   # cuts off what is being read
```

```pseudo title="Prefer"
LiveRegion({ politeness: Polite }, results.count + " results")

LiveRegion({ politeness: Assertive }, payment.declineMessage)
```
