---
level: must
fact-type: value-written-in-format
about: {role: value, concept: value}
with: [presentation]
tightens: null
---

Wherever the **program** offers a language written right to left, every side along the line is a **value** written in its logical form. It is never left or right for a margin, a padding, a border, an inset, a float, a clear or a **text** alignment, each of which has a logical form, such as `margin-inline-start`, `inset-inline-end` and `text-align: start`. Exempt: numbers, media **controls** and logos, which keep their direction.

## Why

A side written as left or right stays put when a right-to-left language reverses the line, so the layout breaks there unless a second stylesheet mirrors it.

It builds on `layout-mirrors-right-to-left`.

## Examples

```css title="Avoid"
@layer components {
  .cart-line-price {
    margin-left: auto;
    padding-right: var(--space-2);
    text-align: right;
  }
}
```

```css title="Prefer"
@layer components {
  .cart-line-price {
    margin-inline-start: auto;
    padding-inline-end: var(--space-2);
    text-align: end;
  }
}
```
