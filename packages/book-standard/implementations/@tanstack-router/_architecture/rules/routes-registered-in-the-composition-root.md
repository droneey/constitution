---
level: must
fact-type: code-registers-code
about:
  role: registrar
  concept: route
with: []
tightens: null
---

Every **route** is a **file** **route** under
`${parameter.composition-root}/${parameter.route-folder}/`.
TanStack **Router** generates its tree from them into `${parameter.composition-root}/`,
and `${parameter.composition-root}/router.ts`,
or `${parameter.composition-root}/router.tsx` where it writes markup, creates the **router**.

## Why

A route registered elsewhere is not found by a reader who looks
for a URL's screen in the root's file tree,
and the root no longer lists everything the program answers.

## Examples

```text title="Avoid"
src/
├── features/orders/presentation/routes/
│   └── orders.tsx
├── routes/
│   └── __root.tsx
├── routeTree.gen.ts
└── router.ts
```

```text title="Prefer"
src/
├── presentation/screens/orders-screen/
│   └── orders-screen.tsx
└── root/
    ├── routes/
    │   ├── __root.tsx
    │   └── orders.tsx
    ├── routeTree.gen.ts
    └── router.ts
```
