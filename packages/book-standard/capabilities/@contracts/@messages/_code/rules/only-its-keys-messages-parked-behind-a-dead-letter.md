---
level: must
fact-type: value-held-in-runtime-entity
about: {role: value, concept: dead-letter}
with: []
tightens: null
---

Where later **messages** are parked behind it, every **dead letter** holds back only those of its own **ordering key**, never another key's.

## Why

A dead letter that stops its whole partition or queue holds every other object's changes for as long as its operator takes, though none of them depends on the one that failed.

## Examples

```pseudo title="Avoid"
function onStockChanged(message, context)
  let earlier = deadLetters.findFirst()

  if earlier is not <absent> then
    return message.deadLetter(parkedBehind(earlier.messageId))

  call stockLevels.apply(parseStockChanged(message), context)
```

```pseudo title="Prefer"
function onStockChanged(message, context)
  let earlier = deadLetters.findFirstOfKey(message.orderingKey)

  if earlier is not <absent> then
    return message.deadLetter(parkedBehind(earlier.messageId))

  call stockLevels.apply(parseStockChanged(message), context)
```
