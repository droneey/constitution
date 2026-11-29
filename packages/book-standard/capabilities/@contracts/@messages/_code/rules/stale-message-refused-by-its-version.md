---
level: must
fact-type: value-compared-by-value
about: {role: value, concept: message}
with: []
tightens: null
---

Every **message** that says what an object became is applied only over an older version of that object. It carries that object's version, and its **message consumer** applies it only when that version is newer than the one it holds.

## Why

Redeliveries and competing message consumers bring messages out of order, and an older state applied after a newer one undoes it.

## Examples

```pseudo title="Avoid"
function onProductChanged(message, context)
  call productCopies.save(message.product, context)
```

```pseudo title="Prefer"
function onProductChanged(message, context)
  let held = productCopies.find(message.product.id, context)

  if held is not <absent> and held.version >= message.product.version then
    return

  call productCopies.save(message.product, context)
```
