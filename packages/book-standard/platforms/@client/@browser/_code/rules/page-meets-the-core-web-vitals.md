---
level: should
fact-type: artefact-has-measure
about:
  role: artefact
  concept: page
with: []
tightens: null
---

Every **page** meets Google's "good" Core Web Vitals at the 75th percentile of its visits:
LCP within 2.5 s, INP within 200 ms and CLS within 0.1.
Each **bundle** the **tab** loads stays on its own within the **size** budget the project sets,
`${parameter.bundle-size-budget}` KB after gzip, never within one shared by the whole **output**.

## Why

Slow paint, slow answers and moving content each lose people,
and a budget per bundle notices the change that crosses the line before people on slow devices do —
Core Web Vitals.

## Examples

```html title="Avoid"
<img
  src="/images/autumn-sale.avif"
  alt="Autumn sale: up to 40% off coffee machines"
  width="1200"
  height="600"
  loading="lazy"
/>
```

```html title="Prefer"
<img
  src="/images/autumn-sale.avif"
  alt="Autumn sale: up to 40% off coffee machines"
  width="1200"
  height="600"
  fetchpriority="high"
/>
```
