---
level: should
fact-type: code-extends-code
about: {role: extending, concept: component}
with: []
tightens: null
---

Every **component** is built from existing **components** first: an existing **component primitive** is extended before a new one is composed from the others.

## Why

A component built anew where one existed is more code to keep and prove, and one more way of doing the same thing for its users to learn.

## Examples

```pseudo title="Avoid"
# ui/icon-button
component IconButton({ icon, label, onPress })
  return Pressable(onPress: onPress, accessibleName: label, Icon(name: icon))

# cart/cart-line
IconButton(icon: TrashIcon, label: "Remove from cart", onPress: onRemove)
```

```pseudo title="Prefer"
# ui/button
component Button({ label, icon, isLabelHidden = false, onPress })
  return Pressable(
    onPress: onPress,
    accessibleName: label,
    if icon is not <absent> then Icon(name: icon),
    if not isLabelHidden then Text(label)
  )

# cart/cart-line
Button(label: "Remove from cart", icon: TrashIcon, isLabelHidden: true, onPress: onRemove)
```
