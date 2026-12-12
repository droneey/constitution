---
level: must
fact-type: code-lies-in-artefact
about:
  role: code
  concept: code
with: []
tightens: null
---

Every **package**'s **source** and **specs** sit in the **folders** the vocabulary names for them:
its **source** in its **source folder**, `${parameter.source-folder}/`,
a **spec** kept beside the **code** it proves in a **folder of specs beside the code**,
`${parameter.colocated-spec-folder}/`,
one kept apart from the **source** in the **folder of specs apart from the source**,
`${parameter.separate-spec-folder}/`,
and an **end-to-end spec** in the **folder of end-to-end specs**,
`${parameter.end-to-end-spec-folder}/`, inside that one.

## Why

A source or a spec kept in a folder of another name is missed by every tool and reader that looks
for it under the name the chapters give,
as a spec that never runs or a source left out of the build.

## Examples

```text title="Avoid"
packages/invoices/
├── lib/
│   └── invoice-total
└── specs/
    └── invoice-total.test
```

```text title="Prefer"
packages/invoices/
└── src/
    ├── invoice-total
    └── __tests__/
        └── invoice-total.test
```
