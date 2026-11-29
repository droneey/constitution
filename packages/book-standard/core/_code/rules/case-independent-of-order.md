---
level: should
fact-type: run-executes-artefact
about: {role: artefact, concept: case}
with: []
tightens: null
---

Every **case** passes alone and in any order.

## Why

A case that leans on another fails alone when someone runs it to find a bug.

## Examples

```pseudo title="Avoid"
let carts = new CartRepositoryFake()

test "should add a mug to the cart"
  # ...
  addProduct({ cartId: "cart-1", product: createMug() }, carts)

test "should total the cart at 12"
  # Arrange: the mug added above
  # Act
  let total = carts.find("cart-1").total

  # Assert
  assert total is 12
```

```pseudo title="Prefer"
test "should total the cart at 12"
  # Arrange
  let cart = createCart({ products: [createMug()] })
  # Act
  let total = Cart.computeTotal(cart)

  # Assert
  assert total is 12
```
