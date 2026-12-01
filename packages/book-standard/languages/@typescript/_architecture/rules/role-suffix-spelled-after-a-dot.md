---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: role-file
with: []
tightens: file-carries-its-role-suffix
---

Every **role file** is named `<name>.<role>.ts`, or `<name>.<role>.tsx` where it writes markup. Its role is spelled after a dot.

## Why

A role joined to a kebab-case name by a hyphen reads as one more word of that name, so neither a reader nor a tool can tell the role apart from it.

## Examples

```text title="Avoid"
src/features/orders/application/
├── contracts/
│   └── order-repository-port.ts
└── use-cases/commands/
    └── cancel-order-use-case.ts
```

```text title="Prefer"
src/features/orders/application/
├── contracts/
│   └── order-repository.port.ts
└── use-cases/commands/
    └── cancel-order.use-case.ts
```
