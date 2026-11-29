---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reacher, concept: import}
with: []
tightens: null
---

Every **import** inside its own **module** is written by a relative **path**, never from `#/`.

## Why

A `#/` path that names its own module's folder reaches the module's surface, the import its parent bars, and one that names a file inside reads like a crossing of the module's border.

## Examples

```ts title="Avoid"
// src/features/orders/application/use-cases/commands/place-order.use-case.ts
import { placeOrder } from '#/features/orders/domain/order/transitions/order.transitions';
```

```ts title="Prefer"
// src/features/orders/application/use-cases/commands/place-order.use-case.ts
import { placeOrder } from '../../../domain/order/transitions/order.transitions';
```
