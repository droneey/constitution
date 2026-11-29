---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: link}
with: []
tightens: null
---

Every **link** between **files** of the **repository** leads to a target that exists: the **file**, and the **heading** or anchor its fragment names.

## Why

A broken link sends the reader nowhere just when they need the page, and a moved file or a renamed heading breaks links far from the change.

## Examples

```text title="Avoid"
docs/refunds.md
  See [the order stages](../PROJECT.md#order-lifecycle).

PROJECT.md
  ## Order stages
```

```text title="Prefer"
docs/refunds.md
  See [the order stages](../PROJECT.md#order-stages).

PROJECT.md
  ## Order stages
```
