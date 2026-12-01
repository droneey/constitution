---
level: must
fact-type: value-written-in-artefact
about:
  role: artefact
  concept: document
with:
- presentation
tightens: null
---

Every **theme**'s colours follow the **theme mode** the browser resolves. The **document**'s root `color-scheme` names each scheme the **theme** supports until its **user** chooses one, then that one alone. A **colour** **design token** that differs only between light and dark is declared once as `light-dark(<light>, <dark>)`. Every **colour** the **theme** writes is `oklch()`.

## Why

Without `color-scheme`, native controls stay light under a dark theme, a token declared per mode is missed in one, and outside OKLCH one lightness differs in contrast from hue to hue — CSS Color Adjustment and CSS Color Level 4.

## Examples

```css title="Avoid"
@layer theme {
  :root {
    --color-surface: light-dark(oklch(99% 0 0), oklch(20% 0.01 260));
  }
}
```

```css title="Prefer"
@layer theme {
  :root {
    color-scheme: light dark;
    --color-surface: light-dark(oklch(99% 0 0), oklch(20% 0.01 260));
  }

  :root[data-theme="light"] {
    color-scheme: light;
  }

  :root[data-theme="dark"] {
    color-scheme: dark;
  }
}
```
