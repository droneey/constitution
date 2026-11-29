---
level: should
fact-type: occurrence-has-measure
about: {role: occurrence, concept: work-item}
with: []
tightens: null
---

Every kind of **work item** the **program** serves is measured by its rate, its **failures** and its **duration**.

## Why

A service measured without its rate, its failures or its duration looks healthy while the missing one goes wrong, and its users report the fault before any alert fires — the RED method.

## Examples

```text title="Avoid"
work item     check-out
measured by   check-outs per second
```

```text title="Prefer"
work item     check-out
measured by   rate       check-outs per second
              failures   check-outs failed per second
              duration   histogram of check-out duration
```
