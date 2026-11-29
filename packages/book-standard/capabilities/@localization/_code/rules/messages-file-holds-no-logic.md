---
level: should
fact-type: code-lies-in-artefact
about: {role: code, concept: code}
with: []
tightens: null
---

All logic that picks one **catalogue message** among several, whether written as **code** or as data, sits outside the **messages file**. Such logic picks, for instance, a short or a long label by the screen's width, and names the **catalogue messages** it picks from. A plural, an ordinal or a select form chooses inside one **catalogue message**, and stays in it.

## Why

Logic inside a messages file is left out of every check of logic by its kind, so its branches go untested.

## Examples

```pseudo title="Avoid"
# carts/presentation/bindings/queries/show-cart.messages
function formatCartTitle(width)
  return width < narrowWidth ? "Cart" : "Shopping cart"
```

```pseudo title="Prefer"
# carts/presentation/bindings/queries/show-cart.messages
let cartTitleShort = "Cart"
let cartTitleLong = "Shopping cart"

# carts/presentation/bindings/queries/show-cart
let title = width < narrowWidth ? messages.cartTitleShort : messages.cartTitleLong
```
