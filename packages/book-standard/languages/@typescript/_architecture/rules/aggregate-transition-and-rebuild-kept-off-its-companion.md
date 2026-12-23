---
level: must
fact-type: artefact-lies-beside-artefact
about:
  role: artefact
  concept: rebuild-from-storage
with: []
tightens: null
---

Every **aggregate transition**
and every **aggregate**'s **rebuild from storage** is a free **function**,
never a **function** the **aggregate**'s **companion** holds.
An **aggregate transition** is one of its **concept**'s `${parameter.aggregate-transition-folder}/`.
A **rebuild from storage**, which its aggregate repository's **adapter** calls,
known by the `${parameter.rebuild-word}` its **name** opens with,
is one its root's **file** exports beside the **type**.

## Why

The companion goes onto the feature's surface with the aggregate's predicates and derived values,
so a transition or a rebuild it holds goes there too,
and a presentation or an adapter that imports the companion can change the aggregate,
while a use case that reaches the rebuild builds an aggregate its starting transition never checked.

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

```ts title="Avoid"
// src/features/orders/domain/order/entities/order.aggregate.ts
export const Order = {
  checkIsCancellable: (order: Order): boolean => order.status === OrderStatus.Placed,
  /** @throws {OrderNotCancellableError} when the order is past placing */
  cancel: (order: Order): Order => {
    if (!Order.checkIsCancellable(order)) {
      throw new OrderNotCancellableError(order.id);
    }
    return { ...order, status: OrderStatus.Cancelled };
  },
};
```

```ts title="Prefer"
// src/features/orders/domain/order/entities/order.aggregate.ts
export const Order = {
  checkIsCancellable: (order: Order): boolean => order.status === OrderStatus.Placed,
};

// src/features/orders/domain/order/transitions/order.transitions.ts
/** @throws {OrderNotCancellableError} when the order is past placing */
export const cancel = (order: Order): Order => {
  if (!Order.checkIsCancellable(order)) {
    throw new OrderNotCancellableError(order.id);
  }
  return { ...order, status: OrderStatus.Cancelled };
};
```
