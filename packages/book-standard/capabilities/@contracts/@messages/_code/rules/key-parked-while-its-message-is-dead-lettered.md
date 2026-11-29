---
level: must
fact-type: value-held-in-runtime-entity
about: {role: value, concept: message}
with: []
tightens: null
---

Where their order matters to its **message consumer**, each later **message** of a key is held by a **park** behind its key's **dead letter**. Exempt: a **message** that hands the **program**'s own **event** to what reacts to it within the **program**.

## Why

A later change applied on top of one that never took effect leaves the object in a state no sequence of its changes produces.

## Examples

```pseudo title="Avoid"
function onStockChanged(message, context)
  call stockLevels.apply(parseStockChanged(message), context)
```

```pseudo title="Prefer"
function onStockChanged(message, context)
  let earlier = deadLetters.findFirstOfKey(message.orderingKey)

  if earlier is not <absent> then
    return message.deadLetter(parkedBehind(earlier.messageId))

  call stockLevels.apply(parseStockChanged(message), context)
```
