---
level: must
fact-type: name-opens-with-word
about:
  role: name
  concept: boolean-name
with: []
tightens: boolean-name-opens-with-a-boolean-prefix
---

Every **boolean name** a **prop** of the **program**'s own **components** bears opens with the prefix of its kind: `is` for a state, `has` for a presence, `can` for a **permission**, `with` for an opt-in part that carries no content of the caller, or `should` for a policy. A **prop** the **component** hands on to a native **element** or to an outside **library** takes the prefix too, and the **component** maps it to the **name** the **element** or the **library** takes. Exempt: the **boolean name** of a **prop** of an outside **library**'s own **component**, used under that **library**'s **names**.

## Why

A bare boolean leaves the reader of a call site guessing what kind of switch it is, and a prop named the library's way at some call sites splits the program into two namings.

## Examples

```pseudo title="Avoid"
component Dialog({ open, closeButton, onClose, children })
  return DialogPrimitive(open: open, onClose: onClose, children)

Dialog(open: isConfirming, closeButton: true, onClose: stopConfirming, ...)
```

```pseudo title="Prefer"
component Dialog({ isOpen, withCloseButton, onClose, children })
  return DialogPrimitive(
    open: isOpen,
    onClose: onClose,
    children,
    if withCloseButton then CloseButton(onPress: onClose)
  )

Dialog(isOpen: isConfirming, withCloseButton: true, onClose: stopConfirming, ...)
```
