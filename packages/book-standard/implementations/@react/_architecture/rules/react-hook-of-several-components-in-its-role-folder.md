---
level: should
fact-type: code-lives-in-layer
about:
  role: code
  concept: react-hook
with: []
tightens: code-placed-by-its-reason-to-change
---

Every **React hook** two or more **components** use, or a **library** offers,
lies in a `${parameter.hook-folder}/` at the level it lifts to.
There each is a **folder module** of its own, such as `media-query/` for `useMediaQuery`.
Exempt: a **React hook** that is a **binding unit**,
and one that reads a **provider**'s **React context**.

## Why

A hook two components use, left in one component's hooks file,
ties the other to that component and moves or breaks with it,
and lifted to a level that holds only role folders it has no folder of its own,
so it lands in a folder of another role, where no reader looks for it.

## Examples

```text title="Avoid"
src/libs/ui/components/
├── dialog/
│   └── dialog.hooks.ts          useMediaQuery, which the sheet uses too
└── sheet/
```

```text title="Prefer"
src/libs/ui/
├── components/
│   ├── dialog/
│   └── sheet/
└── hooks/
    └── media-query/
        ├── media-query.hooks.ts
        └── <surface>
```

```text title="Prefer"
src/<framework>/                 the framework's folder module of a library
├── components/
├── hooks/
│   └── media-query/
│       ├── media-query.hooks.ts
│       └── <surface>
└── <surface>
```
