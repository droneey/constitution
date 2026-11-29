---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: style}
with: [presentation]
tightens: null
---

Every **element**'s focus ring is an outline **style**, shown on `:focus-visible`. It is an outline of its own, or a transparent one beside a shadow, never an outline set to `none` or `0`.

## Why

Forced-colors mode drops shadows and repaints outlines in the system's colour, so only a ring drawn as an outline survives it — WCAG 2.2, Focus Visible.

It builds on `focus-always-visible`.

## Examples

```css title="Avoid"
@layer components {
  .checkout-button:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px var(--color-focus);
  }
}
```

```css title="Prefer"
@layer components {
  .checkout-button:focus-visible {
    outline: 2px solid transparent;
    box-shadow: 0 0 0 3px var(--color-focus);
  }
}
```
