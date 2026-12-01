---
level: must
fact-type: occurrence-precedes-occurrence
about:
  role: later
  concept: write
with: []
tightens: null
---

Every **write** decided on data read earlier lands only while that data stays as it was read, and is rejected when it changed. While another writer may change that data, the **write** checks it by a version, a compare-and-set or a **lock**.

## Why

Two writers who read the same state otherwise overwrite each other, and the first update is lost without a trace — optimistic concurrency control.

## Examples

```pseudo title="Avoid"
# carts/application/use-cases/commands/add-line.use-case
function createAddLine({ cartRepository })
  return function(input, context)
    let cart = await cartRepository.find(input.cartId, context)
    let next = addLine(cart, input.line)

    await cartRepository.save(next, context)
```

```pseudo title="Prefer"
# carts/application/use-cases/commands/add-line.use-case
function createAddLine({ cartRepository })
  return function(input, context)
    let cart = await cartRepository.find(input.cartId, context)
    let next = addLine(cart, input.line)

    await cartRepository.save(next, { expectedVersion: cart.version }, context)
```
