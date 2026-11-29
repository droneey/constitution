---
level: must
fact-type: artefact-reaches-artefact
about: {role: reached, concept: custom-property}
with: []
tightens: null
---

Every **custom property** is read only where it is defined. It is read only through `var()`, and only where `@property` registers it with an initial **value**, where a **style rule** that matches the element or one of its ancestors defines it, or with a fallback written in its `var()`.

## Why

A custom property nothing defines resolves to an invalid value, and the declaration that reads it silently falls back to the inherited or initial value.

## Examples

```css title="Avoid"
@layer components {
  .order-card {
    border-color: var(--order-card-accent); /* nothing defines it */
  }
}
```

```css title="Prefer"
@layer components {
  .order-card {
    --order-card-accent: var(--color-border);
    border-color: var(--order-card-accent);
  }

  .order-card[data-status="overdue"] {
    --order-card-accent: var(--color-danger);
  }
}
```
