---
level: must
fact-type: test-code-proves-artefact
about: {role: proved, concept: constant}
with: []
tightens: null
---

Every selector the **program** configures a **framework** with is proven by one **spec**, which reads it through the same **constant**.

## Why

A selector handed to a framework is a contract with markup the program does not render, so only a spec of that selector catches markup that no longer matches it.

## Examples

```pseudo title="Avoid"
# presentation/screens/checkout-screen/checkout-screen
paymentWidget.mount({ into: "#payment-frame" })  # no spec reads it
```

```pseudo title="Prefer"
# presentation/screens/checkout-screen/constants/selectors.constants
let PAYMENT_FRAME_SELECTOR = "#payment-frame"

# presentation/screens/checkout-screen/checkout-screen
paymentWidget.mount({ into: PAYMENT_FRAME_SELECTOR })

# presentation/screens/checkout-screen/__tests__/checkout-screen.test
test "should render the element the payment widget mounts into"
  # Act
  let screen = render(CheckoutScreen(cart: createCart()))

  # Assert
  assert screen.findBySelector(PAYMENT_FRAME_SELECTOR) is not <absent>
```
