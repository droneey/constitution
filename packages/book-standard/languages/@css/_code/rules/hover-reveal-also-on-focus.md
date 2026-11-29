---
level: must
fact-type: code-lies-in-code
about: {role: part, concept: style}
with: [presentation]
tightens: null
---

All content a **style** reveals on `:hover` is revealed on `:focus-within` of the same **element** too.

## Why

A keyboard user never hovers, so content shown on hover alone never reaches them — WCAG 2.2, Keyboard.

It builds on `hover-content-reached-without-hover`.

## Examples

```css title="Avoid"
@layer components {
  @scope (.order-row) {
    .actions {
      opacity: 0;
    }

    :scope:hover .actions {
      opacity: 1;
    }
  }
}
```

```css title="Prefer"
@layer components {
  @scope (.order-row) {
    .actions {
      opacity: 0;
    }

    :scope:is(:hover, :focus-within) .actions {
      opacity: 1;
    }
  }
}
```
