---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: selector}
with: []
tightens: null
---

Every **selector** holds no more **CSS classes** than the limit the project sets, which is three where it sets none.

## Why

A selector of many classes stops matching when any one of the markup facts it ties to changes, and its specificity is one every later rule for the element must beat.

## Examples

```css title="Avoid"
@layer components {
  @scope (.cart-line) {
    .body .price .price-row .amount {
      font-variant-numeric: tabular-nums;
    }
  }
}
```

```css title="Prefer"
@layer components {
  @scope (.cart-line) {
    .amount {
      font-variant-numeric: tabular-nums;
    }
  }
}
```
