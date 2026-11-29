---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reached, concept: screen}
with: []
tightens: null
---

Every **screen** moves focus through its content in the order the content is seen.

## Why

Focus that jumps around the screen cannot be followed, so a keyboard user loses their place — WCAG 2.2, Focus Order.

## Examples

```pseudo title="Avoid"
Row([
  Button({ focusOrder: 2, onPress: cancelCheckout }, "Cancel"),
  Button({ focusOrder: 1, onPress: placeOrder }, "Place order")   # focus goes right, then back left
])
```

```pseudo title="Prefer"
Row([
  Button({ onPress: cancelCheckout }, "Cancel"),
  Button({ onPress: placeOrder }, "Place order")
])
```
