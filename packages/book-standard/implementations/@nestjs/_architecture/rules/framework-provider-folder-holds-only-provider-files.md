---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: container
  concept: framework-provider
with: []
tightens: null
---

Every **providers folder**, `${parameter.framework-provider}/`,
holds only the **framework**'s providers.
A custom provider, a **pipe** and an **interceptor** sit in the `${parameter.framework-provider}/`
**folder** of the **presentation**, or of `${parameter.composition-root}/`, whose **module** lists
them, and that **folder** holds only `.providers.ts`, `.pipe.ts` and `.interceptor.ts` **files** and
its **surface**; a **class** the **program** writes, such as a **use case**, a **port** or an
**adapter**, keeps the suffix and the **folder** of its role.

## Why

A provider kept away from the module that lists it is looked for in vain,
and a class of the program's own layers filed among the framework's providers leaves the layer whose
rules govern it.

## Examples

```text title="Avoid"
features/orders/presentation/
├── module/orders.module.ts
└── providers/
    ├── orders.providers.ts
    ├── order-id.pipe.ts
    ├── place-order.use-case.ts
    └── index.ts
```

```text title="Prefer"
features/orders/
├── application/use-cases/commands/
│   ├── place-order.use-case.ts
│   └── index.ts
└── presentation/
    ├── module/orders.module.ts
    └── providers/
        ├── orders.providers.ts
        ├── order-id.pipe.ts
        └── index.ts
```
