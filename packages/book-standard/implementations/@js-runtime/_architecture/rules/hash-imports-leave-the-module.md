---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reacher, concept: import}
with: []
tightens: null
---

Every **import** of its **package**'s own **code** that leaves its **module** is written from `#/`, never by a relative **path**.

## Why

An import that crosses a module's border written as a relative path reads like one inside it, so neither a reviewer nor the tool that holds the surfaces can tell which imports go through a surface.

## Examples

```ts title="Avoid"
// src/features/orders/application/use-cases/commands/place-order.use-case.ts
import { priceCart } from '../../../../pricing';
```

```ts title="Prefer"
// src/features/orders/application/use-cases/commands/place-order.use-case.ts
import { priceCart } from '#/features/pricing';
```
