---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: css-class}
with: []
tightens: null
---

Every `dark:` **CSS class** follows the **selector** that switches the **theme mode**, through a `@custom-variant dark` declared on that **selector**.

## Why

A `dark:` class left on `prefers-color-scheme` shows the system's mode after the user chose the other one.

It builds on `theme-follows-system-until-chosen`.

## Examples

```css title="Avoid"
@import 'tailwindcss';
```

```css title="Prefer"
@import 'tailwindcss';

@custom-variant dark (&:where([data-theme='dark'], [data-theme='dark'] *));
```
