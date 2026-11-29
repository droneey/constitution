---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: element}
with: [presentation]
tightens: null
---

Every decorative layer over interactive content lets input through. An **element** that only decorates and lies over such content, such as a glow, a gradient or a sheen, takes `pointer-events: none`.

## Why

An invisible layer over a control takes the click or the tap meant for it, and the control looks alive while nothing answers.

It builds on `control-operable-by-every-input`.

## Examples

```css title="Avoid"
@layer components {
  .promo-card::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(transparent, var(--color-surface));
  }
}
```

```css title="Prefer"
@layer components {
  .promo-card::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(transparent, var(--color-surface));
    pointer-events: none;
  }
}
```
