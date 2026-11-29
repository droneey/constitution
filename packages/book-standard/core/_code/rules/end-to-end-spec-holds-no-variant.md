---
level: should
fact-type: test-code-proves-artefact
about: {role: test-code, concept: end-to-end-spec}
with: []
tightens: null
---

Every **end-to-end spec** walks its scenario only, never a **variant** a unit or an **integration spec** proves.

## Why

A variant proven end to end costs the slowest run for a bug a faster spec already catches — the test pyramid.

## Examples

```pseudo title="Avoid"
# tests/e2e/check-out-a-cart.e2e.test
test "should place the order when the customer pays"
  ...
test "should refuse the card when it has expired"
  ...
test "should refuse the coupon when it ran out"
  ...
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
