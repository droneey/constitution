---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: top-level-shared}
with: []
tightens: null
---

The **top-level shared folder**, ${parameter.piece}/, stays plumbing: it imports no **feature**, **adapter** or **port**, the **kernel**'s included, and no **composition root**.

## Why

Plumbing that knows a feature becomes part of it, and every other feature that uses it is tied to it unseen.

## Examples

```pseudo title="Avoid"
# shared/pagination/page.types
import Order from "features/orders"

type OrderPage = {
  orders: Order[],
  next: Cursor,
}
```

```pseudo title="Prefer"
# shared/pagination/page.types
type Page<Row> = {
  rows: Row[],
  next: Cursor,
}
```
