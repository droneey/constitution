---
level: must
fact-type: code-lies-in-artefact
about: {role: code, concept: aggregate-transition}
with: []
tightens: null
---

Every **aggregate transition** is a free **function** of its **concept**'s ${parameter.aggregate-transition-folder}/, never a **function** its **aggregate**'s **companion** holds.

## Why

The companion goes onto the feature's surface with the aggregate's predicates and derived values, so a transition it holds goes there too, and a presentation or an adapter that imports the companion can change the aggregate.

## Examples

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
