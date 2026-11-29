---
level: must
fact-type: value-written-in-format
about: {role: value, concept: value}
with: [design-system]
tightens: null
---

Every **colour** the **design system**'s **theme** writes is an `oklch()` **value**.

## Why

In sRGB or HSL one lightness reads lighter in one hue than in another, so a theme mode's values derived by rule differ in contrast from hue to hue, while OKLCH keeps one lightness equally light in every hue.

It builds on `mode-values-derived-by-rule`.

## Examples

```css title="Avoid"
@layer theme {
  :root {
    color-scheme: light dark;
    --color-action: light-dark(#2563eb, #60a5fa);
    --color-danger: light-dark(hsl(0 72% 51%), hsl(0 91% 71%));
  }
}
```

```css title="Prefer"
@layer theme {
  :root {
    color-scheme: light dark;
    --color-action: light-dark(oklch(55% 0.2 260), oklch(72% 0.14 260));
    --color-danger: light-dark(oklch(58% 0.21 27), oklch(72% 0.16 27));
  }
}
```
