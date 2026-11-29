---
level: must
fact-type: function-changes-runtime-entity
about: {role: changed, concept: value}
with: []
tightens: value-immutable-by-default
---

In a **typed file**, every **type** of an **entity**, a **value** equal by its data or an **event** is read-only. Its fields are `readonly`, its lists `readonly T[]`, and its maps and sets `ReadonlyMap` and `ReadonlySet`.

## Why

A mutable field lets any holder change the value under every other holder, and the compiler lets a mutation the domain never meant pass wherever the value travels.

## Examples

```ts title="Avoid"
// src/features/orders/domain/order/events/order-placed.event.ts
export type OrderPlaced = {
  orderId: OrderId;
  lines: OrderLine[];
  placedAt: Temporal.Instant;
};
```

```ts title="Prefer"
// src/features/orders/domain/order/events/order-placed.event.ts
export type OrderPlaced = {
  readonly orderId: OrderId;
  readonly lines: readonly OrderLine[];
  readonly placedAt: Temporal.Instant;
};
```
