---
level: must
fact-type: value-built-by-code
about: {role: value, concept: aggregate}
with: []
tightens: aggregate-changed-only-by-its-transitions
---

No **code** outside an **aggregate**'s transitions and its **rebuild from storage** writes an object **literal**, a spread or a `structuredClone` of it. This holds for its **inner entities** too, in **specs** as in production.

## Why

The compiler accepts any object of the right shape as the aggregate, so only these functions keep a state nothing checked from existing.

## Examples

```ts title="Avoid"
// src/features/orders/application/use-cases/commands/refund-order.use-case.test.ts
const order: Order = { id: orderId, status: OrderStatus.Paid, lines: [line] };
const orderRepository = new OrderRepositoryFake([order]);
```

```ts title="Prefer"
// src/features/orders/application/use-cases/commands/refund-order.use-case.test.ts
const order = pay(place({ orderId, lines: [line] }), { paidAt });
const orderRepository = new OrderRepositoryFake([order]);
```
