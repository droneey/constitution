---
level: should
fact-type: run-executes-artefact
about: {role: artefact, concept: case}
with: []
tightens: null
---

Every **case** has been seen failing for the right reason. It is written before the **code**, or after it with the **code** broken for a moment.

## Why

A case never seen failing may pass whatever the code does.

## Examples

```text title="Avoid"
1. fix the rounding of total
2. add "should round half to
   even"
   PASS
```

```text title="Prefer"
1. add "should round half to
   even"
   FAIL  expected 2.34, got 2.35
2. fix the rounding of total
   PASS
```
