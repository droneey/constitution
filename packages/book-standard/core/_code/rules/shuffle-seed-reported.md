---
level: should
fact-type: run-reports-knowledge
about: {role: run, concept: run}
with: []
tightens: null
---

Every shuffled **run** of the **specs** reports the seed that replays its order.

## Why

An order that failed cannot be replayed without its seed, so the dependence it showed is lost.

## Examples

```text title="Avoid"
$ run the unit specs
212 passed, 1 failed (random order)
```

```text title="Prefer"
$ run the unit specs
random order, seed 48213
212 passed, 1 failed
replay: run the unit specs with seed 48213
```
