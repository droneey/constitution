---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: typed-file}
with: []
tightens: format-has-one-extension
---

Every **typed file** among the **sources** is a `.ts` or a `.tsx` **file**, never a `.mts` or a `.cts` **file**. Every `.tsx` **file** writes markup. Exempt: a **file** a **framework** or a **tool** reads by its spelling, which its **chapter** names.

## Why

A source file with another extension is missed by every glob and tool written for the one spelling, and a `.tsx` file that writes no markup tells its reader it renders when it does not, and is parsed for markup it does not hold.

## Examples

```text title="Avoid"
src/libs/csv/
├── index.ts
└── parse-csv.mts
```

```text title="Prefer"
src/libs/csv/
├── index.ts
└── parse-csv.ts
```

```tsx title="Avoid"
// src/features/orders/presentation/utils/get-order-status-label-key.utils.tsx
export const getOrderStatusLabelKey = (status: OrderStatus): string => `orders.status.${status}`;
```

```ts title="Prefer"
// src/features/orders/presentation/utils/get-order-status-label-key.utils.ts
export const getOrderStatusLabelKey = (status: OrderStatus): string => `orders.status.${status}`;
```
