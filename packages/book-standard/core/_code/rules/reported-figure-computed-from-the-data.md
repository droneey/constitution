---
level: must
fact-type: artefact-copies-artefact
about: {role: copy, concept: fact}
with: []
tightens: null
---

Every figure a **document** or a message reports about a **fact** of the **program**'s data is computed from that data.

## Why

A figure written by hand about the program's data drifts from the data at its next change, and the document then reports what is no longer true — a single source of truth.

## Examples

```text title="Avoid"
README.md
The checkout accepts 12 currencies.
```

```text title="Prefer"
README.md
The checkout accepts the currencies listed in `currencies.gen.md`, written from `Currency`.
```
