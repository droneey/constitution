---
level: should
fact-type: name-written-in-case
about:
  role: name
  concept: name
with: []
tightens: null
---

Every **file** or **folder** is named in the **name case** its owner fixes:
the **language**'s for its **source** **files** and **module** **folders**,
a **tool**'s or a convention's for a **name** it looks up, and the project's,
`${parameter.name-case}`, where the choice is the project's.

## Why

Names in mixed cases are argued over at every new file,
and two names that differ only by case collide on a file system that ignores case.

## Examples

```text title="Avoid"
shop/
├── docs/
│   └── ReleaseNotes.md
└── features/orders/
    └── placeOrder.use-case
```

```text title="Prefer"
shop/
├── README.md
├── docs/
│   └── release-notes.md
└── features/orders/
    └── place-order.use-case
```
