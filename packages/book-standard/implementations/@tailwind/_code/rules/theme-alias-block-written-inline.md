---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: theme-block}
with: []
tightens: null
---

Every **theme block** but the reset is `inline`.

## Why

An alias in a block that is not `inline` is resolved where the theme declares it, so a utility keeps that value and stops following a token redefined for a mode.

It builds on `tokens-single-source-of-appearance`.

## Examples

```css title="Avoid"
@theme {
  --spacing-inset-md: var(--space-inset-md);
  --radius-control: var(--shape-radius-control);
}
```

```css title="Prefer"
@theme inline {
  --spacing-inset-md: var(--space-inset-md);
  --radius-control: var(--shape-radius-control);
}
```
