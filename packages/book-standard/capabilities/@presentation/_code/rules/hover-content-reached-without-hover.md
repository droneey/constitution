---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reached, concept: revealed-content}
with: []
tightens: null
---

When hover reveals it, all **revealed content** is also reached by focus and by a tap or a long press. No action appears only on hover.

## Why

Touch screens have no hover and keyboard users never produce one, so content or an action only hover reveals is out of their reach.

## Examples

```pseudo title="Avoid"
function OrderRow({ order, isHovered, onCancel })
  return Row([
    Text(order.number),
    isHovered and Button({ onPress: () => onCancel(order.id) }, "Cancel order")   # touch and keyboard never see it
  ])
```

```pseudo title="Prefer"
function OrderRow({ order, onCancel })
  return Row([
    Text(order.number),
    Menu({ label: "Actions for order " + order.number }, [
      MenuItem({ onPress: () => onCancel(order.id) }, "Cancel order")
    ])
  ])
```
