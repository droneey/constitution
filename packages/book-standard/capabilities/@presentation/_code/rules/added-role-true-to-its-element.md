---
level: must
fact-type: artefact-conveys-meaning
about: {role: artefact, concept: element}
with: []
tightens: null
---

Every **element** to which a role or a state is added plays that role and is in each state added to it.

## Why

A wrong role announces a control that is not there, and a stale state, such as a menu announced closed while it is open, misleads everyone who hears it — WCAG 2.2, Name, Role, Value.

## Examples

```pseudo title="Avoid"
function AccountMenu()
  let isOpen = state(false)

  return [
    Button({
      hasPopup: Menu,
      isExpanded: false,   # announced closed while the menu is open
      onPress: () => isOpen.set(not isOpen.value)
    }, "Account"),
    isOpen.value and AccountMenuItems()
  ]
```

```pseudo title="Prefer"
function AccountMenu()
  let isOpen = state(false)

  return [
    Button({
      hasPopup: Menu,
      isExpanded: isOpen.value,
      onPress: () => isOpen.set(not isOpen.value)
    }, "Account"),
    isOpen.value and AccountMenuItems()
  ]
```
