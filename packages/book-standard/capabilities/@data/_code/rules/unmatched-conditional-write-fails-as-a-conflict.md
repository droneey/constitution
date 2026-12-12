---
level: must
fact-type: occurrence-precedes-occurrence
about:
  role: later
  concept: write
with: []
tightens: write-on-read-data-is-conditional
---

Every conditional **write** that the **store** applied to nothing fails as a **write conflict**,
never passing as done.
The **code** that writes recognises it by the **store**'s own **answer**,
such as a count of no record changed or a compare-and-set that found another **value**.

## Why

A conditional update that matched nothing raises no failure in most stores,
so code that reads no count reports as saved a change the store refused,
and the lost update the check was there to stop goes unseen.

## Examples

```pseudo title="Avoid"
# carts/infrastructure/database/cart-repository.adapter
function writeCart(tx, cart)
  await tx.update(CartSchema,
    { id: cart.id, version: cart.loadedVersion },
    convertToCartRow(cart))  # matching nothing passes as saved
```

```pseudo title="Prefer"
# carts/infrastructure/database/cart-repository.adapter
function writeCart(tx, cart)
  let changed = await tx.update(CartSchema,
    { id: cart.id, version: cart.loadedVersion },
    convertToCartRow(cart))

  if changed == 0 then
    throw new LostRaceError(cart.id)
```
