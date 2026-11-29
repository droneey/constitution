---
level: should
fact-type: artefact-has-measure
about: {role: artefact, concept: page}
with: []
tightens: null
---

Every **page**'s Largest Contentful Paint stays within 2.5 s at the 75th percentile of its visits.

## Why

A page held only to its bundle's size passes that proxy while people on slow devices and networks still wait for its main content, the wait the paint of its largest element measures.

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
