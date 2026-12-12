---
level: should
fact-type: function-changes-runtime-entity
about:
  role: changed
  concept: value
with: []
tightens: null
---

Every **value** is immutable by default.
Changing a **value** makes a new one,
and only a **value** no other **code** holds is changed in place.
The type of every **entity**, **value object** and **event** is read-only.

## Why

A value anyone holding it may change changes under the others who hold it,
and each traces them all to know what it holds.

## Examples

```pseudo title="Avoid"
function addLine(cart, line)
  cart.lines.push(line)

  return cart
# every holder of cart sees it change
```

```pseudo title="Prefer"
function addLine(cart, line)
  return cart with {
    lines: cart.lines + [line]
  }
```
