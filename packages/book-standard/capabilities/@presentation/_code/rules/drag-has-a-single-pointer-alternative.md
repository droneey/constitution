---
level: must
fact-type: occurrence-has-quality
about: {role: occurrence, concept: interaction}
with: []
tightens: null
---

Every drag **interaction** has a single-pointer alternative: an action done by dragging can also be done with a single pointer, without dragging. Exempt: a drag **interaction** WCAG 2.2 exempts under Dragging Movements, such as a freehand stroke.

## Why

A person who cannot hold a pointer down while moving it cannot do an action offered only by dragging — WCAG 2.2, Dragging Movements.

## Examples

```pseudo title="Avoid"
function WishlistItem({ item, onMove })
  return DragHandle({
    label: "Reorder " + item.name,
    onDrop: (index) => onMove(item.id, index)   # dragging is the only way
  }, ItemCard(item))
```

```pseudo title="Prefer"
function WishlistItem({ item, index, onMove })
  return Row([
    DragHandle({
      label: "Reorder " + item.name,
      onDrop: (to) => onMove(item.id, to)
    }, ItemCard(item)),
    Menu({ label: "Move " + item.name }, [
      MenuItem({ onPress: () => onMove(item.id, index - 1) }, "Move up"),
      MenuItem({ onPress: () => onMove(item.id, index + 1) }, "Move down")
    ])
  ])
```
