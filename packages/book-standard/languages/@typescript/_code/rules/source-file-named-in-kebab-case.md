---
level: must
fact-type: name-written-in-case
about:
  role: name
  concept: name
with: []
tightens: file-name-in-its-owners-case
---

Every **source** **file**'s **name** is in kebab-case. Exempt: a **name** a **framework** or a **tool** reads by its spelling, which its **chapter** names.

## Why

A file in another case is missed by the reader who looks for it by its name, and two names that differ only by case collide on a file system that ignores case.

## Examples

```text title="Avoid"
src/features/orders/application/use-cases/commands/
├── cancelOrder.use-case.ts
└── place_order.use-case.ts
```

```text title="Prefer"
src/features/orders/application/use-cases/commands/
├── cancel-order.use-case.ts
└── place-order.use-case.ts
```
