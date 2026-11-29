---
level: should
fact-type: code-offers-code
about: {role: offered, concept: function}
with: []
tightens: function-kind-spelled-on-its-type
---

Every **parse** of, **conversion** into and **derived value** of a **type** that has a **companion** is a member of that **companion**. One of a **type** that has none, such as an **enumeration**, is a free **function**. Exempt: a **parse** or a **conversion** from an **outside system**'s own **shape**, such as a response or a row, though the **text** of one **value**, such as an amount's, is no such **shape**; a rendering of the **value** for a **person**, such as its **text** in a **locale**; and a **conversion** between two **types** whose homes are barred from knowing each other.

## Why

A derived value written as a free function collides with another binding of its name in its caller, as `computeTotal` with the `computeTotal` of a cart its caller also imports, while one reached through its companion collides with nothing.

## Examples

```ts title="Avoid"
// src/features/orders/domain/order/entities/order.aggregate.ts
export const Order = {
  checkIsPaid: (order: Order): boolean => order.status === OrderStatus.Paid,
};

export const computeTotal = (order: Order): Money =>
  order.lines.reduce((sum, line) => Money.add(sum, line.price), Money.createZero(order.currency));
```

```ts title="Prefer"
// src/features/orders/domain/order/entities/order.aggregate.ts
export const Order = {
  checkIsPaid: (order: Order): boolean => order.status === OrderStatus.Paid,
  computeTotal: (order: Order): Money =>
    order.lines.reduce((sum, line) => Money.add(sum, line.price), Money.createZero(order.currency)),
};
```
