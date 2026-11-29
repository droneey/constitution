---
level: must
fact-type: artefact-has-artefact
about: {role: counterpart, concept: surface}
with: []
tightens: null
---

Only a **folder module** and a **folder** of one kind, a **role folder**, have a **surface**. A **layer folder**, the **source** of a **program** no **package** imports and a **domain layer**'s ${parameter.piece}/ have none. Exempt: ${parameter.composition-root}/, the one door through which an **entry file** takes the **program**.

## Why

A surface on a layer folder lets one import reach members the import rules keep apart, and couples its caller to members it never uses.

## Examples

```text title="Tree"
src/                            a program's source: no surface
├── <entry>
├── root/
│   └── <surface>               the one layer with a surface
└── features/                   a layer: no surface
    └── orders/
        ├── <surface>           a module: its door
        └── domain/             a layer: no surface
            └── order/          a concept folder: no surface
                └── entities/
                    └── <surface>   a role folder of one kind: a surface
```
