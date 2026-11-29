---
level: should
fact-type: artefact-has-measure
about: {role: artefact, concept: selector}
with: []
tightens: null
---

Every default meant to be overridden has zero specificity. Such defaults include the **reset layer**'s, a base **cascade layer**'s and a **library**'s, and each wraps its **selectors** in `:where()`.

## Why

A default with a specificity of its own must be outweighed by every rule that overrides it, so overrides grow their selectors or reach for `!important`, inside its cascade layer or, for a library, in a stylesheet with no cascade layer.

## Examples

```css title="Avoid"
@layer base {
  a:not([class]) {
    color: var(--color-link);
    text-decoration-thickness: 0.08em;
  }
}
```

```css title="Prefer"
@layer base {
  :where(a:not([class])) {
    color: var(--color-link);
    text-decoration-thickness: 0.08em;
  }
}
```
