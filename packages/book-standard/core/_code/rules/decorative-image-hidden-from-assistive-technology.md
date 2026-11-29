---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: decorative-image}
with: []
tightens: null
---

Every **decorative image** has no **text** alternative and is hidden from assistive technology.

## Why

A decorative image left in the way, or given words, is announced as noise — WCAG, Non-text Content.

## Examples

```text title="Avoid"
![blue swirl](divider-swirl.png)
```

```text title="Prefer"
![](divider-swirl.png)
```
