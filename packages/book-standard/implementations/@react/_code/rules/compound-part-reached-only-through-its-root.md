---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reached, concept: compound-part}
with: []
tightens: null
---

Every **compound's part** is reached only through the **compound's root**, as `Root.Part`. The **compound** exports only its root and its **prop** **types**.

## Why

A part imported on its own renders outside its root and loses what the root shares with it, and the dot names the compound a part belongs to.

It builds on `component-with-regions-is-a-compound`.

## Examples

```tsx title="Avoid"
// src/presentation/components/order-card/index.ts
export { OrderCard, OrderCardHeader, OrderCardTotal } from './order-card';

// src/presentation/screens/order-screen/order-screen.tsx
<OrderCard>
  <OrderCardHeader order={order} />
  <OrderCardTotal order={order} />
</OrderCard>
```

```tsx title="Prefer"
// src/presentation/components/order-card/index.ts
export { OrderCard } from './order-card';
export type { OrderCardProps } from './order-card';

// src/presentation/screens/order-screen/order-screen.tsx
<OrderCard>
  <OrderCard.Header order={order} />
  <OrderCard.Total order={order} />
</OrderCard>
```
