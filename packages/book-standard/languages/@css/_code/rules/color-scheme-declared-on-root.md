---
level: must
fact-type: value-written-in-artefact
about: {role: artefact, concept: document}
with: [presentation]
tightens: null
---

Every **document**'s root `color-scheme` names the schemes in force: each scheme the **theme** supports until its **user** chooses one, then the chosen one alone.

## Why

Without it, native controls, scrollbars and the page's canvas keep the browser's light scheme under a dark theme.

It builds on `theme-follows-system-until-chosen`.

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
