---
level: must
fact-type: artefact-copies-artefact
about:
  role: original
  concept: fact
with: []
tightens: null
---

Every **fact** has one home, and everything else reads it or derives from it. It holds for a **value**, a **rule of the business** or a piece of **state**. A **copy of a fact** kept for speed is rebuilt from its **source**. Every **set** of **values** the **program** declares is declared once and taken from its **declaration**, never typed out again. Every **key of a mapping** written as data, such as an object, a table or a dictionary, appears once in it. Exempt: from the fourth sentence, a **set** of the **values** of the **type** a **schema** produces, listed in that **schema** where it is checked against that **type**.

## Why

Two copies of one fact drift apart, a copy kept for speed and changed beside its source among them, and the program is then wrong in one of them — a single source of truth.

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
