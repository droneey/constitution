---
level: must
fact-type: artefact-lies-in-artefact
about: {role: container, concept: chapter-level}
with: []
tightens: null
---

Every **chapter level** holds a `vocabulary.yaml` and a `markers.yaml`, a **chapter**'s also a `chapter.yaml`, and every **slice** holds a `vocabulary.yaml` and a `markers.yaml`, empty or not.

## Why

A record file present in every place tells its reader and its tools where a record would lie, while a file missing in one place leaves both unable to tell an empty place from a forgotten one.

## Examples

```text title="Avoid"
implementations/@ky/
├── chapter.yaml
└── _code/
    └── rules/
```

```text title="Prefer"
implementations/@ky/
├── chapter.yaml
├── vocabulary.yaml     concepts: [], fact-types: [], parameters: []
├── markers.yaml        []
└── _code/
    ├── vocabulary.yaml
    ├── markers.yaml
    └── rules/
```
