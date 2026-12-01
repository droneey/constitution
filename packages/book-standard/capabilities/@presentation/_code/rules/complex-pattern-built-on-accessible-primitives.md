---
level: must
fact-type: code-extends-code
about:
  role: extending
  concept: complex-pattern
with: []
tightens: null
---

Every **complex pattern** is built on accessible **component primitives**, never with roles and keys written by hand. It is built on the active **library** of accessible **component primitives** or, where none is active, on the **platform**'s own **element** where that **element** carries the whole pattern, and otherwise on such a **library**.

## Why

These patterns carry keyboard, focus and announcement behaviour that hand-built versions almost always get wrong.

## Examples

```pseudo title="Avoid"
component SortMenu({ onSortChange })
  let [isOpen, setIsOpen] = state(false)

  return Box(
    Box(role: "button", onPress: function() setIsOpen(not isOpen), Text("Sort by")),
    if isOpen then Box(
      role: "menu",
      onKey: moveFocusBetweenItems,
      Box(role: "menuitem", onPress: function() onSortChange(Price), Text("Price")),
      Box(role: "menuitem", onPress: function() onSortChange(Newest), Text("Newest"))
    )
  )
```

```pseudo title="Prefer"
import { Menu } from "ui/primitives"

component SortMenu({ onSortChange })
  return Menu.Root(
    Menu.Trigger(Text("Sort by")),
    Menu.Content(
      Menu.Item(onSelect: function() onSortChange(Price), Text("Price")),
      Menu.Item(onSelect: function() onSortChange(Newest), Text("Newest"))
    )
  )
```
