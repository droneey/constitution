---
level: should
fact-type: code-offers-code
about: {role: offerer, concept: component}
with: []
tightens: null
---

Every **component** that holds a **value** can be controlled or left to itself. It offers both through one set of **props**, the **value**, its initial **value** and a change callback, or as a pair of **components**, the stateful one wrapping the controlled one.

## Why

A component only one kind of screen can drive is forked for the other.

## Examples

```pseudo title="Avoid"
component QuantityStepper({ value, onChange })
  return Row(
    Button(label: "Remove one", onPress: function() onChange(value - 1)),
    Text(value),
    Button(label: "Add one", onPress: function() onChange(value + 1))
  )
```

```pseudo title="Prefer"
component QuantityStepper({ value, initialValue = 1, onChange })
  let [quantity, setQuantity] = controllableState(value, initialValue, onChange)

  return Row(
    Button(label: "Remove one", onPress: function() setQuantity(quantity - 1)),
    Text(quantity),
    Button(label: "Add one", onPress: function() setQuantity(quantity + 1))
  )
```
