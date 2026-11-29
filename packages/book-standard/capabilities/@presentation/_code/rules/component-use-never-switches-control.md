---
level: must
fact-type: code-calls-code
about: {role: callee, concept: component}
with: []
tightens: null
---

No use of a **component** that holds a **value** switches between controlling the **value** and leaving it to the **component**.

## Why

A component switched between the two loses the value or fights its caller for it.

## Examples

```pseudo title="Avoid"
component CartLineEditor({ line, onQuantityChange })
  return QuantityStepper(
    value: line.quantity or <absent>,  # left to itself until the line loads
    onChange: onQuantityChange
  )
```

```pseudo title="Prefer"
component CartLineEditor({ line, onQuantityChange })
  if line is <absent> then
    return QuantitySkeleton()

  return QuantityStepper(value: line.quantity, onChange: onQuantityChange)
```
