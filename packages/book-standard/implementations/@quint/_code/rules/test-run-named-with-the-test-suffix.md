---
level: must
fact-type: artefact-has-name
about:
  role: artefact
  concept: case
with: []
tightens: null
---

Every **case** of a `.qnt` **file** is a `run` whose name ends in `Test`.

## Why

`quint test` runs only the definitions whose names end in `Test` and passes a file whose other runs fail, so a run named otherwise reads as a proof while no check ever runs it.

## Examples

```text title="Avoid"
run refundOnce = init.then(request).then(payOut).expect(invariants)
```

```text title="Prefer"
run refundOnceTest = init.then(request).then(payOut).expect(invariants)
```
