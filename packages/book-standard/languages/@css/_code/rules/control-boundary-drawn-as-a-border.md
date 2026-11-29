---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: control}
with: [presentation]
tightens: null
---

Every **control** whose boundary a shadow or a background alone draws also carries a transparent border.

## Why

Forced-colors mode drops shadows and backgrounds and paints borders in the system's colour, so only a border keeps a control apart from the text around it — WCAG 2.2, Non-text Contrast.

It builds on `control-meets-the-non-text-contrast-minimum`.

## Examples

```css title="Avoid"
@layer components {
  .quantity-input {
    border: none;
    background-color: var(--color-surface-muted);
  }
}
```

```css title="Prefer"
@layer components {
  .quantity-input {
    border: 1px solid transparent;
    background-color: var(--color-surface-muted);
  }
}
```
