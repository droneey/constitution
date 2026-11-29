---
level: should
fact-type: code-lies-in-artefact
about: {role: code, concept: piece}
with: []
tightens: null
---

Every **piece** shared across **features**, **composition modules** included, is placed by its meaning. With a business meaning it lifts to the **kernel** only as the **rules** of composition allow. Without one it goes to the top-level ${parameter.piece}/, or to a **role folder** of the **kernel** where the **domain layer**, the **application layer** or the **kernel** needs it, as a guard of exhaustiveness or a base **error** does. One any **program** could use goes to **libs**, a vendor's **client** among them.

## Why

A piece placed against its meaning is not where a reader looks for it, and one the inner layers need, placed where they may not import it, is copied into each.

## Examples

```text title="Tree"
src/
├── kernel/
│   ├── value-objects/         business meaning: money.value-object
│   └── types/                 no meaning, needed by the domain: brand.types
├── shared/
│   └── pagination/            no business meaning
└── libs/
    └── retries/               makes sense in any program
```
