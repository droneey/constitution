---
level: must
fact-type: code-uses-value
about:
  role: code
  concept: component
with: []
tightens: tokens-single-source-of-appearance
---

No **component** takes a **value** from a **design token** whose **name** means something other than
the purpose it serves there.

## Why

A value borrowed from a token of another meaning changes when that meaning does,
and the component changes with it unasked.

## Examples

```pseudo title="Avoid"
# libs/ui/divider
let dividerStyle = {
  color: tokens.color.text.muted  # the same grey, for now
}
```

```pseudo title="Prefer"
# libs/ui/divider
let dividerStyle = {
  color: tokens.color.border.muted
}
```
