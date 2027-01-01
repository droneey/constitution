---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: container
  concept: book
with: []
tightens: null
---

Every **folder** of a **book** holds only what its tree gives it.
The **folders** at a **book**'s top are its **layers** and, where it brings the parser of a syntax,
`grammars/`, which holds only grammars, each a `<name>.wasm`,
beside `book.yaml` and the **files** of the **package** that ships the **book**,
such as its **manifest**, its **lockfile**, its declaration and its **readme**.
A **layer** holds **chapters**, and **core** holds its record **files**, its **slices** and,
where **agents** need a base, a `presets/` whose entries are keyed only by `'*'`.
A **chapter** holds its record **files**, its **slices**, the **chapters** under it and,
where its **tool** needs a base, a `presets/` whose entries are keyed only by `'*'`,
with the **plugins** they copy, and no **rule** of its own.
A **slice** holds its record **files**, its `rules/` and its `presets/`.
Exempt: the **test code** that lies beside the **plugins** it tests.

## Why

A book laid out its own way is learned before it is read,
and a tool that looks for a book's parts where the tree puts them misses the ones put elsewhere,
as it misses the rules of a grouping folder,
which promises its reader a link between them that may be false.

## Examples

```text title="Avoid"
implementations/@schema/@zod/
├── chapter.yaml
├── vocabulary.yaml
├── markers.yaml
├── rules.md                        a file the tree gives no place
└── _code/
    ├── vocabulary.yaml
    ├── markers.yaml
    └── parsing/                    a grouping folder
        └── rules/object-schema-strict.md
```

```text title="Prefer"
implementations/@schema/@zod/
├── chapter.yaml
├── vocabulary.yaml
├── markers.yaml
└── _code/
    ├── vocabulary.yaml
    ├── markers.yaml
    └── rules/
        ├── issues-become-error-details.md
        └── object-schema-strict.md
```
