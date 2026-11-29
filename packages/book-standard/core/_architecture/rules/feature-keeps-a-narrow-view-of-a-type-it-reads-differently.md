---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: feature}
with: []
tightens: null
---

Every **feature** that reads another **feature**'s **type** differently keeps a narrow view of its own, into which composition translates the other's.

## Why

A type shared by features that read it differently has to satisfy them all and stops them changing apart — shared kernel.

## Examples

```text title="Avoid"
src/kernel/value-objects/
├── customer-id.value-object
└── parcel-size.value-object      only shipping uses it
```

```text title="Prefer"
src/kernel/value-objects/
└── customer-id.value-object
src/features/shipping/domain/parcel/value-objects/
└── parcel-size.value-object
```
