---
level: should
fact-type: run-executes-artefact
about: {role: artefact, concept: case}
with: []
tightens: null
---

No **state** survives from one **case** or one **file** of **specs** to the next.

## Why

State one case leaves behind is what the next comes to lean on, and a case that leans on another fails alone when someone runs it to find a bug.

## Examples

```pseudo title="Avoid"
let carts = new CartRepositoryFake()

test "should add a mug to the cart"
  # ...
  addProduct({ cartId: "cart-1", product: createMug() }, carts)
```

```pseudo title="Prefer"
test "should add a mug to the cart"
  # Arrange
  let carts = new CartRepositoryFake()
  # ...
  addProduct({ cartId: "cart-1", product: createMug() }, carts)
```
