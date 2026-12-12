---
level: should
fact-type: code-lies-in-artefact
about:
  role: code
  concept: code
with: []
tightens: null
---

No **probe** or **stop path** of a **server** knows anything of the **product**.
Each lives in `${parameter.libs}/` or comes with the **server**'s **framework**
as **helpers** the **program** calls,
and no **feature** or **delivery unit** of the **product** holds one.

## Why

A probe or a stop path written into the product is written and proven again in every server,
and the feature or delivery unit that holds it must reach every part the root alone knows.

## Examples

```text title="Avoid"
src/
├── main.ts
├── root/
└── features/orders/
    └── presentation/bindings/
        ├── health.ts
        └── graceful-stop.ts
```

```text title="Prefer"
src/
├── main.ts
├── root/
├── features/orders/
│   └── presentation/
└── libs/server-lifecycle/
    ├── probes.ts
    ├── readiness.ts
    ├── stop.ts
    └── index.ts
```
