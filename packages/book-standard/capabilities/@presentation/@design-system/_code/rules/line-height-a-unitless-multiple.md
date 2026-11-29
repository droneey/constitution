---
level: must
fact-type: value-holds-value
about: {role: whole, concept: design-token}
with: []
tightens: null
---

Every line height a **design token** holds is a unitless multiple of the **visual size** of its **text**.

## Why

A line height fixed in a unit stays as it was when a theme changes the size, so the lines crowd or gape.

## Examples

```pseudo title="Avoid"
font.leading.snug = "28px"
font.leading.relaxed = "1.75rem"
```

```pseudo title="Prefer"
font.leading.snug = 1.25
font.leading.relaxed = 1.6
```
