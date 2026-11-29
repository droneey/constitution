---
level: must
fact-type: value-written-in-format
about: {role: value, concept: value}
with: [browser]
tightens: null
---

Every full-width **value** leaves out the browser's scrollbar. It is `100%` of its containing block, never `100vw`.

## Why

`100vw` counts the scrollbar, so the page scrolls sideways.

## Examples

```css title="Avoid"
@layer components {
  .promo-banner {
    inline-size: 100vw;
  }
}
```

```css title="Prefer"
@layer components {
  .promo-banner {
    inline-size: 100%;
  }
}
```
