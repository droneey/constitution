---
level: must
fact-type: artefact-copies-artefact
about: {role: original, concept: fact}
with: []
tightens: null
---

Every **fact**, such as a **value**, a **rule of the business** or a piece of **state**, has one home, and everything else reads it or derives from it.

## Why

Two copies of one fact drift apart, and the program is then wrong in one of them — a single source of truth.

## Examples

```pseudo title="Avoid"
type Cart = {
  lines: List<CartLine>,
  total: Money
}

function addLine(cart, line)
  # forget the total, and it is wrong
  return cart with {
    lines: cart.lines + [line],
    total: cart.total + line.price
  }
```

```pseudo title="Prefer"
type Cart = {
  lines: List<CartLine>
}

function addLine(cart, line)
  return cart with { lines: cart.lines + [line] }

function computeTotal(cart)
  return sumPrices(cart.lines)
```
