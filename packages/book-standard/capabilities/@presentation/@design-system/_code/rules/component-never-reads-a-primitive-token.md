---
level: must
fact-type: code-uses-value
about: {role: code, concept: component}
with: []
tightens: null
---

No **component** reads a **primitive token**. It reads only semantic and **common tokens**.

## Why

A component that reads a primitive token keeps its colour when the theme changes the purpose the colour served.

## Examples

```pseudo title="Avoid"
# libs/ui/button
let buttonStyle = {
  background: tokens.color.blue.600,
  text: tokens.color.gray.50
}
```

```pseudo title="Prefer"
# libs/ui/button
let buttonStyle = {
  background: tokens.color.action.primary,
  text: tokens.color.text.inverse
}
```
