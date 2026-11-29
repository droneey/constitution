---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: non-text-content}
with: []
tightens: null
---

Every piece of **non-text content** has a **text** alternative. Exempt: a **decorative image**.

## Why

A person who cannot see an image loses what it says, and a decorative one left in the way is announced as noise — WCAG, Non-text Content.

## Examples

```text title="Avoid"
![chart](refunds-by-month.png)
```

```text title="Prefer"
![Refunds per month, 2026: steady near 40 until August, then 120 in September after the price change](refunds-by-month.png)
```
