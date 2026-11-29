---
level: must
fact-type: artefact-lies-beside-artefact
about: {role: artefact, concept: selector}
with: []
tightens: null
---

Within one **cascade layer**, no **selector** follows, in source order, a **selector** of higher specificity that matches the same element.

## Why

A later selector that loses to an earlier one on the element both match reads as the one that applies.

## Examples

```css title="Avoid"
@layer components {
  @scope (.cart-summary) {
    :scope[data-state="due"] .total {
      font-weight: 700;
    }

    .total { /* loses to the rule above when the cart is due */
      font-weight: 600;
    }
  }
}
```

```css title="Prefer"
@layer components {
  @scope (.cart-summary) {
    .total {
      font-weight: 600;
    }

    :scope[data-state="due"] .total {
      font-weight: 700;
    }
  }
}
```
