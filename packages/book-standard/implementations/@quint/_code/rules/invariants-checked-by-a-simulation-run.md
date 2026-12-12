---
level: must
fact-type: run-executes-artefact
about:
  role: artefact
  concept: formal-model
with: []
tightens: formal-model-explored-over-its-reachable-states
---

Every **invariant** of a **formal model** is a conjunct of one `val invariants` in the module
that defines its `step`, and `quint run --invariant=invariants` explores
that module over `${parameter.quint-run-traces}` traces of up to `${parameter.quint-run-steps}`
steps.
Neither `quint typecheck` nor `quint test` explores it.

## Why

`quint test` walks only the steps each `run` spells out,
so a model whose invariants are only `.expect`ed there passes
while a random walk of its `step` breaks one in the first trace;
an invariant kept out of `invariants` is checked by no run,
and `quint run` left at its defaults draws 10,000 traces, too many for every check.

## Examples

```text title="Avoid"
// tests/quint/refunds.test.qnt
run refundOnceTest = init.then(request).then(approve).then(payOut).expect(atMostTotal)

// package.json
"test:spec:quint": "quint test tests/quint/refunds.test.qnt"
```

```text title="Prefer"
// quint/refunds.qnt
action step = any { request, approve, payOut, crash, retry }
val invariants = and { atMostTotal, paidOutOnce }

// package.json
"test:model:quint": "… quint run quint/refunds.qnt --invariant=invariants --max-samples=100 --max-steps=20"
```
