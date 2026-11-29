---
level: should
fact-type: artefact-has-measure
about: {role: artefact, concept: page}
with: []
tightens: null
---

Every **page**'s Cumulative Layout Shift stays within 0.1 at the 75th percentile of its visits.

## Why

Content that moves while people read it or reach for it makes them lose their place or press what slid under their finger.

## Examples

```html title="Avoid"
<img src="/images/espresso-machine.avif" alt="Espresso machine, brushed steel" />
```

```html title="Prefer"
<img src="/images/espresso-machine.avif" alt="Espresso machine, brushed steel" width="640" height="480" />
```
