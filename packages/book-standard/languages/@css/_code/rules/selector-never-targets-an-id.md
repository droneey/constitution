---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: selector}
with: []
tightens: null
---

No **selector** names an `id`.

## Why

An id selector outweighs every class, so its style can be overridden only by another id, and it styles one element that can never be reused.

## Examples

```css title="Avoid"
@layer components {
  #checkout-form {
    display: grid;
    gap: var(--space-3);
  }
}
```

```css title="Prefer"
@layer components {
  .checkout-form {
    display: grid;
    gap: var(--space-3);
  }
}
```
