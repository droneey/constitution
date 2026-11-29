---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reached, concept: element}
with: []
tightens: null
---

Every interactive **element** works with every input the **platform** offers: the keyboard with no timing asked of a keystroke, a pointer, touch and **assistive technology**. Exempt: a **function** whose input depends on the **path** of the pointer's movement, which WCAG 2.2 exempts under Keyboard, such as a freehand stroke.

## Why

A mouse is not the only way people use an interface, and one control that needs it locks out everyone who uses another input — WCAG 2.2, Keyboard.

## Examples

```pseudo title="Avoid"
function RatingStar({ value, isSelected, onSelect })
  return Icon({
    name: isSelected ? StarFilledIcon : StarIcon,
    onPointerDown: () => onSelect(value)   # no keyboard, no assistive action
  })
```

```pseudo title="Prefer"
function RatingStar({ value, isSelected, onSelect })
  return ToggleButton({
    label: value + " stars",
    isPressed: isSelected,
    onPress: () => onSelect(value)
  }, Icon({ name: isSelected ? StarFilledIcon : StarIcon }))
```
