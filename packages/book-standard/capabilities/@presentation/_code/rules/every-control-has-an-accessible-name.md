---
level: must
fact-type: artefact-has-name
about: {role: artefact, concept: control}
with: []
tightens: null
---

Every **control** and **field** has an **accessible name**, an icon-only **control** included.

## Why

A screen reader announces a control by its name, so a control without one is announced only as "button" — WCAG 2.2, Name, Role, Value.

## Examples

```pseudo title="Avoid"
function RemoveLine({ line, onRemove })
  return IconButton({
    icon: TrashIcon,
    onPress: () => onRemove(line.id)
  })   # announced only as "button"
```

```pseudo title="Prefer"
function RemoveLine({ line, onRemove })
  return IconButton({
    icon: TrashIcon,
    label: "Remove " + line.productName,
    onPress: () => onRemove(line.id)
  })
```
