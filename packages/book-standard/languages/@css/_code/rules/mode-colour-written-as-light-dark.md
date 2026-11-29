---
level: should
fact-type: value-written-in-format
about: {role: value, concept: design-token}
with: [presentation]
tightens: null
---

Every **colour** **design token** that differs only between the light and the dark **theme mode** is declared once, as `light-dark()`. Its **value** is `light-dark(<light>, <dark>)`, resolved by the `color-scheme` in force.

## Why

A token declared once per theme mode can be missed in one of them, and a value chosen by a class on the root ignores a subtree that sets its own `color-scheme`.

## Examples

```css title="Avoid"
@layer theme {
  :root {
    color-scheme: light dark;
    --color-surface: oklch(99% 0 0);
  }

  @media (prefers-color-scheme: dark) {
    :root {
      --color-surface: oklch(20% 0.01 260);
    }
  }
}
```

```css title="Prefer"
@layer theme {
  :root {
    color-scheme: light dark;
    --color-surface: light-dark(oklch(99% 0 0), oklch(20% 0.01 260));
  }
}
```
