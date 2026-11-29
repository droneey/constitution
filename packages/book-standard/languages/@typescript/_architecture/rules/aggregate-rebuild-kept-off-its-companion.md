---
level: must
fact-type: artefact-lies-beside-artefact
about: {role: artefact, concept: rebuild-from-storage}
with: [data]
tightens: null
---

Every **aggregate**'s **rebuild from storage**, which its **aggregate repository**'s **adapter** calls, is a free **function** its root's **file** exports beside the **type**, never a **function** its **companion** holds.

## Why

The companion goes onto the feature's surface with the aggregate's predicates and derived values, so a rebuild it holds goes there too, and a use case that reaches it builds an aggregate its starting transition never checked.

## Examples

```ts title="Avoid"
// src/features/orders/domain/order/entities/order.aggregate.ts
export const Order = {
  checkIsCancellable: (order: Order): boolean => order.status === OrderStatus.Placed,
  /** @throws {CorruptOrderError} when the stored order has no lines */
  restore: (stored: StoredOrder): Order => {
    if (stored.lines.length === 0) {
      throw new CorruptOrderError(stored.id);
    }
    return { id: stored.id, status: stored.status, lines: stored.lines };
  },
};
```

```ts title="Prefer"
// src/features/orders/domain/order/entities/order.aggregate.ts
export const Order = {
  checkIsCancellable: (order: Order): boolean => order.status === OrderStatus.Placed,
};

/** @throws {CorruptOrderError} when the stored order has no lines */
export const restoreOrder = (stored: StoredOrder): Order => {
  if (stored.lines.length === 0) {
    throw new CorruptOrderError(stored.id);
  }
  return { id: stored.id, status: stored.status, lines: stored.lines };
};
```
