---
level: must
fact-type: participant-reads-artefact
about: {role: artefact, concept: catalogue}
with: []
tightens: null
---

Every **catalogue** is kept in a **catalogue format** that **translation** **tools** read.

## Why

A format no translation tool reads is translated by hand, and every hand copy drifts from its source.

## Examples

```text title="Avoid"
locales/
├── uk.messages   messages built by functions
└── pl.messages
```

```text title="Prefer"
locales/
├── uk.xliff
└── pl.xliff
```
