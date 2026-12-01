---
level: must
fact-type: spec-proves-boundary
about:
  role: spec
  concept: spec
with: []
tightens: null
---

Each **boundary** of the tree has its **spec**. The **boundaries** are a **use case**, with the **parse** of its **operation input**; an **aggregate**, through its transitions, **predicates** and **derived values**; a **domain service**; a **value object** with an **invariant**; an **adapter**; a **delivery unit**; a **binding unit** that decides; an **interface-wide unit**; a **composition module**'s reusable **unit**; a **lib**; and composition, where it derives a **fact** or implements a **port**.

## Why

A unit another part relies on that has no spec breaks unseen, and a spec of what sits behind a surface breaks whenever it moves while the behaviour stays.

## Examples

```text title="Tree"
src/
├── <entry>                             no spec: proven by the boot spec
├── root/                               no spec: proven by the boot spec
├── features/orders/
│   ├── domain/
│   │   ├── order/transitions/          spec: the aggregate, through its transitions
│   │   ├── order/value-objects/        spec: a value object with an invariant
│   │   └── order/errors/               no spec: proven through callers
│   ├── application/
│   │   └── use-cases/                  spec: each use case, with its parse
│   ├── infrastructure/database/        spec: an adapter
│   ├── presentation/                   spec: a delivery unit, a binding unit that decides
│   └── <surface>
├── composition/checkout/               spec where it derives a fact
└── libs/retry/                         spec: a lib
```
