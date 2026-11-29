---
level: must
fact-type: code-lies-in-code
about: {role: whole, concept: theme-block}
with: []
tightens: null
---

One **theme block** holds `--*: initial`, which resets every default scale at once.

## Why

A default scale left in place makes a utility for a value outside the tokens, which a class then writes by accident.

It builds on `tokens-single-source-of-appearance`.

## Examples

```css title="Avoid"
@theme {
  --color-*: initial;
  --spacing-*: initial;
}
```

```css title="Prefer"
@theme {
  --*: initial;
}
```
