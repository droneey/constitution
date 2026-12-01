---
level: should
fact-type: value-written-in-artefact
about:
  role: value
  concept: value-object
with: []
tightens: null
---

Every **value object**, an **enumeration** and an **identifier** included, and every **constant** with a business meaning lifts to the **kernel** only when two or more **features** use it with the meaning the **glossary** gives its **word** in each, and until then belongs to the **feature** that holds it. Every other **feature** that reads such a **type** differently keeps a narrow view of its own, into which composition translates it.

## Why

A value object lifted before two features share its meaning guesses at a sharing that may never come, and one shared by features that read it differently has to satisfy them all and stops them changing apart — shared kernel.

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
