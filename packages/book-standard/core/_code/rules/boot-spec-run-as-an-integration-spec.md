---
level: should
fact-type: run-executes-artefact
about: {role: artefact, concept: boot-spec}
with: []
tightens: null
---

Every **boot spec** is kept and run as an **integration spec** is, though no **engine** in it is real.

## Why

A boot spec kept among the unit specs runs where the network is barred and every case stays in process, so it fails there or is skipped, and the start it proves goes unproven.

## Examples

```text title="Avoid"
src/
├── main
└── __tests__/
    └── main.test
```

```text title="Prefer"
src/
├── main
└── __tests__/
    └── main.integration.test
```
