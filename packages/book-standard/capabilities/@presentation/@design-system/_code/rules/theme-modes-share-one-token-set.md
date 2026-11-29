---
level: must
fact-type: value-holds-value
about: {role: whole, concept: theme-mode}
with: []
tightens: null
---

Every **theme mode** resolves the same set of **semantic tokens**.

## Why

A theme mode that lacks a token, or adds one of its own, leaves a component that reads it unstyled or styled apart there, and the theme mode a change forgets ships broken.

## Examples

```text title="Avoid"
token                    light             dark
color.surface.default    color.gray.50     color.gray.950
color.surface.muted      color.gray.100    -
color.surface.glow       -                 color.blue.900
color.text.default       color.gray.900    color.gray.50
```

```text title="Prefer"
token                    light             dark
color.surface.default    color.gray.50     color.gray.950
color.surface.muted      color.gray.100    color.gray.900
color.text.default       color.gray.900    color.gray.50
```
