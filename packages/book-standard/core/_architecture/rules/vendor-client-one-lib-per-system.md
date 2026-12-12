---
level: should
fact-type: code-lies-in-artefact
about:
  role: container
  concept: folder-module
with: []
tightens: null
---

Every vendor's **client** in `${parameter.libs}/` is a **folder module** of its own,
one per **outside system**.

## Why

Two systems' clients in one folder module change together whenever either system changes,
and the adapters of one system import the other's with it.

## Examples

```text title="Avoid"
src/libs/
└── vendor-clients/
    ├── card-provider-client
    ├── mail-provider-client
    └── <surface>
```

```text title="Prefer"
src/libs/
├── card-provider/
│   ├── card-provider-client
│   └── <surface>
└── mail-provider/
    ├── mail-provider-client
    └── <surface>
```
