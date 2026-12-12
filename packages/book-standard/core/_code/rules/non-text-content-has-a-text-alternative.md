---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: non-text-content
with: []
tightens: null
---

Every piece of **non-text content** has a **text** alternative that gives what that content tells.
An image's gives what it shows, a chart's or a diagram's its data or its **finding**,
and a recording's its transcript.
A **decorative image** has no **text** alternative and is hidden from assistive technology.
Exempt: from the first two sentences, a **decorative image**.

## Why

A person who cannot see an image loses what it says,
an alternative that names the image instead of saying it leaves them no better off,
and a decorative image left in the way, or given words, is announced as noise — WCAG,
Non-text Content.

## Examples

```text title="Avoid"
![chart](refunds-by-month.png)
```

```text title="Prefer"
![Refunds per month, 2026: steady near 40 until August, then 120 in September after the price change](refunds-by-month.png)
```
