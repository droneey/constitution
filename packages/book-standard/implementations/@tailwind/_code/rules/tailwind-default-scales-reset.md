---
level: must
fact-type: code-uses-value
about:
  role: code
  concept: theme-block
with: []
tightens: null
---

One **theme block** resets every default scale of Tailwind with `--*: initial`, before the blocks that declare the **design tokens**' utilities.

## Why

A default scale left in place makes utilities such as `text-sm` or `rounded-lg` that read Tailwind's values instead of the tokens, so a class written from habit follows no theme or mode and the check of class lists cannot tell it from a token's — Tailwind CSS v4 theme variables.

## Examples

```css title="Avoid"
@import 'tailwindcss';

@theme {
  --color-*: initial;
  --spacing-*: initial;
}
```

```css title="Prefer"
@import 'tailwindcss';

@theme {
  --*: initial;
}
```
