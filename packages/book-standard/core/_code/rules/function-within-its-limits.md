---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: function}
with: []
tightens: null
---

Every **function** holds at most ${parameter.max-function-lines} lines, as the **check** measures them. Exempt: **test code**, a **function** in a **generated file**, and a **function** whose **body** is one data **literal** it returns, such as a table or a drawing, by a **suppression** that says so.

## Why

Past this size a function no longer fits in a reader's head, so a change to it is made without seeing all it does, and a limit that only warns is ignored.

## Examples

```text title="Avoid"
function        lines
checkout          164
```

```text title="Prefer"
function        lines
checkout           18
priceLines         22
applyDiscounts     31
reserveStock       26
```
