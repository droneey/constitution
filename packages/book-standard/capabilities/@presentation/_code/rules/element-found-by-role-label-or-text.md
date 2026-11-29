---
level: should
fact-type: test-code-proves-artefact
about: {role: test-code, concept: spec}
with: []
tightens: null
---

Every **element** a **spec** finds is found by its role, its label or its **text**, never by a class or an internal **state**. Exempt: an **element** no **person** perceives, such as one hidden from **assistive technology** or a **framework**'s own **element**, which is found by an attribute the **code** that renders it sets for the **spec**.

## Why

A spec that finds an element by a class or internal state breaks when the markup changes while the behaviour holds, and passes when the element loses the role or name a person finds it by.

It builds on `case-asserts-what-a-caller-observes`.

## Examples

```pseudo title="Avoid"
test "should place the order when the person confirms"
  # Arrange
  let screen = render(CheckoutScreen(cart: createCart()))

  # Act
  call screen.press(screen.findBySelector(".checkout-submit"))

  # Assert
  assert placedOrders has 1 item
```

```pseudo title="Prefer"
test "should place the order when the person confirms"
  # Arrange
  let screen = render(CheckoutScreen(cart: createCart()))

  # Act
  call screen.press(screen.findByRole(Button, { name: messages.checkout.placeOrder }))

  # Assert
  assert placedOrders has 1 item
```
