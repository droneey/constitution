---
level: must
fact-type: artefact-lies-beside-artefact
about:
  role: artefact
  concept: rule-of-one-thing
with: []
tightens: rule-of-one-thing-lives-beside-its-data
---

Every **rule of one thing**, of an **aggregate**, an **entity** or a **value object**, is a **function** of its **companion**, never a **method** of a **class**. Such are the thing's **predicates** and **derived values**, and a **value object**'s **operations**. Exempt: a **rule of one thing** of an **enumeration**, which has no **companion**.

## Why

An instance of a class loses its methods when it crosses a cache, storage, a worker or a message, which carry plain data as it is, and a rule kept apart from its type's name is looked for in every file that uses the type.

## Examples

```ts title="Avoid"
// src/features/orders/domain/order/entities/order.aggregate.ts
export class Order {
  constructor(
    readonly id: OrderId,
    readonly status: OrderStatus,
    readonly lines: readonly OrderLine[],
  ) {}

  checkIsCancellable(): boolean {
    return this.status === OrderStatus.Placed;
  }
}
```

```ts title="Prefer"
// src/features/orders/domain/order/entities/order.aggregate.ts
export type Order = {
  readonly id: OrderId;
  readonly status: OrderStatus;
  readonly lines: readonly OrderLine[];
};

export const Order = {
  checkIsCancellable: (order: Order): boolean => order.status === OrderStatus.Placed,
};
```
