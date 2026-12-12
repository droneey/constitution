---
level: must
fact-type: artefact-reached-through-artefact
about:
  role: reacher
  concept: import
with: []
tightens: null
---

Every **import** of its **package**'s **code** is written from `#/` where it leaves its **module**,
and by a relative **path** inside it.

## Why

An import that crosses a module's border written as a relative path reads like one inside it,
and one inside written from `#/` reads like a crossing,
so neither a reviewer nor the tool that holds the surfaces can tell
which imports go through a surface.

## Examples

```ts title="Avoid"
// src/features/orders/application/use-cases/commands/place-order.use-case.ts
import { priceCart } from '../../../../pricing';
import { placeOrder } from '#/features/orders/domain/order/transitions/order.transitions';
```

```ts title="Prefer"
// src/features/orders/application/use-cases/commands/place-order.use-case.ts
import { priceCart } from '#/features/pricing';
import { placeOrder } from '../../../domain/order/transitions/order.transitions';
```
