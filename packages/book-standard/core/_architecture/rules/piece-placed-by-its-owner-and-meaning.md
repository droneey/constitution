---
level: should
fact-type: code-lies-in-artefact
about:
  role: code
  concept: piece
with: []
tightens: null
---

Every **piece** is placed by its owner and its meaning.
Within a **feature**, a **piece** one **concept** owns — its **identifier**, its **value objects** —
stays with it however many **concepts** use it,
and only what no **concept** owns goes to the **domain layer**'s `${parameter.piece}/`.
A **piece** shared across **features**, **composition modules** included,
lifts to the **kernel** with a business meaning only as the **rules** of composition allow.
Without one it goes to the top-level `${parameter.piece}/`,
or to a **role folder** of the **kernel** where the **domain layer**,
the **application layer** or the **kernel** needs it,
as a guard of exhaustiveness or a base **error** does.
One any **program** could use goes to **libs**, a vendor's **client** among them.
One two **adapter modules** share goes to **libs**,
taking what it needs of the **program** as **parameters**, or,
where it knows the **program** and holds no **effect**, to the top-level `${parameter.piece}/`.

## Why

A piece placed against its owner or its meaning is not where a reader looks for it:
one moved to the domain layer's `shared/` because a second concept uses it loses its owner,
so no one can tell whose rules it follows or who may change it, and one the inner layers need,
placed where they may not import it, is copied into each.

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
