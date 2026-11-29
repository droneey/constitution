---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reacher, concept: import}
with: []
tightens: module-reached-only-through-its-surface
---

Every **import** of a **surface** ends at its **folder**, never at its `index` or a **file** below it. It names the **folder**, as `…/features/<feature>` or `…/kernel/errors` do. Exempt: **code** that a runtime mapping no **folder** to its **surface** loads without a bundler, whose **import** ends at the **surface**'s **file**.

## Why

An import that ends at `index` or at a file below it hides whether it went through the door, so a breach of the surface reads like any other import.

## Examples

```ts title="Avoid"
// src/root/orders.ts
import { createCancelOrder } from '../features/orders/index';
import { AppError } from '../kernel/errors/app.error';
```

```ts title="Prefer"
// src/root/orders.ts
import { createCancelOrder } from '../features/orders';
import { AppError } from '../kernel/errors';
```
