---
level: should
fact-type: test-code-proves-artefact
about: {role: test-code, concept: end-to-end-spec}
with: []
tightens: null
---

Every **end-to-end spec**'s **cases** walk its scenario's steps through the **built program**, the way its **users** reach it.

## Why

A critical scenario proven only in its parts breaks where the parts meet, and a spec that stops before the scenario's last step proves only its first parts — the test pyramid.

## Examples

```pseudo title="Avoid"
# tests/e2e/check-out-a-cart.e2e.test
test "should show the cart"
  # Arrange
  let browser = openShop()
  # Act
  let page = browser.open("/cart")

  # Assert
  assert page is Cart
```

```pseudo title="Prefer"
# tests/e2e/check-out-a-cart.e2e.test
test "should place the order when the customer pays"
  # Arrange
  let browser = openShop()
  # Act
  browser.addToCart("mug")

  # Assert
  assert browser.readCartCount() is 1

  # Act
  browser.checkOut(testCard)

  # Assert
  assert browser.readPage() is OrderConfirmation
```
