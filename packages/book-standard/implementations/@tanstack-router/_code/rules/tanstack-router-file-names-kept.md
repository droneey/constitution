---
level: must
fact-type: name-written-in-case
about: {role: name, concept: name}
with: []
tightens: file-name-in-its-owners-case
---

Every **route file** keeps the **names** TanStack **Router** builds its tree from. Such **names** are `__root.tsx`; a pathless layout `_<name>/route.tsx`; a group `(<name>)/`; a parameter `$<param>.tsx`; and a **route** that leaves its parent's layout, `<name>_.tsx`.

## Why

The router builds its tree from these names alone, so a file named otherwise is a different route or none, and the screen it was meant for is missing.

## Examples

```text title="Avoid"
src/root/routes/
├── root.tsx
├── account-layout.tsx
├── orders/
│   └── order-id.tsx
└── index.tsx
```

```text title="Prefer"
src/root/routes/
├── __root.tsx
├── _account/
│   └── route.tsx
├── orders/
│   └── $orderId.tsx
└── index.tsx
```
