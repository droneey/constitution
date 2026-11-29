---
level: should
fact-type: test-code-proves-artefact
about: {role: test-code, concept: spec}
with: []
tightens: null
---

Every **behaviour** that depends on layout, visibility or real focus is proven on the **platform**'s own rendering **engine**. Its **spec** is an **end-to-end spec** or a **component** **spec** that **engine** runs, never one that runs only in a simulation of it.

## Why

A simulated screen computes no layout and fakes focus, so a spec there passes while the element is hidden, covered or unreachable.

## Examples

```pseudo title="Avoid"
# presentation/screens/checkout-screen/__tests__/checkout-screen.test, in a simulated document
test "should keep Place order in view when the cart is long"
  # Act
  let screen = render(CheckoutScreen(cart: createCart({ lines: 40 })))

  # Assert
  assert screen.findByRole(Button, { name: messages.checkout.placeOrder }).isVisible
```

```pseudo title="Prefer"
# presentation/screens/checkout-screen/__tests__/checkout-screen.test, in the platform's own engine
test "should keep Place order in view when the cart is long"
  # Arrange
  let screen = render(CheckoutScreen(cart: createCart({ lines: 40 })))

  # Act
  call screen.scrollToEnd()

  # Assert
  assert screen.findByRole(Button, { name: messages.checkout.placeOrder }).isInViewport
```
