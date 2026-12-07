---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: formal-model
with: []
tightens: null
---

Every **invariant** of a **formal model** has a **witness**, and the **check** fails unless a **run** of the **formal model** reaches each **witness**.

## Why

An invariant over states the model never reaches holds by default: a guard drawn too tight, a step that never fires or a bound too small leaves the tool exploring only states where nothing can break, and it reports a pass for a proof it never tried — vacuity, as model checkers report it.

## Examples

```text title="Avoid"
invariant: a write that overwrites a person's value reports it
```

```text title="Prefer"
invariant: a write that overwrites a person's value reports it
witness:   a state right after a write that overwrote a person's value
case:      write over a person's value, then expect the witness
```
