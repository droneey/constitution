---
level: must
fact-type: artefact-has-name
about: {role: artefact, concept: control}
with: []
tightens: null
---

Every action's **control** carries the same label and the same **accessible name** wherever it appears, on every **screen** or step that offers the action.

## Why

A person knows a control by its name, so a new name for the same action reads as a new action — WCAG 2.2, Consistent Identification.

## Examples

```pseudo title="Avoid"
# orders/presentation/components/order-row
IconButton(icon: Trash, accessibleName: "Remove order", onPress: confirmDelete)

# presentation/screens/order-screen
Button(label: "Delete order", onPress: confirmDelete)
```

```pseudo title="Prefer"
# orders/presentation/components/order-row
IconButton(icon: Trash, accessibleName: "Delete order", onPress: confirmDelete)

# presentation/screens/order-screen
Button(label: "Delete order", onPress: confirmDelete)
```
