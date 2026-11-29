---
level: should
fact-type: activity-changes-artefact
about: {role: artefact, concept: feature-flag}
with: []
tightens: null
---

Every **feature flag** is retired once it is settled. Once it serves one **value** everywhere, it is removed with the **branch** it no longer takes.

## Why

A flag that serves one value everywhere is a branch that never runs, and it hides from every tool because it is still read.

## Examples

```pseudo title="Avoid"
# oneStepCheckout: on everywhere since May
if flags.oneStepCheckout then
  checkOutInOneStep(cart)
else
  checkOutInThreeSteps(cart)
```

```pseudo title="Prefer"
checkOutInOneStep(cart)
```
