---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: file
with: []
tightens: null
---

Every **file** of a route or a layout that Expo Router reads sits in the **routes folder** at `src/app`, never in an `app` beside `src` or in a **folder** the config plugin's `root` option sets.

## Why

Expo calls a moved routes folder highly discouraged and takes no bug report on one (docs.expo.dev, src directory), and a routes folder no layer claims is one the import rules refuse the router in, though every route file imports it.

## Examples

```text title="Avoid"
app/
├── _layout.tsx
└── orders.tsx
src/
├── features/orders/
└── root/
```

```text title="Prefer"
src/
├── app/
│   ├── _layout.tsx
│   └── orders.tsx
├── features/orders/
└── root/
```
