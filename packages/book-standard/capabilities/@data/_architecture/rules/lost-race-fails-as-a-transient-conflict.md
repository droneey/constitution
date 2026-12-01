---
level: must
fact-type: occurrence-has-quality
about:
  role: occurrence
  concept: aggregate-save
with: []
tightens: null
---

Every **save** of an **aggregate** that loses a race fails as a **lost race**: the **adapter** that makes it maps the **store**'s **failure** to one, a **failure** of uniqueness included, never to a **defect**.

## Why

A lost race met as a defect ends work that a run from a fresh load would complete, or find already done, and one met as a lasting refusal turns a moment's race into a failure its caller shows — optimistic concurrency control.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/order-repository.adapter
function insertOrder(tx, order)
  try
    await tx.insert(OrderSchema, convertToOrderRow(order))
  catch UniqueViolation as violation
    throw new OrderAlreadyExistsError(order.id, { cause: violation })  # a lasting refusal for a moment's race
```

```pseudo title="Prefer"
# kernel/errors/lost-race.error
class LostRaceError extends TransientError

# orders/infrastructure/database/order-repository.adapter
function insertOrder(tx, order)
  try
    await tx.insert(OrderSchema, convertToOrderRow(order))
  catch UniqueViolation as violation
    throw new LostRaceError(order.id, { cause: violation })
```
