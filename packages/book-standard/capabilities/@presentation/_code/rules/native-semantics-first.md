---
level: must
fact-type: code-extends-code
about:
  role: extending
  concept: control
with: []
tightens: null
---

Every **control** and structure is built on the **platform**'s native semantic **element** where one exists for it. A role or a state is added to another **element** only where no native **element** exists, and a generic **element** never takes **code** that runs on a press. Exempt: a **complex pattern** built on the active **library** of accessible **component primitives**.

## Why

A control built on a generic element lacks the role and the keyboard a native one brings, so a keyboard or screen-reader user meets a control that is not there for them — the first rule of ARIA use.

## Examples

```pseudo title="Avoid"
function PlaceOrder({ onPlace })
  return Container({ onPress: onPlace }, Text("Place order"))   # no role, no keyboard
```

```pseudo title="Prefer"
function PlaceOrder({ onPlace })
  return Button({ onPress: onPlace }, "Place order")
```
