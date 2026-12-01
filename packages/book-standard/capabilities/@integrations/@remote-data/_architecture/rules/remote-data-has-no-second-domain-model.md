---
level: must
fact-type: code-makes-decision
about:
  role: code
  concept: domain-model
with: []
tightens: null
---

No **remote data** has a second **domain model** in the **program**: no **aggregate** or **domain event** of the **program** guards the consistency of data another system owns.

## Why

A second domain model of someone else's data duplicates their rules, and disagrees with them the first time they change.

## Examples

```pseudo title="Avoid"
# carts/domain/cart/transitions/cart.transitions
function addLine(cart, line)
  if cart.lines.length >= maxLines then
    throw new CartFullError(cart.id)  # the shop's server guards this already

  return { cart: { ...cart, lines: [...cart.lines, line] }, event: LineAdded(cart.id, line) }
```

```pseudo title="Prefer"
# carts/application/use-cases/commands/add-line.use-case
function createAddLine({ cartService })
  return function(input, context)
    await cartService.addLine(input.cartId, input.line, context)
```
