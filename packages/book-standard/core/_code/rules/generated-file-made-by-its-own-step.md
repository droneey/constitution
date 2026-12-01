---
level: should
fact-type: occurrence-makes-artefact
about:
  role: artefact
  concept: generated-file
with: []
tightens: null
---

Every **generated file** is made by a step of its own, run before whatever reads it. It is never made as part of the build that makes what the **code** ships.

## Why

A file only the build makes forces whatever reads it (a type check, a spec, another unit) to run the whole build first, and mixes what the code ships with what only its readers need.

## Examples

```text title="Avoid"
build     generate the client,
          compile
types     check the types: fails,
          client.gen is missing
```

```text title="Prefer"
generate  generate the client
types     generate, check the types
test      generate, run the specs
build     generate, compile
```
