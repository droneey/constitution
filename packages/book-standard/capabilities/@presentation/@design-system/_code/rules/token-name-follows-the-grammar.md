---
level: must
fact-type: artefact-has-name
about:
  role: name
  concept: name
with: []
tightens: null
---

Every **design token**'s **name** follows the **token grammar** for its **token tier**,
and its concept names what it styles, never a **component**, such as `card` or `button`.
Every rendering of that **name** in an output or in **code**, such as a stylesheet variable,
a utility class or a constant, spells the same parts in the same order,
joined by that form's separator,
as `--color-surface-muted` and `colorSurfaceMuted` spell `color.surface.muted`.

## Why

A token named outside the grammar, or after one component,
does not say what it styles or what for and cannot be shared,
so every new component adds tokens of its own that drift from their neighbours;
a rendering spelled otherwise is a second name a search for the token misses in the outputs
and the code, and a tool that maps the token source to a platform's theme by category drops
or misfiles it.

## Examples

```pseudo title="Avoid"
primaryBlue = {color.blue.600}
muted-bg = {color.gray.100}
color.card.background = {color.gray.50}
elevation1 = {shadow.soft.100}

# libs/ui/theme/generated/theme.css
--surfaceMuted: #f2f3f5
```

```pseudo title="Prefer"
color.action.primary = {color.blue.600}
color.surface.muted = {color.gray.100}
color.surface.raised = {color.gray.50}
shadow.surface.raised = {shadow.soft.100}

# libs/ui/theme/generated/theme.css
--color-surface-muted: #f2f3f5
```
