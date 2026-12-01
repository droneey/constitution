---
level: must
fact-type: value-written-in-format
about:
  role: value
  concept: value
with:
- browser
tightens: null
---

Every viewport-height **value** leaves out the browser's toolbars. It is in `svh`, or in `dvh` where content follows the toolbars as they slide, never in `vh`.

## Why

`vh` counts the space under a phone browser's toolbars, so content slides beneath them.

## Examples

```css title="Avoid"
@layer layouts {
  .checkout-layout {
    min-block-size: 100vh;
  }
}
```

```css title="Prefer"
@layer layouts {
  .checkout-layout {
    min-block-size: 100svh;
  }
}
```
