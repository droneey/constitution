---
level: should
fact-type: artefact-has-measure
about:
  role: artefact
  concept: page
with: []
tightens: null
---

Every **page** meets Google's "good" Core Web Vitals at the 75th percentile of its visits: LCP within 2.5 s, INP within 200 ms and CLS within 0.1. Each **bundle** the **tab** loads stays within a **size** budget the project sets for its entry, never one shared by the whole **output**.

## Why

Slow paint, slow answers and moving content each lose people, and a budget per entry notices the change that crosses the line before people on slow devices do — Core Web Vitals.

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
