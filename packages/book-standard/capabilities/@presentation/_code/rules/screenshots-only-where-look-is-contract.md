---
level: should
fact-type: assertion-compares-by
about: {role: assertion, concept: assertion}
with: []
tightens: null
---

Appearance is compared by screenshot, in an **assertion** or elsewhere, only where the look is the contract, such as a showcase of **component primitives**.

## Why

Screenshots elsewhere fail on every harmless change of style and are approved without reading.

It builds on `snapshot-readable-by-eye`.

## Examples

```pseudo title="Avoid"
# presentation/screens/orders-screen/__tests__/orders-screen.test
test "should show the orders when they load"
  # Act
  let screen = render(OrdersScreen(orders: createOrders(3)))

  # Assert
  assert screenshot(screen) matches "orders-screen.png"
```

```pseudo title="Prefer"
# presentation/screens/orders-screen/__tests__/orders-screen.test
test "should show the orders when they load"
  # Act
  let screen = render(OrdersScreen(orders: createOrders(3)))

  # Assert
  assert screen.findAllByRole(Row) has 3 items

# libs/ui/components/button/__tests__/button.test
test "should look as designed in every variant, state and mode"
  # Act
  let image = screenshot(showcase("Button"))

  # Assert
  assert image matches "button-showcase.png"
```
