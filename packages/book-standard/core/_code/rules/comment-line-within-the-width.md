---
level: should
fact-type: artefact-has-measure
about:
  role: artefact
  concept: comment
with: []
tightens: null
---

Every line of a **comment** is at most `${parameter.max-line-width}` columns wide,
its indentation included.
Exempt: a **tool's directive**, and a **comment** in a **generated file**.

## Why

No formatter breaks a comment,
so a comment line keeps whatever width its author gave it
while the code around it holds the width the formatters share; past it,
the line runs off the editor and the side-by-side diff, or wraps wherever the window ends,
and its reader scrolls sideways or reads it broken mid-phrase —
the column limit of PEP 8 and of Google's style guides, which binds comments as it binds code.

## Examples

```pseudo title="Avoid"
# Why: the bank refunds each card charge on its own, never a sum of them, so a partial refund is split by the charges it covers
for line in order.lines
  refundLine(line)
```

```pseudo title="Prefer"
# Why: the bank refunds each card charge on its own, never a sum of them,
# so a partial refund is split by the charges it covers
for line in order.lines
  refundLine(line)
```
