---
level: should
fact-type: code-lives-in-layer
about:
  role: code
  concept: component
with: []
tightens: code-placed-by-its-reason-to-change
---

Every **component** lives where its **knowledge** lives, one installed as **source** included.
A generic **component primitive** lives in `${parameter.libs}/${parameter.ui-kit-folder}/`
or in a **library** of them; a **screen piece**, beside its **screen**;
a **component** that one **feature** alone knows or uses, in that **feature**'s **presentation**;
one that knows the **features** a **composition module** composes,
in that **module**'s **presentation**;
one that assembles several **features** no **composition module** composes,
such as the **program**'s shell or a **widget** of several **features**,
in the **program's presentation**;
and one specific to the **program** that knows no **feature** and serves two or more,
in `shared/ui`.

## Why

A component placed apart from its knowledge is not where a reader looks for it,
and changes with code it does not sit beside — the common closure principle.

## Examples

```text title="Avoid"
src/
├── libs/ui/components/
│   ├── button/
│   └── status-badge/          knows the orders feature's statuses
└── features/orders/presentation/components/
    └── orders-table/
```

```text title="Prefer"
src/
├── libs/ui/components/
│   └── button/
└── features/orders/presentation/components/
    ├── orders-status-badge/
    └── orders-table/
```

```text title="Prefer"
src/                           a library of component primitives
├── <framework>/
│   ├── components/
│   │   └── button/
│   └── <surface>
└── <surface>
```
