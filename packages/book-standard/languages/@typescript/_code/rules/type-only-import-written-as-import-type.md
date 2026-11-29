---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: import}
with: []
tightens: null
---

Every **name** used only as a **type** is imported in an `import type` of its own. An **import** or a re-export writes the **names** it uses only as **types** in an `import type` or `export type` apart from the **names** it uses as **values**, and no **name** is marked `type` inside the braces. Exempt: a **class** a **framework** reads from a **decorator**'s metadata, which its **chapter** names.

## Why

A type imported among values loads its module at run time, for side effects nobody wanted, and can close an import cycle that only types formed.

## Examples

```ts title="Avoid"
// src/features/orders/application/use-cases/commands/cancel-order.use-case.ts
import { OrderNotFoundError, type OrderRepositoryPort } from '../../contracts';
```

```ts title="Prefer"
// src/features/orders/application/use-cases/commands/cancel-order.use-case.ts
import { OrderNotFoundError } from '../../contracts';
import type { OrderRepositoryPort } from '../../contracts';
```
