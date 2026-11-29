---
level: should
fact-type: artefact-named-after-artefact
about: {role: named, concept: custom-property}
with: [presentation]
tightens: null
---

Every **custom property** that holds a **design token** spells the **design token**'s **name** with **dashes** for its dots, as `--color-surface-muted` spells `color.surface.muted`.

## Why

A property named otherwise than its token is a second name for it, which a search for the token misses in the theme and in every stylesheet.

It builds on `token-name-follows-the-grammar`.

## Examples

```css title="Avoid"
@layer theme {
  :root {
    color-scheme: light dark;
    --surfaceMuted: light-dark(oklch(96% 0.01 260), oklch(26% 0.01 260));
    --muted-bg: var(--surfaceMuted);
  }
}
```

```css title="Prefer"
@layer theme {
  :root {
    color-scheme: light dark;
    --color-surface-muted: light-dark(oklch(96% 0.01 260), oklch(26% 0.01 260));
  }
}
```
