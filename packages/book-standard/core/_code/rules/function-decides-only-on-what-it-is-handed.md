---
level: should
fact-type: function-decides-on-value
about:
  role: function
  concept: function
with: []
tightens: null
---

Every **function** decides only on its input, on what its handed **units** tell it and on what it changes.

## Why

A function that decides on what its caller never handed it cannot be pinned by a spec, and its caller cannot see what it depends on, and one that changes something and reads more than it changes decides on data its caller never saw.

## Examples

```pseudo title="Avoid"
function checkIsOverdue(invoice)
  let graceDays = env("GRACE_DAYS")
  let cutoff = invoice.dueOn + graceDays

  return systemClock.readDate() > cutoff
```

```pseudo title="Prefer"
function checkIsOverdue(
  invoice, clock, graceDays)

  let cutoff = invoice.dueOn + graceDays

  return clock.readDate() > cutoff
```
