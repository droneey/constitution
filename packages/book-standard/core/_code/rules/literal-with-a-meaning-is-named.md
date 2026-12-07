---
level: should
fact-type: artefact-has-name
about:
  role: artefact
  concept: literal
with: []
tightens: null
---

Every **literal** with a meaning in **production code**, such as a limit, a threshold or a **name** something is looked up by, a **setting**'s, a **secret**'s or a cache entry's, is a named **constant**. Exempt: zero, one and an empty **value**.

## Why

A bare literal does not say what it means, and a repeated one is changed in one place and missed in another.

## Examples

```pseudo title="Avoid"
function addLine(cart, line)
  if cart.lineCount >= 50 then
    throw new CartFullError()

  return cart with { lines: cart.lines + [line] }
```

```pseudo title="Prefer"
const MAX_CART_LINES = 50

function addLine(cart, line)
  if cart.lineCount >= MAX_CART_LINES then
    throw new CartFullError()

  return cart with { lines: cart.lines + [line] }
```
