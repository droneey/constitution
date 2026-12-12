---
level: must
fact-type: occurrence-precedes-occurrence
about:
  role: later
  concept: write
with: []
tightens: write-on-read-data-is-conditional
---

Every **write** decided on a **stored record**
that was read in serving an earlier **request** checks the **record's version** within
that **write**: it is an update or a compare-and-set conditional on the version read or,
for a create, one the **store**'s uniqueness of its **identifier** refuses,
and never a **read** of the version followed by a later **write**.

## Why

No lock outlives a request, so only a version the data carries shows
that what one request read changed before the next request writes,
and a version read before the write leaves a gap in which another writer moves it unseen —
optimistic concurrency control.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/order-repository.adapter
function writeOrder(tx, order)
  let stored = await tx.find(OrderSchema, order.id)

  if stored.version != order.loadedVersion then
    throw new LostRaceError(order.id)

  await tx.update(OrderSchema, { id: order.id }, convertToOrderRow(order))  # the version may move between the two
```

```pseudo title="Prefer"
# orders/infrastructure/database/order-repository.adapter
function writeOrder(tx, order)
  let changed = await tx.update(OrderSchema,
    { id: order.id, version: order.loadedVersion },
    convertToOrderRow(order))

  if changed == 0 then
    throw new LostRaceError(order.id)
```
