---
level: must
fact-type: code-lies-in-artefact
about:
  role: code
  concept: configuration-provider
with: []
tightens: null
---

The **configuration provider** sits at the **edge**,
in the top-level `${parameter.infrastructure-folder}/${parameter.configuration-provider}/`.

## Why

A provider placed inside a feature is reached by the units beside it,
so the host's settings are read deep inside the program,
where no spec drives that code without setting them.

## Examples

```text title="Avoid"
src/
├── root/
└── features/
    └── orders/
        └── application/
            └── config        reads the environment
```

```text title="Prefer"
src/
├── root/
├── infrastructure/
│   └── config/
└── features/
    └── orders/
```
