---
level: must
fact-type: code-uses-value
about: {role: value, concept: design-token}
with: []
tightens: null
---

Every **design token** nothing reads, no **component**, **theme** or other **design token**, is deleted. Exempt: a **design token** a **package** publishes to others.

## Why

An unread token offers a choice nobody makes, which every later reader weighs before picking a token, and one picked by mistake ties a component to a purpose it does not serve.

## Examples

```pseudo title="Avoid"
color.surface.default = {color.gray.50}
color.surface.muted = {color.gray.100}
color.surface.sunken = {color.gray.200}  # nothing reads it
```

```pseudo title="Prefer"
color.surface.default = {color.gray.50}
color.surface.muted = {color.gray.100}
```
