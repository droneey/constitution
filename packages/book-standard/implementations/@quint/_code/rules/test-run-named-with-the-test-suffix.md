---
level: must
fact-type: artefact-has-name
about:
  role: artefact
  concept: case
with: []
tightens: null
---

Every **case** of a `.qnt` **file** is a `run` whose name ends in `Test` and
that lies in a `.test.qnt` **file**.

## Why

`quint test` runs only the definitions whose names end in `Test`,
passes a file whose other runs fail and fails a file that holds no test,
so the check hands it the `.test.qnt` files alone: a run named otherwise,
or lying in the model's own file, reads as a proof while no check ever runs it.

## Examples

```text title="Avoid"
// quint/refunds.qnt
run refundOnce = init.then(request).then(payOut).expect(invariants)
```

```text title="Prefer"
// tests/quint/refunds.test.qnt
run refundOnceTest = init.then(request).then(payOut).expect(invariants)
```
