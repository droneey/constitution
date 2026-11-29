---
level: should
fact-type: code-lies-in-code
about: {role: part, concept: style}
with: []
tightens: null
---

Every **style** that only decorates hover sits inside `@media (hover: hover)`.

## Why

A touch screen applies hover on a tap and keeps it until the next tap elsewhere, so the decoration sticks to whatever was touched last.

## Examples

```css title="Avoid"
@layer components {
  .product-card:hover {
    box-shadow: var(--shadow-raised);
  }
}
```

```css title="Prefer"
@layer components {
  @media (hover: hover) {
    .product-card:hover {
      box-shadow: var(--shadow-raised);
    }
  }
}
```
