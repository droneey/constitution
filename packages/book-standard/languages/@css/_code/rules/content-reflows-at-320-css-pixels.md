---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: screen}
with: [presentation]
tightens: null
---

At a width of 320 CSS pixels, every **screen**'s content reflows with no sideways scrolling. Exempt: content that needs two dimensions, such as a map or a data table.

## Why

A page zoomed to 400 percent is 320 CSS pixels wide, and reading line by line while scrolling sideways loses the reader — WCAG 2.2, Reflow.

It builds on `wcag-aa-conformance`.

## Examples

```css title="Avoid"
@layer layouts {
  .product-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, 22rem);
  }
}
```

```css title="Prefer"
@layer layouts {
  .product-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr));
  }
}
```
