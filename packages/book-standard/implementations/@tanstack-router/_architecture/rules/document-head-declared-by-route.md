---
level: must
fact-type: code-declares-declaration
about: {role: code, concept: screen}
with: []
tightens: document-metadata-owned-by-screen
---

Every **screen**'s **document** metadata is declared in its **route**'s `head`, which takes it from the **surface** of the **screen**'s **module**.

## Why

The router reads the metadata only from the route, so metadata declared elsewhere never reaches the head, and metadata written in the route itself is kept apart from the screen whose content it describes, and drifts from it.

## Examples

```tsx title="Avoid"
export const Route = createFileRoute('/orders/')({
  head: () => ({ meta: [{ title: 'Orders | Shop' }] }),
  component: OrdersRoute,
});
```

```tsx title="Prefer"
import { buildOrdersScreenHead } from '../../../presentation';

export const Route = createFileRoute('/orders/')({
  head: () => buildOrdersScreenHead(),
  component: OrdersRoute,
});
```
