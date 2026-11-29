---
level: must
fact-type: code-lies-in-artefact
about: {role: code, concept: type}
with: []
tightens: type-has-one-home
---

No **type** of the **program** is declared ambient. It is exported by a **module** and imported where it is used, never declared in a global `.d.ts` or `declare global`; an ambient **declaration** only describes what the runtime or a **library** provides.

## Why

An ambient type reaches every file unseen, a layer that must not know it included, where no import shows where its meaning comes from and no import rule can hold it.

## Examples

```ts title="Avoid"
// src/features/orders/domain/order/entities/order-line.entity.d.ts
type OrderLine = {
  readonly sku: Sku;
  readonly quantity: Quantity;
};
```

```ts title="Prefer"
// src/features/orders/domain/order/entities/order-line.entity.ts
export type OrderLine = {
  readonly sku: Sku;
  readonly quantity: Quantity;
};

// src/features/orders/domain/order/entities/order.aggregate.ts
import type { OrderLine } from './order-line.entity';
```
