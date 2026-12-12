---
level: must
fact-type: code-imports-dependency
about:
  role: importer
  concept: code
with: []
tightens: null
---

All **production code** of an **application layer** imports no installed **dependency**.
That of a **domain layer** or of the **kernel** imports none
but a **pure library** the project names, `${parameter.pure-libraries}`.
Every other installed **dependency** these layers would need is imported only at the **edge**.

## Why

A dependency imported wherever it is handy spreads its volatility into layers
that should change only with the business,
and a list of what those layers may not import misses every dependency nobody wrote down,
such as a schema library in the domain, while a list of what they may import holds them all —
the dependency rule.

## Examples

```text title="Tree"
src/
├── <entry>                 any
├── root/                   any
├── composition/            any
├── features/orders/
│   ├── presentation/       any
│   ├── application/        none
│   ├── domain/             none but a pure library the project names
│   └── infrastructure/     any
├── kernel/                 none but a pure library the project names
├── shared/                 any
├── infrastructure/         any
└── libs/                   any
```

```pseudo title="Avoid"
# orders/domain/order/value-objects/sku.value-object
import { z } from "zod"
```

```pseudo title="Prefer"
# orders/domain/order/value-objects/sku.value-object
function createSku(text)
  if not matchesSkuFormat(text) then
    return InvalidSkuError({ text })

  return Sku(text)
```
