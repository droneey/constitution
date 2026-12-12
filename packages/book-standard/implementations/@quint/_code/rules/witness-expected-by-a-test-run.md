---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: formal-model
with: []
tightens: formal-model-invariant-has-a-witness
---

Every **witness** of a **formal model** is a `val` that a `run` of a `.test.qnt` **file** reaches
and `.expect`s.

## Why

`quint run --witnesses` only counts the traces that reach each witness and passes
when one reaches none, so the change
that puts a state out of reach leaves every invariant green over states where nothing can break;
an `.expect` fails the check the day its state goes out of reach.

## Examples

```text title="Avoid"
// package.json
"test:model:quint": "quint run quint/refunds.qnt --invariant=invariants --witnesses witnessRefundRetried"
```

```text title="Prefer"
// tests/quint/refunds.test.qnt
run refundRetriedAfterACrashTest =
  init.then(request).then(approve).then(crash).then(retry)
    .expect(and { witnessRefundRetried, invariants })
```
