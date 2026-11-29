---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: css-declaration}
with: []
tightens: null
---

No **CSS declaration** is `!important`. Exempt: a **CSS declaration** of the **reset layer** that keeps a **user**'s preference, such as reduced motion, or that hides `[hidden]`.

## Why

`!important` reverses the layer order and can be beaten only by another `!important`, so every use invites the next, where a later cascade layer would have won without it.

## Examples

```css title="Avoid"
/* src/styles/main.css */
@layer reset, base, components, vendor;

@import "data-grid/styles.css" layer(vendor);

@layer components {
  @scope (.order-table) {
    td {
      padding-block: 0.5rem !important;
    }
  }
}
```

```css title="Prefer"
/* src/styles/main.css */
@layer reset, vendor, base, components;

@import "data-grid/styles.css" layer(vendor);

@layer components {
  @scope (.order-table) {
    td {
      padding-block: 0.5rem;
    }
  }
}
```
