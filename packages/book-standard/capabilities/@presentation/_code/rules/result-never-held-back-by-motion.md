---
level: should
fact-type: occurrence-has-quality
about: {role: occurrence, concept: motion}
with: []
tightens: null
---

No **motion** holds back the result of an action: the change the action makes takes effect, and what it opens takes input, while any **motion** of it plays.

## Why

A result held back by motion makes the interface slow however fast its work is.

## Examples

```pseudo title="Avoid"
function onArchive(order)
  call animateOut(getRow(order), { transition: tokens.motion.exit.standard })
  call archiveOrder(order.id)
```

```pseudo title="Prefer"
function onArchive(order)
  call archiveOrder(order.id)

  animateOut(getRow(order), { transition: tokens.motion.exit.standard })
```
